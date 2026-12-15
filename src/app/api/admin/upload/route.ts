import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { saveImage } from "@/lib/storage";

export async function POST(req: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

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
