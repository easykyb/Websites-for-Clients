import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { put, del } from "@vercel/blob";

export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export type StorageDriver = "local" | "s3" | "blob";

/** Explicit STORAGE_DRIVER wins; on Vercel with a Blob store connected, default to "blob". */
export function storageDriver(): StorageDriver {
  const d = process.env.STORAGE_DRIVER;
  if (d === "local" || d === "s3" || d === "blob") return d;
  return process.env.BLOB_READ_WRITE_TOKEN ? "blob" : "local";
}

export const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads");

let s3: S3Client | null = null;
function s3Client() {
  s3 ??= new S3Client({
    region: process.env.S3_REGION || "auto",
    endpoint: process.env.S3_ENDPOINT || undefined,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "",
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "",
    },
  });
  return s3;
}

/** Saves an uploaded image and returns its public URL. */
export async function saveImage(file: File): Promise<string> {
  const ext = ALLOWED_IMAGE_TYPES[file.type];
  if (!ext) throw new Error("Only JPG, PNG, WebP or AVIF images are allowed");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Images must be 10 MB or smaller");

  const name = `${new Date().toISOString().slice(0, 7)}/${randomUUID()}.${ext}`;
  const body = Buffer.from(await file.arrayBuffer());

  const driver = storageDriver();
  if (driver === "blob") {
    const blob = await put(`uploads/${name}`, body, { access: "public", contentType: file.type, addRandomSuffix: false });
    return blob.url;
  }

  if (driver === "s3") {
    await s3Client().send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: name,
        Body: body,
        ContentType: file.type,
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );
    return `${process.env.S3_PUBLIC_URL!.replace(/\/$/, "")}/${name}`;
  }

  const dest = path.join(LOCAL_UPLOAD_DIR, name);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, body);
  return `/uploads/${name}`;
}

/** Best-effort removal of an image this site stored. External URLs are ignored. */
export async function deleteImage(url: string) {
  try {
    if (url.startsWith("/uploads/")) {
      const rel = url.slice("/uploads/".length);
      const full = path.join(LOCAL_UPLOAD_DIR, rel);
      if (!full.startsWith(LOCAL_UPLOAD_DIR)) return;
      await unlink(full);
    } else if (/\.blob\.vercel-storage\.com\//.test(url) && process.env.BLOB_READ_WRITE_TOKEN) {
      await del(url);
    } else if (storageDriver() === "s3" && process.env.S3_PUBLIC_URL && url.startsWith(process.env.S3_PUBLIC_URL)) {
      const key = url.slice(process.env.S3_PUBLIC_URL.replace(/\/$/, "").length + 1);
      await s3Client().send(new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }));
    }
  } catch {
    // Ignore: a missing file should never block a content edit.
  }
}
