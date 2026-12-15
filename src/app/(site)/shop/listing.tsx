import { getCategories, getMaterials, getProducts, type SortKey } from "@/lib/data";
import { ProductCard } from "@/components/site/product-card";
import { ShopToolbar } from "@/components/site/shop-toolbar";

const SORT_KEYS: SortKey[] = ["featured", "newest", "price-asc", "price-desc"];

export async function ShopListing({
  categorySlug,
  title,
  description,
  searchParams,
}: {
  categorySlug?: string;
  title: string;
  description?: string;
  searchParams: { sort?: string; material?: string };
}) {
  const sort = SORT_KEYS.includes(searchParams.sort as SortKey) ? (searchParams.sort as SortKey) : "featured";
  const [categories, materials, products] = await Promise.all([
    getCategories(),
    getMaterials(categorySlug),
    getProducts({ categorySlug, sort, material: searchParams.material }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        {description && <p className="mt-3 text-pearl/70">{description}</p>}
      </div>
      <ShopToolbar
        categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
        activeCategory={categorySlug}
        materials={materials}
        count={products.length}
      />
      {products.length === 0 ? (
        <p className="py-24 text-center text-pearl/70">No pieces match these filters yet.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 4} />
          ))}
        </div>
      )}
    </div>
  );
}
