import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ShopListing } from "../listing";

type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ sort?: string; material?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await db.category.findUnique({ where: { slug: (await params).category } });
  return c ? { title: c.name, description: c.description } : {};
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const category = await db.category.findUnique({ where: { slug: (await params).category } });
  if (!category) notFound();
  return (
    <ShopListing
      categorySlug={category.slug}
      title={category.name}
      description={category.description}
      searchParams={await searchParams}
    />
  );
}
