import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/data";
import { formatPrice, telLink, whatsappLink } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { EnquiryForm } from "@/components/site/enquiry-form";

export const metadata: Metadata = { title: "Contact us", description: "Enquire about a piece, visit our showroom or message us on WhatsApp." };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const { product: slug } = await searchParams;
  const [s, product] = await Promise.all([
    getSettings(),
    slug
      ? db.product.findFirst({
          where: { slug, published: true },
          include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
        })
      : null,
  ]);

  const waText = product
    ? `Hi ${s.storeName}, I'm interested in the ${product.name} (${formatPrice(product.priceCents)}).`
    : `Hi ${s.storeName}, I have a question.`;

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pt-12 pb-10 sm:px-6 lg:px-8 lg:pt-16">
        <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-pearl/60 uppercase">Contact us</p>
        <h1 className="max-w-2xl text-4xl sm:text-5xl">{product ? "Let's talk about your new piece" : "We'd love to hear from you"}</h1>
        <p className="mt-3 max-w-2xl text-pearl/70">
          We don&apos;t sell online. Send an enquiry, message us or drop into the showroom and we&apos;ll confirm stock, delivery and payment with you directly.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {s.whatsapp && (
            <Button asChild className="h-12 rounded-full px-6 text-base font-semibold hover:bg-coral-hover">
              <a href={whatsappLink(s.whatsapp, waText)} target="_blank" rel="noopener noreferrer">
                <MessageCircle /> WhatsApp us
              </a>
            </Button>
          )}
          {s.phone && (
            <Button asChild variant="outline" className="h-12 rounded-full border-pearl/30 bg-transparent px-6 text-base text-pearl hover:bg-pearl hover:text-ink">
              <a href={telLink(s.phone)}>
                <Phone /> Call {s.phone}
              </a>
            </Button>
          )}
        </div>
      </section>

      <section className="surface-pearl">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[3fr_2fr] lg:px-8 lg:py-20">
          <div>
            <h2 className="mb-6 text-3xl">Send an enquiry</h2>
            <EnquiryForm
              product={
                product
                  ? { slug: product.slug, name: product.name, price: formatPrice(product.priceCents), image: product.images[0]?.url }
                  : undefined
              }
            />
          </div>

          <aside className="space-y-6">
            <div className="space-y-5 rounded-2xl bg-ink p-6 text-pearl sm:p-8">
              <h2 className="text-2xl">Visit the showroom</h2>
              {s.address && (
                <p className="flex gap-3">
                  <MapPin className="mt-1 size-4 shrink-0 text-coral" /> {s.address}
                </p>
              )}
              {s.hours && (
                <p className="flex gap-3 whitespace-pre-line">
                  <Clock className="mt-1 size-4 shrink-0 text-coral" /> {s.hours}
                </p>
              )}
              {s.phone && (
                <a href={telLink(s.phone)} className="flex gap-3 hover:underline">
                  <Phone className="mt-1 size-4 shrink-0 text-coral" /> {s.phone}
                </a>
              )}
              {s.email && (
                <a href={`mailto:${s.email}`} className="flex gap-3 break-all hover:underline">
                  <Mail className="mt-1 size-4 shrink-0 text-coral" /> {s.email}
                </a>
              )}
            </div>
            {s.mapQuery && (
              <div className="aspect-[4/3] overflow-hidden rounded-2xl border">
                <iframe
                  title="Showroom location map"
                  src={`https://www.google.com/maps?q=${encodeURIComponent(s.mapQuery)}&output=embed`}
                  className="h-full w-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
