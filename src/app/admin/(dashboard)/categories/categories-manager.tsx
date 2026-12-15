"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { deleteCategory, saveCategory } from "@/app/actions/admin";
import { categorySchema, type CategoryInput } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/admin/page-header";
import { FormField } from "@/components/admin/form-field";
import { ImageField } from "@/components/admin/image-field";
import { EditDialog } from "@/components/admin/edit-dialog";
import { ConfirmDelete } from "@/components/admin/confirm-delete";

type Item = CategoryInput & { id: string; count: number };
const EMPTY: CategoryInput = { name: "", slug: "", description: "", image: "", sortOrder: 0 };

export function CategoriesManager({ items }: { items: Item[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | null | undefined>(undefined); // undefined = closed, null = new
  const form = useForm<CategoryInput>({ resolver: zodResolver(categorySchema), defaultValues: EMPTY });
  const { register, control, handleSubmit, formState, reset } = form;

  function open(item?: Item) {
    reset(item ? { name: item.name, slug: item.slug, description: item.description, image: item.image, sortOrder: item.sortOrder } : { ...EMPTY, sortOrder: items.length });
    setEditing(item?.id ?? null);
  }

  const onSubmit = handleSubmit(async (values) => {
    const res = await saveCategory(editing ?? null, values);
    if (!res.ok) return void toast.error(res.error);
    toast.success("Category saved");
    setEditing(undefined);
    router.refresh();
  });

  return (
    <>
      <PageHeader
        title="Categories"
        description="Sections of the shop, shown on the homepage and in the menu. Lower order numbers appear first."
        actions={
          <Button onClick={() => open()} className="font-semibold">
            <Plus /> Add category
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((c) => (
          <div key={c.id} className="overflow-hidden rounded-xl border bg-card">
            <div className="relative aspect-[16/9] bg-muted">
              {c.image && <Image src={c.image} alt="" fill sizes="400px" className="object-cover" />}
            </div>
            <div className="flex items-start gap-2 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{c.name}</p>
                <p className="text-xs text-muted-foreground">
                  {c.count} product{c.count === 1 ? "" : "s"} · order {c.sortOrder}
                </p>
              </div>
              <Button variant="ghost" size="icon-sm" onClick={() => open(c)} aria-label={`Edit ${c.name}`}>
                <Pencil />
              </Button>
              <ConfirmDelete
                title={`Delete ${c.name}?`}
                description="Categories that still contain products can't be deleted. Move those products first."
                onConfirm={async () => {
                  const r = await deleteCategory(c.id);
                  if (r.ok) router.refresh();
                  return r;
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <EditDialog
        open={editing !== undefined}
        onOpenChange={(o) => !o && setEditing(undefined)}
        title={editing ? "Edit category" : "New category"}
        onSubmit={onSubmit}
        submitting={formState.isSubmitting}
      >
        <FormField id="c-name" label="Name" error={formState.errors.name?.message}>
          <Input id="c-name" {...register("name")} />
        </FormField>
        <FormField id="c-desc" label="Short description" error={formState.errors.description?.message}>
          <Textarea id="c-desc" rows={2} {...register("description")} />
        </FormField>
        <Controller
          control={control}
          name="image"
          render={({ field }) => (
            <FormField label="Cover photo" error={formState.errors.image?.message}>
              <ImageField value={field.value} onChange={field.onChange} aspect="aspect-[16/9]" label="image" />
            </FormField>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField id="c-order" label="Order" error={formState.errors.sortOrder?.message}>
            <Input id="c-order" type="number" min={0} {...register("sortOrder", { valueAsNumber: true })} />
          </FormField>
          <FormField id="c-slug" label="Web address" hint="Blank = from name" error={formState.errors.slug?.message}>
            <Input id="c-slug" {...register("slug")} />
          </FormField>
        </div>
      </EditDialog>
    </>
  );
}
