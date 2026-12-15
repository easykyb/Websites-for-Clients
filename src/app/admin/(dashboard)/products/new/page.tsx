import { db } from "@/lib/db";
import { ProductForm } from "../product-form";

export default async function NewProductPage() {
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });
  return (
    <ProductForm
      id={null}
      categories={categories}
      defaults={{
        name: "",
        slug: "",
        categoryId: categories[0]?.id ?? "",
        price: "",
        compareAt: "",
        shortDescription: "",
        description: "",
        material: "",
        colour: "",
        dimensions: "",
        leadTime: "",
        featured: false,
        published: true,
        images: [],
      }}
    />
  );
}
