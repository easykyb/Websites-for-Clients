import { getSettings } from "@/lib/data";
import { PageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "./settings-form";
import { PasswordForm } from "./password-form";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const [{ tab }, s] = await Promise.all([searchParams, getSettings()]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, updatedAt, ...values } = s;
  return (
    <>
      <PageHeader title="Site content" description="Edit the text and photos used across the website." />
      <SettingsForm defaults={values} initialTab={tab ?? "homepage"} />
      <PasswordForm />
    </>
  );
}
