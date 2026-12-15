"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { IMAGE_ACCEPT, uploadImages } from "./upload";

export function ImageField({
  value,
  onChange,
  aspect = "aspect-video",
  label = "image",
}: {
  value: string;
  onChange: (url: string) => void;
  aspect?: string;
  label?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);

  async function handle(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      const [url] = await uploadImages([files[0]]);
      onChange(url);
      toast.success("Image uploaded — remember to save");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          handle(e.dataTransfer.files);
        }}
        className={cn(
          "relative overflow-hidden rounded-xl border-2 border-dashed bg-muted/40 transition",
          aspect,
          over && "border-ink bg-muted",
        )}
      >
        {value ? (
          <Image src={value} alt="" fill sizes="480px" className="object-cover" />
        ) : (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground"
          >
            <ImagePlus className="size-6" />
            Drop an {label} here or click to upload
          </button>
        )}
        {busy && (
          <div className="absolute inset-0 grid place-items-center bg-background/70">
            <Loader2 className="size-6 animate-spin" />
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => input.current?.click()} disabled={busy}>
          <Upload /> {value ? "Replace" : "Upload"}
        </Button>
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")} disabled={busy}>
            <Trash2 /> Remove
          </Button>
        )}
      </div>
      <input ref={input} type="file" accept={IMAGE_ACCEPT} className="hidden" onChange={(e) => handle(e.target.files)} />
    </div>
  );
}
