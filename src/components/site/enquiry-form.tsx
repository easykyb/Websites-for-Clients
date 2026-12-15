"use client";

import { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { submitEnquiry } from "@/app/actions/enquiry";
import { enquirySchema, type EnquiryInput } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Product = { slug: string; name: string; price: string; image?: string };

const CONTACT_OPTIONS: { value: EnquiryInput["preferredContact"]; label: string }[] = [
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone call" },
  { value: "whatsapp", label: "WhatsApp" },
];

export function EnquiryForm({ product }: { product?: Product }) {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      preferredContact: "email",
      message: product ? `Hi, I'm interested in the ${product.name}. Could you tell me about availability and delivery?` : "",
      productSlug: product?.slug ?? "",
      company: "",
    },
  });
  const { register, handleSubmit, watch, setValue, formState } = form;
  const { errors, isSubmitting } = formState;
  const preferred = watch("preferredContact");

  async function onSubmit(values: EnquiryInput) {
    setServerError(null);
    const res = await submitEnquiry(values);
    if (res.ok) setSent(true);
    else setServerError(res.error);
  }

  return (
    <AnimatePresence mode="wait">
      {sent ? (
        <motion.div
          key="done"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center gap-3 rounded-2xl bg-card px-6 py-14 text-center"
        >
          <CheckCircle2 className="size-10 text-ink" />
          <h3 className="text-2xl">Thanks — we&apos;ve got your enquiry</h3>
          <p className="max-w-sm text-sm text-muted-foreground">
            Someone from our showroom will get back to you within one business day.
          </p>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >
          {product && (
            <div className="flex items-center gap-4 rounded-xl border bg-card p-3">
              {product.image && (
                <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                  <Image src={product.image} alt="" fill sizes="64px" className="object-cover" />
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground">Enquiring about</p>
                <p className="font-medium">{product.name}</p>
                <p className="text-sm text-muted-foreground">{product.price}</p>
              </div>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Your name" error={errors.name?.message} id="name">
              <Input id="name" autoComplete="name" className="h-11 bg-card" {...register("name")} aria-invalid={!!errors.name} />
            </Field>
            <Field label="Email" error={errors.email?.message} id="email">
              <Input id="email" type="email" autoComplete="email" className="h-11 bg-card" {...register("email")} aria-invalid={!!errors.email} />
            </Field>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">How should we get back to you?</legend>
            <div className="grid grid-cols-3 gap-2">
              {CONTACT_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={preferred === o.value}
                  onClick={() => setValue("preferredContact", o.value, { shouldValidate: formState.isSubmitted })}
                  className={cn(
                    "h-11 rounded-lg border text-sm transition",
                    preferred === o.value ? "border-ink bg-ink text-pearl" : "bg-card hover:border-ink",
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </fieldset>

          <Field
            label={preferred === "email" ? "Phone (optional)" : "Phone / mobile"}
            error={errors.phone?.message}
            id="phone"
          >
            <Input id="phone" type="tel" autoComplete="tel" className="h-11 bg-card" {...register("phone")} aria-invalid={!!errors.phone} />
          </Field>

          <Field label="Message" error={errors.message?.message} id="message">
            <Textarea id="message" rows={5} className="bg-card" {...register("message")} aria-invalid={!!errors.message} />
          </Field>

          {/* Honeypot — hidden from people, tempting to bots */}
          <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
            <label htmlFor="company">Company</label>
            <input id="company" tabIndex={-1} autoComplete="off" {...register("company")} />
          </div>
          <input type="hidden" {...register("productSlug")} />

          {serverError && <p className="text-sm text-destructive">{serverError}</p>}

          <Button type="submit" disabled={isSubmitting} className="h-12 w-full rounded-full text-base font-semibold hover:bg-coral-hover sm:w-auto sm:px-8">
            {isSubmitting && <Loader2 className="animate-spin" />}
            Send enquiry
          </Button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}

function Field({ label, error, id, children }: { label: string; error?: string; id: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
