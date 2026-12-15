import { db } from "@/lib/db";
import { getSettings } from "@/lib/data";
import { PageHeader } from "@/components/admin/page-header";
import { EnquiriesTable } from "./enquiries-table";

export default async function EnquiriesPage() {
  const [rows, s] = await Promise.all([
    db.enquiry.findMany({ orderBy: { createdAt: "desc" }, include: { product: { select: { slug: true } } } }),
    getSettings(),
  ]);
  return (
    <>
      <PageHeader
        title="Enquiries"
        description="Every message sent from the Contact page. They're also emailed to you when email is set up."
      />
      <EnquiriesTable
        storeName={s.storeName}
        data={rows.map((e) => ({
          id: e.id,
          name: e.name,
          email: e.email,
          phone: e.phone,
          preferredContact: e.preferredContact,
          message: e.message,
          productName: e.productName,
          productSlug: e.product?.slug ?? "",
          status: e.status,
          createdAt: e.createdAt.toISOString(),
        }))}
      />
    </>
  );
}
