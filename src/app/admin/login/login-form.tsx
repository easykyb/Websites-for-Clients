"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { login } from "@/app/actions/auth";
import { loginSchema, type LoginInput } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/admin/form-field";

export function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        setError(null);
        const res = await login(values);
        if (res?.error) setError(res.error);
      })}
    >
      <FormField id="email" label="Email" error={formState.errors.email?.message}>
        <Input id="email" type="email" autoComplete="username" className="h-10" {...register("email")} />
      </FormField>
      <FormField id="password" label="Password" error={formState.errors.password?.message}>
        <Input id="password" type="password" autoComplete="current-password" className="h-10" {...register("password")} />
      </FormField>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="h-10 w-full bg-ink font-semibold text-pearl hover:bg-ink/90" disabled={formState.isSubmitting}>
        {formState.isSubmitting && <Loader2 className="animate-spin" />} Sign in
      </Button>
    </form>
  );
}
