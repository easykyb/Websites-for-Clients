import { db } from "@/lib/db";
import { getSettings } from "@/lib/data";
import { requireAdmin } from "@/lib/session";
import { AdminMobileBar, AdminSidebar } from "@/components/admin/admin-nav";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [settings, newEnquiries] = await Promise.all([getSettings(), db.enquiry.count({ where: { status: "NEW" } })]);
  return (
    <div className="flex min-h-dvh">
      <AdminSidebar storeName={settings.storeName} newEnquiries={newEnquiries} />
      <div className="min-w-0 flex-1">
        <AdminMobileBar storeName={settings.storeName} newEnquiries={newEnquiries} />
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
