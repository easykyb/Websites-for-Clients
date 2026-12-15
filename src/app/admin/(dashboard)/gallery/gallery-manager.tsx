"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { deleteGalleryImage, saveGalleryImage } from "@/app/actions/admin";
import { galleryImageSchema, type GalleryImageInput } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/admin/page-header";
import { FormField } from "@/components/admin/form-field";
import { ImageField } from "@/components/admin/image-field";
import { EditDialog } from "@/components/admin/edit-dialog";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { IMAGE_ACCEPT, uploadImages } from "@/components/admin/upload";

type Item = GalleryImageInput & { id: string };

export function GalleryManager({ items }: { items: Item[] }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState<string | undefined>(undefined);
  const form = useForm<GalleryImageInput>({ resolver: zodResolver(galleryImageSchema) });
  const { register, control, handleSubmit, formState, reset } = form;

  async function bulkUpload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    try {
      const urls = await uploadImages(files);
      let order = items.length;
      for (const url of urls) {
        const res = await saveGalleryImage(null, { url, caption: "", room: "", sortOrder: order++ });
        if (!res.ok) throw new Error(res.error);
      }
      toast.success(`${urls.length} photo${urls.length > 1 ? "s" : ""} added to the gallery`);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (input.current) input.current.value = "";
    }
  }

  const onSubmit = handleSubmit(async (values) => {
    const res = await saveGalleryImage(editing ?? null, values);
    if (!res.ok) return void toast.error(res.error);
    toast.success("Photo saved");
    setEditing(undefined);
    router.refresh();
  });

  return (
    <>
      <PageHeader
        title="Inspiration gallery"
        description="Room photos shown on the Inspiration page (and the first four on the homepage). Visitors can tap to enlarge."
        actions={
          <Button onClick={() => input.current?.click()} disabled={uploading} className="font-semibold">
            {uploading ? <Loader2 className="animate-spin" /> : <ImagePlus />} Upload photos
          </Button>
        }
      />
      <input ref={input} type="file" multiple accept={IMAGE_ACCEPT} className="hidden" onChange={(e) => bulkUpload(e.target.files)} />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {items.map((g) => (
          <div key={g.id} className="overflow-hidden rounded-xl border bg-card">
            <div className="relative aspect-square bg-muted">
              <Image src={g.url} alt="" fill sizes="300px" className="object-cover" />
            </div>
            <div className="flex items-start gap-1 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{g.caption || <span className="text-muted-foreground">No caption</span>}</p>
                <p className="text-xs text-muted-foreground">
                  {g.room || "No room"} · order {g.sortOrder}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Edit photo"
                onClick={() => {
                  reset({ url: g.url, caption: g.caption, room: g.room, sortOrder: g.sortOrder });
                  setEditing(g.id);
                }}
              >
                <Pencil />
              </Button>
              <ConfirmDelete
                title="Delete this photo?"
                description="It will be removed from the gallery."
                onConfirm={async () => {
                  const r = await deleteGalleryImage(g.id);
                  if (r.ok) router.refresh();
                  return r;
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <EditDialog open={!!editing} onOpenChange={(o) => !o && setEditing(undefined)} title="Edit photo" onSubmit={onSubmit} submitting={formState.isSubmitting}>
        <Controller
          control={control}
          name="url"
          render={({ field }) => (
            <FormField label="Photo" error={formState.errors.url?.message}>
              <ImageField value={field.value} onChange={field.onChange} aspect="aspect-[4/3]" label="image" />
            </FormField>
          )}
        />
        <FormField id="g-caption" label="Caption" error={formState.errors.caption?.message}>
          <Input id="g-caption" {...register("caption")} />
        </FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField id="g-room" label="Room" hint="Used for the filter buttons" error={formState.errors.room?.message}>
            <Input id="g-room" placeholder="Living" {...register("room")} />
          </FormField>
          <FormField id="g-order" label="Order" error={formState.errors.sortOrder?.message}>
            <Input id="g-order" type="number" min={0} {...register("sortOrder", { valueAsNumber: true })} />
          </FormField>
        </div>
      </EditDialog>
    </>
  );
}
