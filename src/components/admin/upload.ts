import { upload } from "@vercel/blob/client";

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif";
const ALLOWED = IMAGE_ACCEPT.split(",");
const MAX_BYTES = 10 * 1024 * 1024;

let driverPromise: Promise<string> | null = null;
function getDriver() {
  driverPromise ??= fetch("/api/admin/upload").then(async (r) => {
    const d = (await r.json().catch(() => ({}))) as { driver?: string; error?: string };
    if (!r.ok || !d.driver) {
      driverPromise = null;
      throw new Error(d.error ?? "Couldn't reach the upload service");
    }
    return d.driver;
  });
  return driverPromise;
}

function safeName(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "jpg";
  const base = name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "image";
  return `${base}.${ext}`;
}

export async function uploadImages(files: File[] | FileList): Promise<string[]> {
  const list = Array.from(files);
  for (const f of list) {
    if (!ALLOWED.includes(f.type)) throw new Error(`${f.name}: only JPG, PNG, WebP or AVIF images are allowed`);
    if (f.size > MAX_BYTES) throw new Error(`${f.name}: images must be 10 MB or smaller`);
  }

  if ((await getDriver()) === "blob") {
    const month = new Date().toISOString().slice(0, 7);
    const results = await Promise.all(
      list.map((f) =>
        upload(`uploads/${month}/${safeName(f.name)}`, f, {
          access: "public",
          handleUploadUrl: "/api/admin/upload",
          contentType: f.type,
        }),
      ),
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
