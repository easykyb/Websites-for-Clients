"use server";

import { Resend } from "resend";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/data";
import { enquirySchema, type EnquiryInput } from "@/lib/schemas";

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function submitEnquiry(input: EnquiryInput): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = enquirySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form" };
  const d = parsed.data;

  // Honeypot filled in: pretend success, store nothing.
  if (d.company) return { ok: true };

  const product = d.productSlug
    ? await db.product.findUnique({ where: { slug: d.productSlug }, select: { id: true, name: true } })
    : null;

  await db.enquiry.create({
    data: {
      name: d.name,
      email: d.email,
      phone: d.phone,
      preferredContact: d.preferredContact,
      message: d.message,
      productId: product?.id,
      productName: product?.name ?? "",
    },
  });

  const settings = await getSettings();
  const to = process.env.ENQUIRY_TO_EMAIL || settings.email;
  if (process.env.RESEND_API_KEY && to) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const subject = product ? `New enquiry: ${product.name}` : `New enquiry from ${d.name}`;
      const rows: [string, string][] = [
        ["Name", d.name],
        ["Email", d.email],
        ["Phone", d.phone || "—"],
        ["Prefers", d.preferredContact],
        ["Product", product?.name ?? "General enquiry"],
      ];
      await resend.emails.send({
        from: process.env.ENQUIRY_FROM_EMAIL || "Enquiries <onboarding@resend.dev>",
        to,
        replyTo: d.email,
        subject,
        html: `<h2>${escape(subject)}</h2><table>${rows
          .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#555">${k}</td><td>${escape(v)}</td></tr>`)
          .join("")}</table><p style="white-space:pre-wrap">${escape(d.message)}</p>`,
      });
    } catch (e) {
      // The enquiry is already saved in the admin inbox; don't fail the customer.
      console.error("Enquiry email failed", e);
    }
  }

  return { ok: true };
}
