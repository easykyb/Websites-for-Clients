import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { centsToDollars } from "@/lib/format";
import { ProductForm } from "../product-form";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [p, categories] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } } } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!p) notFound();
  return (
    <ProductForm
      id={p.id}
      categories={categories}
      defaults={{
        name: p.name,
        slug: p.slug,
        categoryId: p.categoryId,
        price: centsToDollars(p.priceCents),
        compareAt: centsToDollars(p.compareAtCents),
        shortDescription: p.shortDescription,
        description: p.description,
        material: p.material,
        colour: p.colour,
        dimensions: p.dimensions,
        leadTime: p.leadTime,
        featured: p.featured,
        published: p.published,
        images: p.images.map((i) => ({ url: i.url, alt: i.alt })),
      }}
    />
  );
}
