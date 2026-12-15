"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { saveSettings } from "@/app/actions/admin";
import { settingsSchema, type SettingsInput } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FormField } from "@/components/admin/form-field";
import { ImageField } from "@/components/admin/image-field";

export function SettingsForm({ defaults, initialTab }: { defaults: SettingsInput; initialTab: string }) {
  const router = useRouter();
  const form = useForm<SettingsInput>({ resolver: zodResolver(settingsSchema), defaultValues: defaults });
  const { register, control, handleSubmit, formState, reset } = form;
  const e = formState.errors;

  const onSubmit = handleSubmit(
    async (values) => {
      const res = await saveSettings(values);
      if (!res.ok) return void toast.error(res.error);
      toast.success("Website updated");
      reset(values);
      router.refresh();
    },
    () => toast.error("Please fix the highlighted fields"),
  );

  const text = (name: keyof SettingsInput, label: string, hint?: string, placeholder?: string) => (
    <FormField id={name} label={label} hint={hint} error={e[name]?.message}>
      <Input id={name} placeholder={placeholder} {...register(name)} aria-invalid={!!e[name]} />
    </FormField>
  );
  const area = (name: keyof SettingsInput, label: string, rows = 4, hint?: string) => (
    <FormField id={name} label={label} hint={hint} error={e[name]?.message}>
      <Textarea id={name} rows={rows} {...register(name)} />
    </FormField>
  );
  const image = (name: "heroImage" | "aboutImage", label: string, aspect: string) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <FormField label={label} error={e[name]?.message}>
          <ImageField value={field.value} onChange={field.onChange} aspect={aspect} label="image" />
        </FormField>
      )}
    />
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <Tabs defaultValue={initialTab}>
        <div className="sticky top-14 z-10 -mx-1 mb-4 flex flex-wrap items-center justify-between gap-3 bg-background/95 px-1 py-2 backdrop-blur lg:top-0">
          <TabsList>
            <TabsTrigger value="homepage">Homepage</TabsTrigger>
            <TabsTrigger value="contact">Contact details</TabsTrigger>
            <TabsTrigger value="about">About page</TabsTrigger>
            <TabsTrigger value="delivery">Delivery</TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            {formState.isDirty && <span className="text-xs text-muted-foreground">Unsaved changes</span>}
            <Button type="submit" disabled={formState.isSubmitting} className="h-10 px-5 font-semibold">
              {formState.isSubmitting && <Loader2 className="animate-spin" />} Save changes
            </Button>
          </div>
        </div>

        <TabsContent value="homepage" className="grid gap-6 rounded-xl border bg-card p-5 lg:grid-cols-2">
          <div className="space-y-5">
            {text("storeName", "Store name")}
            {text("tagline", "Tagline", "Small text above the homepage headline and in the footer.")}
            {text("announcement", "Announcement bar", "Thin strip at the very top of every page. Leave blank to hide.")}
            {text("heroTitle", "Homepage headline")}
            {area("heroSubtitle", "Homepage intro text", 3)}
            {text("heroCtaLabel", "Main button label")}
          </div>
          {image("heroImage", "Homepage banner photo", "aspect-[16/9]")}
        </TabsContent>

        <TabsContent value="contact" className="grid gap-5 rounded-xl border bg-card p-5 sm:grid-cols-2">
          {text("phone", "Phone", "Shown in the header and used for tap-to-call.", "02 9000 1234")}
          {text("whatsapp", "WhatsApp number", "Mobile number with WhatsApp. Australian 04… numbers are converted automatically.", "0412 345 678")}
          {text("email", "Email", "Shown on the site. Enquiries go here unless another address is set on the server.")}
          {text("mapQuery", "Map location", "Address or place name shown on the Google map.")}
          <div className="sm:col-span-2">{area("address", "Showroom address", 2)}</div>
          <div className="sm:col-span-2">{area("hours", "Opening hours", 4, "One line per day or range.")}</div>
        </TabsContent>

        <TabsContent value="about" className="grid gap-6 rounded-xl border bg-card p-5 lg:grid-cols-2">
          <div className="space-y-5">
            {text("aboutTitle", "Heading")}
            {area("aboutBody", "Story", 12, "Leave a blank line between paragraphs.")}
          </div>
          {image("aboutImage", "Photo", "aspect-[4/5]")}
        </TabsContent>

        <TabsContent value="delivery" className="rounded-xl border bg-card p-5">
          {area("deliveryInfo", "Delivery at a glance", 8, "Shown at the top of the Delivery & FAQ page. One point per line.")}
        </TabsContent>
      </Tabs>
    </form>
  );
}
