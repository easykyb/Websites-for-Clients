import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getCategories, getSettings } from "@/lib/data";
import { telLink, whatsappLink } from "@/lib/format";

export async function Footer() {
  const [s, categories] = await Promise.all([getSettings(), getCategories()]);
  return (
    <footer className="border-t border-ink-line bg-ink">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <p className="font-heading text-2xl">{s.storeName}</p>
          {s.tagline && <p className="max-w-xs text-sm text-pearl/70">{s.tagline}</p>}
        </div>
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-pearl/50 uppercase">Shop</p>
          <ul className="space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/shop/${c.slug}`} className="text-pearl/80 hover:text-pearl">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-pearl/50 uppercase">Visit</p>
          {s.address && (
            <p className="flex gap-2 text-sm text-pearl/80">
              <MapPin className="mt-0.5 size-4 shrink-0" />
              {s.address}
            </p>
          )}
          {s.hours && <p className="mt-3 text-sm whitespace-pre-line text-pearl/70">{s.hours}</p>}
        </div>
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-pearl/50 uppercase">Talk to us</p>
          <ul className="space-y-2 text-sm">
            {s.phone && (
              <li>
                <a href={telLink(s.phone)} className="inline-flex items-center gap-2 text-pearl/80 hover:text-pearl">
                  <Phone className="size-4" /> {s.phone}
                </a>
              </li>
            )}
            {s.whatsapp && (
              <li>
                <a
                  href={whatsappLink(s.whatsapp, `Hi ${s.storeName}, I have a question.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-pearl/80 hover:text-pearl"
                >
                  <MessageCircle className="size-4" /> WhatsApp
                </a>
              </li>
            )}
            {s.email && (
              <li>
                <a href={`mailto:${s.email}`} className="inline-flex items-center gap-2 text-pearl/80 hover:text-pearl">
                  <Mail className="size-4" /> {s.email}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-line">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 px-4 py-6 text-xs text-pearl/50 sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {s.storeName}. All prices in AUD incl. GST.
          </p>
          <p>We don&apos;t sell online — enquire and we&apos;ll take care of the rest.</p>
        </div>
      </div>
    </footer>
  );
}
