import { db } from "@/lib/db";
import { GalleryManager } from "./gallery-manager";

export default async function GalleryAdminPage() {
  const items = await db.galleryImage.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  return <GalleryManager items={items.map(({ id, url, caption, room, sortOrder }) => ({ id, url, caption, room, sortOrder }))} />;
}
