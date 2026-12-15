import { upload, uploadPresigned } from "@vercel/blob/client";

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif";
const ALLOWED = IMAGE_ACCEPT.split(",");
const MAX_BYTES = 10 * 1024 * 1024;

type Config = { driver: string; mode?: "token" | "presigned" };

let configPromise: Promise<Config> | null = null;
function getConfig() {
  configPromise ??= fetch("/api/admin/upload").then(async (r) => {
    const d = (await r.json().catch(() => ({}))) as Partial<Config> & { error?: string };
    if (!r.ok || !d.driver) {
      configPromise = null;
      throw new Error(d.error ?? "Couldn't reach the upload service");
    }
    return d as Config;
  });
  return configPromise;
}

/** uploads/2026-12/green-sofa-<uuid>.jpg — unique, so no server-side suffix is needed. */
function blobPath(file: File) {
  const ext = file.type.split("/")[1]?.replace("jpeg", "jpg") ?? "jpg";
  const base =
    file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 20) || "image";
  return `uploads/${new Date().toISOString().slice(0, 7)}/${base}-${crypto.randomUUID()}.${ext}`;
}

export async function uploadImages(files: File[] | FileList): Promise<string[]> {
  const list = Array.from(files);
  for (const f of list) {
    if (!ALLOWED.includes(f.type)) throw new Error(`${f.name}: only JPG, PNG, WebP or AVIF images are allowed`);
    if (f.size > MAX_BYTES) throw new Error(`${f.name}: images must be 10 MB or smaller`);
  }

  const config = await getConfig();
  if (config.driver === "blob") {
    const send = config.mode === "presigned" ? uploadPresigned : upload;
    const results = await Promise.all(
      list.map((f) => send(blobPath(f), f, { access: "public", handleUploadUrl: "/api/admin/upload", contentType: f.type })),
    );
    return results.map((r) => r.url);
  }

  const form = new FormData();
  for (const f of list) form.append("files", f);
  const res = await fetch("/api/admin/upload", { method: "POST", body: form });
  const data = (await res.json().catch(() => ({}))) as { urls?: string[]; error?: string };
  if (!res.ok || !data.urls) throw new Error(data.error ?? "Upload failed");
  return data.urls;
}
