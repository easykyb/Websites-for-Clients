import "server-only";
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { db } from "./db";

export const getSettings = cache(async () => {
  const s = await db.siteSettings.findUnique({ where: { id: "site" } });
  return (
    s ?? {
      id: "site",
      storeName: "Haven & Hearth",
      tagline: "",
      announcement: "",
      phone: "",
      whatsapp: "",
      email: "",
      address: "",
      hours: "",
      mapQuery: "",
      heroTitle: "Furniture made for real living",
      heroSubtitle: "",
      heroImage: "",
      heroCtaLabel: "Shop the collection",
      aboutTitle: "",
      aboutBody: "",
      aboutImage: "",
      deliveryInfo: "",
      updatedAt: new Date(),
    }
  );
});

export const getCategories = cache(() =>
  db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: { where: { published: true } } } } },
  }),
);

const cardInclude = {
  category: { select: { name: true, slug: true } },
  images: { orderBy: { sortOrder: "asc" }, take: 2 },
} satisfies Prisma.ProductInclude;

export type ProductCardData = Prisma.ProductGetPayload<{ include: typeof cardInclude }>;

export type SortKey = "featured" | "price-asc" | "price-desc" | "newest";

export function sortOrder(sort: SortKey): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "price-asc":
      return [{ priceCents: "asc" }];
    case "price-desc":
      return [{ priceCents: "desc" }];
    case "newest":
      return [{ createdAt: "desc" }];
    default:
      return [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }];
  }
}

export async function getProducts(opts: {
  categorySlug?: string;
  material?: string;
  sort?: SortKey;
  featured?: boolean;
  take?: number;
}) {
  return db.product.findMany({
    where: {
      published: true,
      ...(opts.categorySlug ? { category: { slug: opts.categorySlug } } : {}),
      ...(opts.material ? { material: { contains: opts.material, mode: "insensitive" } } : {}),
      ...(opts.featured ? { featured: true } : {}),
    },
    orderBy: sortOrder(opts.sort ?? "featured"),
    include: cardInclude,
    take: opts.take,
  });
}

export async function getMaterials(categorySlug?: string) {
  const rows = await db.product.findMany({
    where: { published: true, ...(categorySlug ? { category: { slug: categorySlug } } : {}) },
    select: { material: true },
    distinct: ["material"],
  });
  return rows.map((r) => r.material).filter(Boolean).sort();
}

export const getProductBySlug = cache((slug: string) =>
  db.product.findFirst({
    where: { slug, published: true },
    include: { category: true, images: { orderBy: { sortOrder: "asc" } } },
  }),
);
