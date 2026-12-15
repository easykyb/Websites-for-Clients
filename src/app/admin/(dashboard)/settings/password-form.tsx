"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { changePassword } from "@/app/actions/auth";
import { passwordSchema, type PasswordInput } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/admin/form-field";

export function PasswordForm() {
  const { register, handleSubmit, formState, reset } = useForm<PasswordInput>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current: "", next: "", confirm: "" },
  });
  const e = formState.errors;

  return (
    <form
      noValidate
      onSubmit={handleSubmit(async (values) => {
        const res = await changePassword(values);
        if ("error" in res) return void toast.error(res.error);
        toast.success("Password changed");
        reset();
      })}
      className="mt-10 rounded-xl border bg-card p-5"
    >
      <h2 className="font-sans text-base font-semibold">Change password</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <FormField id="current" label="Current password" error={e.current?.message}>
          <Input id="current" type="password" autoComplete="current-password" {...register("current")} />
        </FormField>
        <FormField id="next" label="New password" error={e.next?.message}>
          <Input id="next" type="password" autoComplete="new-password" {...register("next")} />
        </FormField>
        <FormField id="confirm" label="Confirm new password" error={e.confirm?.message}>
          <Input id="confirm" type="password" autoComplete="new-password" {...register("confirm")} />
        </FormField>
      </div>
      <Button type="submit" variant="outline" className="mt-4" disabled={formState.isSubmitting}>
        {formState.isSubmitting && <Loader2 className="animate-spin" />} Update password
      </Button>
    </form>
  );
}
