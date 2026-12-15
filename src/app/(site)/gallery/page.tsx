import type { Metadata } from "next";
import { db } from "@/lib/db";
import { GalleryGrid } from "@/components/site/gallery-grid";

export const metadata: Metadata = { title: "Inspiration gallery" };

export default async function GalleryPage() {
  const items = await db.galleryImage.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-10 max-w-2xl">
        <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-pearl/60 uppercase">Inspiration</p>
        <h1 className="text-4xl sm:text-5xl">Rooms we love</h1>
        <p className="mt-3 text-pearl/70">Ideas from our showroom and our customers&apos; homes. Tap any photo to see it larger.</p>
      </div>
      <GalleryGrid items={items.map(({ id, url, caption, room }) => ({ id, url, caption, room }))} />
    </div>
  );
}
