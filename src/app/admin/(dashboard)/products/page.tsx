import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/page-header";
import { ProductsTable } from "./products-table";

export default async function ProductsPage() {
  const products = await db.product.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: { category: { select: { name: true } }, images: { orderBy: { sortOrder: "asc" }, take: 1 } },
  });
  return (
    <>
      <PageHeader
        title="Products"
        description="Everything shown in the shop. Hidden products stay saved but aren't visible on the website."
        actions={
          <Button asChild className="font-semibold">
            <Link href="/admin/products/new">
              <Plus /> Add product
            </Link>
          </Button>
        }
      />
      <ProductsTable
        data={products.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          category: p.category.name,
          priceCents: p.priceCents,
          image: p.images[0]?.url ?? "",
          featured: p.featured,
          published: p.published,
          updatedAt: p.updatedAt.toISOString(),
        }))}
      />
    </>
  );
}
