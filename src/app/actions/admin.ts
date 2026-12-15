"use server";

import { revalidatePath } from "next/cache";
import type { EnquiryStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { deleteImage } from "@/lib/storage";
import { dollarsToCents, slugify } from "@/lib/format";
import {
  categorySchema,
  faqSchema,
  galleryImageSchema,
  productSchema,
  settingsSchema,
  type CategoryInput,
  type FaqInput,
  type GalleryImageInput,
  type ProductInput,
  type SettingsInput,
} from "@/lib/schemas";

type Result = { ok: true; id?: string } | { ok: false; error: string };

function refreshSite() {
  revalidatePath("/", "layout");
}

function firstIssue(e: { issues: { message: string }[] }) {
  return e.issues[0]?.message ?? "Please check the form";
}

async function uniqueSlug(model: "product" | "category", base: string, excludeId?: string) {
  const root = slugify(base) || "item";
  let slug = root;
  for (let i = 2; ; i++) {
    const existing =
      model === "product"
        ? await db.product.findUnique({ where: { slug }, select: { id: true } })
        : await db.category.findUnique({ where: { slug }, select: { id: true } });
    if (!existing || existing.id === excludeId) return slug;
    slug = `${root}-${i}`;
  }
}

/* ---------- Products ---------- */

export async function saveProduct(id: string | null, input: ProductInput): Promise<Result> {
  await requireAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  const d = parsed.data;

  const slug = await uniqueSlug("product", d.slug || d.name, id ?? undefined);
  const data = {
    name: d.name,
    slug,
    categoryId: d.categoryId,
    priceCents: dollarsToCents(d.price),
    compareAtCents: d.compareAt ? dollarsToCents(d.compareAt) : null,
    shortDescription: d.shortDescription,
    description: d.description,
    material: d.material,
    colour: d.colour,
    dimensions: d.dimensions,
    leadTime: d.leadTime,
    featured: d.featured,
    published: d.published,
  };
  const images = d.images.map((img, i) => ({ url: img.url, alt: img.alt, sortOrder: i }));

  let productId = id;
  if (id) {
    const old = await db.productImage.findMany({ where: { productId: id }, select: { url: true } });
    await db.$transaction([
      db.product.update({ where: { id }, data }),
      db.productImage.deleteMany({ where: { productId: id } }),
      db.productImage.createMany({ data: images.map((img) => ({ ...img, productId: id })) }),
    ]);
    const keep = new Set(images.map((i) => i.url));
    await Promise.all(old.filter((o) => !keep.has(o.url)).map((o) => deleteImage(o.url)));
  } else {
    const max = await db.product.aggregate({ _max: { sortOrder: true } });
    const created = await db.product.create({
      data: { ...data, sortOrder: (max._max.sortOrder ?? 0) + 1, images: { create: images } },
    });
    productId = created.id;
  }
  refreshSite();
  return { ok: true, id: productId! };
}

export async function deleteProduct(id: string): Promise<Result> {
  await requireAdmin();
  const imgs = await db.productImage.findMany({ where: { productId: id }, select: { url: true } });
  await db.product.delete({ where: { id } });
  await Promise.all(imgs.map((i) => deleteImage(i.url)));
  refreshSite();
  return { ok: true };
}

export async function setProductFlag(id: string, flag: "featured" | "published", value: boolean): Promise<Result> {
  await requireAdmin();
  await db.product.update({ where: { id }, data: { [flag]: value } });
  refreshSite();
  return { ok: true };
}

/* ---------- Categories ---------- */

export async function saveCategory(id: string | null, input: CategoryInput): Promise<Result> {
  await requireAdmin();
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  const d = parsed.data;
  const slug = await uniqueSlug("category", d.slug || d.name, id ?? undefined);
  const data = { ...d, slug };
  if (id) {
    const old = await db.category.findUnique({ where: { id }, select: { image: true } });
    await db.category.update({ where: { id }, data });
    if (old?.image && old.image !== d.image) await deleteImage(old.image);
  } else {
    await db.category.create({ data });
  }
  refreshSite();
  return { ok: true };
}

export async function deleteCategory(id: string): Promise<Result> {
  await requireAdmin();
  const count = await db.product.count({ where: { categoryId: id } });
  if (count > 0) return { ok: false, error: `Move or delete the ${count} product(s) in this category first` };
  const old = await db.category.delete({ where: { id } });
  if (old.image) await deleteImage(old.image);
  refreshSite();
  return { ok: true };
}

/* ---------- FAQs ---------- */

export async function saveFaq(id: string | null, input: FaqInput): Promise<Result> {
  await requireAdmin();
  const parsed = faqSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  if (id) await db.faq.update({ where: { id }, data: parsed.data });
  else await db.faq.create({ data: parsed.data });
  refreshSite();
  return { ok: true };
}

export async function deleteFaq(id: string): Promise<Result> {
  await requireAdmin();
  await db.faq.delete({ where: { id } });
  refreshSite();
  return { ok: true };
}

/* ---------- Gallery ---------- */

export async function saveGalleryImage(id: string | null, input: GalleryImageInput): Promise<Result> {
  await requireAdmin();
  const parsed = galleryImageSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  if (id) {
    const old = await db.galleryImage.findUnique({ where: { id }, select: { url: true } });
    await db.galleryImage.update({ where: { id }, data: parsed.data });
    if (old && old.url !== parsed.data.url) await deleteImage(old.url);
  } else {
    await db.galleryImage.create({ data: parsed.data });
  }
  refreshSite();
  return { ok: true };
}

export async function deleteGalleryImage(id: string): Promise<Result> {
  await requireAdmin();
  const old = await db.galleryImage.delete({ where: { id } });
  await deleteImage(old.url);
  refreshSite();
  return { ok: true };
}

/* ---------- Site settings ---------- */

export async function saveSettings(input: SettingsInput): Promise<Result> {
  await requireAdmin();
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  const old = await db.siteSettings.findUnique({ where: { id: "site" } });
  await db.siteSettings.upsert({ where: { id: "site" }, update: parsed.data, create: { id: "site", ...parsed.data } });
  if (old) {
    if (old.heroImage && old.heroImage !== parsed.data.heroImage) await deleteImage(old.heroImage);
    if (old.aboutImage && old.aboutImage !== parsed.data.aboutImage) await deleteImage(old.aboutImage);
  }
  refreshSite();
  return { ok: true };
}

/* ---------- Enquiries ---------- */

export async function setEnquiryStatus(id: string, status: EnquiryStatus): Promise<Result> {
  await requireAdmin();
  await db.enquiry.update({ where: { id }, data: { status } });
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteEnquiry(id: string): Promise<Result> {
  await requireAdmin();
  await db.enquiry.delete({ where: { id } });
  revalidatePath("/admin", "layout");
  return { ok: true };
}
