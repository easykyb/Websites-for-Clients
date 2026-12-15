import { db } from "@/lib/db";
import { FaqManager } from "./faq-manager";

export default async function FaqAdminPage() {
  const faqs = await db.faq.findMany({ orderBy: { sortOrder: "asc" } });
  return <FaqManager items={faqs} />;
}
