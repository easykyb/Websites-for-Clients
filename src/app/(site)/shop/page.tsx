import type { Metadata } from "next";
import { ShopListing } from "./listing";

export const metadata: Metadata = { title: "Shop all furniture" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ sort?: string; material?: string }> }) {
  return (
    <ShopListing
      title="All furniture"
      description="Every piece in our collection. Prices in AUD — enquire to check stock, fabrics and delivery."
      searchParams={await searchParams}
    />
  );
}
