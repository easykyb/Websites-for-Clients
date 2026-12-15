import { NextResponse } from "next/server";
import { issueSignedToken } from "@vercel/blob";
import { handleUpload, handleUploadPresigned, type HandleUploadBody, type HandleUploadPresignedBody } from "@vercel/blob/client";
import { getSession } from "@/lib/session";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, blobToken, blobUploadMode, saveImage, storageDriver } from "@/lib/storage";

const ALLOWED_TYPES = Object.keys(ALLOWED_IMAGE_TYPES);
// uploads/YYYY-MM/<name>-<uuid>.<ext> — the browser picks a unique name, we only check its shape.
const PATH_RE = /^uploads\/\d{4}-\d{2}\/[a-z0-9-]{1,60}\.(jpg|jpeg|png|webp|avif)$/;

function checkPath(pathname: string) {
  if (!PATH_RE.test(pathname)) throw new Error("Invalid upload path");
}

/** Tells the admin UI how to upload: straight to Vercel Blob (token or presigned), or via this route. */
export async function GET() {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  try {
    const driver = storageDriver();
    return NextResponse.json({ driver, mode: driver === "blob" ? blobUploadMode() : undefined });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Storage not configured" }, { status: 503 });
  }
}

export async function POST(req: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  // Vercel Blob browser uploads: the browser sends the file straight to Blob
  // (avoids the 4.5 MB request limit on Vercel functions); this route only authorises it.
  if (req.headers.get("content-type")?.includes("application/json")) {
    try {
      const body = (await req.json()) as { type?: string };

      if (body.type === "blob.generate-presigned-url") {
        const result = await handleUploadPresigned({
          body: body as HandleUploadPresignedBody,
          request: req,
          getSignedToken: async (pathname) => {
            checkPath(pathname);
            const limits = { allowedContentTypes: ALLOWED_TYPES, maximumSizeInBytes: MAX_IMAGE_BYTES };
            const token = await issueSignedToken({
              pathname,
              operations: ["put"],
              validUntil: Date.now() + 10 * 60 * 1000,
              ...limits,
            });
            return { token, urlOptions: limits };
          },
        });
        return NextResponse.json(result);
      }

      const result = await handleUpload({
        body: body as HandleUploadBody,
        request: req,
        token: blobToken(),
        onBeforeGenerateToken: async (pathname) => {
          checkPath(pathname);
          return { allowedContentTypes: ALLOWED_TYPES, maximumSizeInBytes: MAX_IMAGE_BYTES };
        },
      });
      return NextResponse.json(result);
    } catch (e) {
      console.error("Blob upload authorisation failed", e);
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
