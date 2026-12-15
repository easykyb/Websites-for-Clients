export async function uploadImages(files: File[] | FileList): Promise<string[]> {
  const form = new FormData();
  for (const f of Array.from(files)) form.append("files", f);
  const res = await fetch("/api/admin/upload", { method: "POST", body: form });
  const data = (await res.json().catch(() => ({}))) as { urls?: string[]; error?: string };
  if (!res.ok || !data.urls) throw new Error(data.error ?? "Upload failed");
  return data.urls;
}

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif";
