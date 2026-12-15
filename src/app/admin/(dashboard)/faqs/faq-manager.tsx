"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { deleteFaq, saveFaq } from "@/app/actions/admin";
import { faqSchema, type FaqInput } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/admin/page-header";
import { FormField } from "@/components/admin/form-field";
import { EditDialog } from "@/components/admin/edit-dialog";
import { ConfirmDelete } from "@/components/admin/confirm-delete";

type Item = FaqInput & { id: string };

export function FaqManager({ items }: { items: Item[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | null | undefined>(undefined);
  const form = useForm<FaqInput>({ resolver: zodResolver(faqSchema) });
  const { register, handleSubmit, formState, reset } = form;
  const groups = Array.from(new Set(items.map((i) => i.group)));

  function open(item?: Item) {
    reset(
      item
        ? { question: item.question, answer: item.answer, group: item.group, sortOrder: item.sortOrder }
        : { question: "", answer: "", group: groups[0] ?? "General", sortOrder: items.length },
    );
    setEditing(item?.id ?? null);
  }

  const onSubmit = handleSubmit(async (values) => {
    const res = await saveFaq(editing ?? null, values);
    if (!res.ok) return void toast.error(res.error);
    toast.success("Question saved");
    setEditing(undefined);
    router.refresh();
  });

  return (
    <>
      <PageHeader
        title="FAQs"
        description="Questions shown on the Delivery & FAQ page, grouped by heading. Delivery summary text is under Site content."
        actions={
          <Button onClick={() => open()} className="font-semibold">
            <Plus /> Add question
          </Button>
        }
      />
      <div className="space-y-8">
        {groups.map((g) => (
          <section key={g}>
            <h2 className="mb-3 font-sans text-sm font-semibold text-muted-foreground uppercase">{g}</h2>
            <ul className="divide-y rounded-xl border bg-card">
              {items
                .filter((i) => i.group === g)
                .map((f) => (
                  <li key={f.id} className="flex items-start gap-2 p-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{f.question}</p>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{f.answer}</p>
                    </div>
                    <Button variant="ghost" size="icon-sm" onClick={() => open(f)} aria-label="Edit question">
                      <Pencil />
                    </Button>
                    <ConfirmDelete
                      title="Delete this question?"
                      description={f.question}
                      onConfirm={async () => {
                        const r = await deleteFaq(f.id);
                        if (r.ok) router.refresh();
                        return r;
                      }}
                    />
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>

      <EditDialog
        open={editing !== undefined}
        onOpenChange={(o) => !o && setEditing(undefined)}
        title={editing ? "Edit question" : "New question"}
        onSubmit={onSubmit}
        submitting={formState.isSubmitting}
      >
        <FormField id="f-q" label="Question" error={formState.errors.question?.message}>
          <Input id="f-q" {...register("question")} />
        </FormField>
        <FormField id="f-a" label="Answer" error={formState.errors.answer?.message}>
          <Textarea id="f-a" rows={6} {...register("answer")} />
        </FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField id="f-g" label="Group heading" hint={groups.length ? `e.g. ${groups.join(", ")}` : undefined} error={formState.errors.group?.message}>
            <Input id="f-g" list="faq-groups" {...register("group")} />
            <datalist id="faq-groups">
              {groups.map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
          </FormField>
          <FormField id="f-o" label="Order" error={formState.errors.sortOrder?.message}>
            <Input id="f-o" type="number" min={0} {...register("sortOrder", { valueAsNumber: true })} />
          </FormField>
        </div>
      </EditDialog>
    </>
  );
}
