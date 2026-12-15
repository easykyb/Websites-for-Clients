"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ChevronLeft, ChevronRight, ImagePlus, Loader2, Star, X } from "lucide-react";
import { toast } from "sonner";
import { saveProduct } from "@/app/actions/admin";
import { productSchema, type ProductInput } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormField } from "@/components/admin/form-field";
import { IMAGE_ACCEPT, uploadImages } from "@/components/admin/upload";
import { cn } from "@/lib/utils";

export function ProductForm({
  id,
  defaults,
  categories,
}: {
  id: string | null;
  defaults: ProductInput;
  categories: { id: string; name: string }[];
}) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const form = useForm<ProductInput>({ resolver: zodResolver(productSchema), defaultValues: defaults });
  const { register, control, handleSubmit, formState } = form;
  const { errors, isSubmitting, isDirty } = formState;
  const images = useFieldArray({ control, name: "images" });

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    try {
      const urls = await uploadImages(files);
      urls.forEach((url) => images.append({ url, alt: "" }));
      toast.success(`${urls.length} image${urls.length > 1 ? "s" : ""} added — remember to save`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function onSubmit(values: ProductInput) {
    const res = await saveProduct(id, values);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(id ? "Product saved" : "Product created");
    if (!id && res.id) router.replace(`/admin/products/${res.id}`);
    else form.reset(values);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))} noValidate>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon" aria-label="Back to products">
            <Link href="/admin/products">
              <ArrowLeft />
            </Link>
          </Button>
          <h1 className="font-sans text-2xl font-semibold tracking-tight">{id ? defaults.name || "Edit product" : "New product"}</h1>
        </div>
        <div className="flex items-center gap-2">
          {isDirty && <span className="text-xs text-muted-foreground">Unsaved changes</span>}
          <Button type="submit" disabled={isSubmitting || uploading} className="h-10 px-5 font-semibold">
            {isSubmitting && <Loader2 className="animate-spin" />} Save product
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          {/* Photos */}
          <section className="rounded-xl border bg-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-sans text-base font-semibold">Photos</h2>
                <p className="text-xs text-muted-foreground">The first photo is the main one. Use the arrows to reorder.</p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => fileInput.current?.click()} disabled={uploading}>
                {uploading ? <Loader2 className="animate-spin" /> : <ImagePlus />} Add photos
              </Button>
            </div>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                addFiles(e.dataTransfer.files);
              }}
              className={cn("grid grid-cols-2 gap-3 rounded-lg sm:grid-cols-3", dragOver && "ring-2 ring-ink ring-offset-4")}
            >
              {images.fields.map((field, i) => (
                <div key={field.id} className="overflow-hidden rounded-lg border bg-background">
                  <div className="relative aspect-square bg-muted">
                    <Image src={form.getValues(`images.${i}.url`)} alt="" fill sizes="240px" className="object-cover" />
                    {i === 0 && (
                      <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-xs text-pearl">
                        <Star className="size-3" /> Main
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => images.remove(i)}
                      className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-background/90 hover:bg-background"
                      aria-label="Remove photo"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1 p-2">
                    <Button type="button" variant="ghost" size="icon-xs" disabled={i === 0} onClick={() => images.move(i, i - 1)} aria-label="Move left">
                      <ChevronLeft />
                    </Button>
                    <Input placeholder="Describe photo (for accessibility)" className="h-7 text-xs" {...register(`images.${i}.alt`)} />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      disabled={i === images.fields.length - 1}
                      onClick={() => images.move(i, i + 1)}
                      aria-label="Move right"
                    >
                      <ChevronRight />
                    </Button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="flex aspect-square flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed text-sm text-muted-foreground hover:border-ink/40 hover:text-foreground"
              >
                <ImagePlus className="size-6" />
                Drop photos or click
              </button>
            </div>
            {errors.images && <p className="mt-2 text-xs text-destructive">{errors.images.message ?? "Check the photos"}</p>}
            <input ref={fileInput} type="file" multiple accept={IMAGE_ACCEPT} className="hidden" onChange={(e) => addFiles(e.target.files)} />
          </section>

          {/* Details */}
          <section className="space-y-5 rounded-xl border bg-card p-5">
            <h2 className="font-sans text-base font-semibold">Details</h2>
            <FormField id="name" label="Product name" error={errors.name?.message}>
              <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
            </FormField>
            <FormField id="shortDescription" label="Short description" hint="One or two sentences, shown near the price." error={errors.shortDescription?.message}>
              <Textarea id="shortDescription" rows={2} {...register("shortDescription")} />
            </FormField>
            <FormField id="description" label="Full description" hint="Shown under 'About this piece'. Leave a blank line between paragraphs." error={errors.description?.message}>
              <Textarea id="description" rows={7} {...register("description")} />
            </FormField>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id="material" label="Material" error={errors.material?.message}>
                <Input id="material" placeholder="e.g. Velvet" {...register("material")} />
              </FormField>
              <FormField id="colour" label="Colour" error={errors.colour?.message}>
                <Input id="colour" placeholder="e.g. Forest green" {...register("colour")} />
              </FormField>
              <FormField id="dimensions" label="Dimensions" error={errors.dimensions?.message}>
                <Input id="dimensions" placeholder="W 210 × D 92 × H 82 cm" {...register("dimensions")} />
              </FormField>
              <FormField id="leadTime" label="Availability" error={errors.leadTime?.message}>
                <Input id="leadTime" placeholder="In stock · 1–2 weeks" {...register("leadTime")} />
              </FormField>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="space-y-4 rounded-xl border bg-card p-5">
            <h2 className="font-sans text-base font-semibold">Visibility</h2>
            <Controller
              control={control}
              name="published"
              render={({ field }) => (
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Label htmlFor="published">Show on website</Label>
                    <p className="text-xs text-muted-foreground">Off keeps it saved but hidden.</p>
                  </div>
                  <Switch id="published" checked={field.value} onCheckedChange={field.onChange} />
                </div>
              )}
            />
            <Controller
              control={control}
              name="featured"
              render={({ field }) => (
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Label htmlFor="featured">Feature on homepage</Label>
                    <p className="text-xs text-muted-foreground">Appears under &ldquo;Featured pieces&rdquo;.</p>
                  </div>
                  <Switch id="featured" checked={field.value} onCheckedChange={field.onChange} />
                </div>
              )}
            />
          </section>

          <section className="space-y-5 rounded-xl border bg-card p-5">
            <h2 className="font-sans text-base font-semibold">Price & category</h2>
            <FormField id="price" label="Price (AUD)" error={errors.price?.message}>
              <div className="relative">
                <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">$</span>
                <Input id="price" inputMode="decimal" className="pl-7" {...register("price")} aria-invalid={!!errors.price} />
              </div>
            </FormField>
            <FormField id="compareAt" label="Was price (optional)" hint="Shows a 'Sale' badge with the old price crossed out." error={errors.compareAt?.message}>
              <div className="relative">
                <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">$</span>
                <Input id="compareAt" inputMode="decimal" className="pl-7" {...register("compareAt")} />
              </div>
            </FormField>
            <Controller
              control={control}
              name="categoryId"
              render={({ field }) => (
                <FormField id="category" label="Category" error={errors.categoryId?.message}>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="category" className="w-full" aria-invalid={!!errors.categoryId}>
                      <SelectValue placeholder="Choose a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
              )}
            />
            <FormField id="slug" label="Web address" hint="Leave blank to create one from the name." error={errors.slug?.message}>
              <div className="flex items-center rounded-lg border bg-background pl-3 text-sm">
                <span className="text-muted-foreground">/product/</span>
                <Input id="slug" className="border-0 pl-0.5 shadow-none focus-visible:ring-0" {...register("slug")} />
              </div>
            </FormField>
          </section>
        </div>
      </div>
    </form>
  );
}
