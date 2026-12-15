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

/**
 * The Vercel Blob read-write token. Vercel names it BLOB_READ_WRITE_TOKEN by default,
 * or <PREFIX>_READ_WRITE_TOKEN if a custom prefix was chosen when connecting the store.
 */
export function blobToken(): string | undefined {
  if (process.env.BLOB_READ_WRITE_TOKEN) return process.env.BLOB_READ_WRITE_TOKEN;
  for (const [key, value] of Object.entries(process.env)) {
    if (key.endsWith("READ_WRITE_TOKEN") && value?.startsWith("vercel_blob_rw_")) return value;
  }
  return undefined;
}

/** Newer Vercel Blob stores authenticate with BLOB_STORE_ID + Vercel OIDC instead of a token. */
export function blobConfigured() {
  return !!(blobToken() || process.env.BLOB_STORE_ID);
}

/** "token": browser uploads use client tokens. "presigned": OIDC stores use presigned URLs. */
export function blobUploadMode(): "token" | "presigned" {
  return blobToken() ? "token" : "presigned";
}

/** Hosts like Vercel have a read-only, throwaway disk: local storage can't work there. */
const EPHEMERAL_HOST = !!process.env.VERCEL;

export function storageDriver(): StorageDriver {
  const d = process.env.STORAGE_DRIVER;
  if (d === "s3" || d === "blob") return d;
  if (blobConfigured()) return "blob";
  if (EPHEMERAL_HOST) {
    throw new Error(
      "Photo storage isn't connected. In Vercel, open Storage → create a Blob store, connect it to this project, then redeploy.",
    );
  }
  return "local";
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
    const blob = await put(`uploads/${name}`, body, { access: "public", contentType: file.type, addRandomSuffix: false, ...(blobToken() ? { token: blobToken() } : {}) });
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
    } else if (/\.blob\.vercel-storage\.com\//.test(url) && blobConfigured()) {
      await del(url, blobToken() ? { token: blobToken() } : undefined);
    } else if (storageDriver() === "s3" && process.env.S3_PUBLIC_URL && url.startsWith(process.env.S3_PUBLIC_URL)) {
      const key = url.slice(process.env.S3_PUBLIC_URL.replace(/\/$/, "").length + 1);
      await s3Client().send(new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }));
    }
  } catch {
    // Ignore: a missing file should never block a content edit.
  }
}
