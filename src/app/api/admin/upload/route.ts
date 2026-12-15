import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getSession } from "@/lib/session";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, blobToken, saveImage, storageDriver } from "@/lib/storage";

/** Tells the admin UI how to upload: straight to Vercel Blob, or via this route. */
export async function GET() {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  try {
    return NextResponse.json({ driver: storageDriver() });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Storage not configured" }, { status: 503 });
  }
}

export async function POST(req: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  // Vercel Blob client uploads: issue a short-lived token so the browser uploads directly
  // (avoids the 4.5 MB request limit on Vercel functions).
  if (req.headers.get("content-type")?.includes("application/json")) {
    try {
      const body = (await req.json()) as HandleUploadBody;
      const result = await handleUpload({
        body,
        request: req,
        token: blobToken(),
        onBeforeGenerateToken: async (pathname) => {
          if (!pathname.startsWith("uploads/")) throw new Error("Invalid upload path");
          return {
            allowedContentTypes: Object.keys(ALLOWED_IMAGE_TYPES),
            maximumSizeInBytes: MAX_IMAGE_BYTES,
            addRandomSuffix: true,
          };
        },
      });
      return NextResponse.json(result);
    } catch (e) {
      return NextResponse.json({ error: e instanceof Error ? e.message : "Upload failed" }, { status: 400 });
    }
  }

  const form = await req.formData();
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return NextResponse.json({ error: "No files received" }, { status: 400 });
  if (files.length > 20) return NextResponse.json({ error: "Upload up to 20 images at a time" }, { status: 400 });

  try {
    const urls = [];
    for (const file of files) urls.push(await saveImage(file));
    return NextResponse.json({ urls });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Upload failed" }, { status: 400 });
  }
}
