import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle, ShieldCheck, Store, Truck } from "lucide-react";
import { db } from "@/lib/db";
import { getCategories, getProducts, getSettings } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/site/product-card";
import { SectionHeading } from "@/components/site/section-heading";
import { Reveal } from "@/components/site/reveal";

const PROMISES = [
  { icon: Truck, title: "Delivered & assembled", text: "Free Sydney metro delivery over $1,500" },
  { icon: ShieldCheck, title: "5-year warranty", text: "On every frame we sell" },
  { icon: Store, title: "See it in person", text: "Most pieces on our showroom floor" },
  { icon: MessageCircle, title: "Real people", text: "Replies within one business day" },
];

const STEPS = [
  { n: "01", title: "Browse", text: "Explore the collection and save the pieces you love." },
  { n: "02", title: "Enquire", text: "Send an enquiry, call or WhatsApp us. We'll confirm stock, fabrics and a delivery date." },
  { n: "03", title: "We deliver", text: "Pay securely in store or by bank transfer, and our team delivers and sets up." },
];

export default async function HomePage() {
  const [s, categories, featured, inspiration] = await Promise.all([
    getSettings(),
    getCategories(),
    getProducts({ featured: true, take: 8 }),
    db.galleryImage.findMany({ orderBy: { sortOrder: "asc" }, take: 4 }),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        {s.heroImage && (
          <Image src={s.heroImage} alt="" fill priority sizes="100vw" className="-z-10 object-cover" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/80 to-ink/40 lg:bg-gradient-to-r lg:from-ink lg:via-ink/85 lg:to-ink/20" />
        <div className="mx-auto flex min-h-[70vh] max-w-7xl items-center px-4 py-24 sm:px-6 lg:min-h-[78vh] lg:px-8">
          <Reveal className="max-w-xl">
            {s.tagline && <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-pearl/70 uppercase">{s.tagline}</p>}
            <h1 className="text-4xl leading-[1.05] sm:text-6xl">{s.heroTitle}</h1>
            {s.heroSubtitle && <p className="mt-6 text-lg text-pearl/80">{s.heroSubtitle}</p>}
            <div className="mt-10 flex flex-wrap gap-3">
              <Button asChild className="h-12 rounded-full px-7 text-base font-semibold hover:bg-coral-hover">
                <Link href="/shop">
                  {s.heroCtaLabel || "Shop the collection"} <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-12 rounded-full border-pearl/40 bg-transparent px-7 text-base text-pearl hover:bg-pearl hover:text-ink">
                <Link href="/contact">Visit the showroom</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Promises */}
      <section className="border-y border-ink-line bg-ink-raised">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-8">
          {PROMISES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3">
              <Icon className="mt-0.5 size-5 shrink-0 text-coral" />
              <div>
                <p className="text-sm font-medium">{title}</p>
                <p className="text-xs text-pearl/60 sm:text-sm">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories — pearl */}
      <section className="surface-pearl">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Shop by room" title="Find your next favourite piece" href="/shop" linkLabel="All furniture" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {categories.map((c, i) => (
              <Reveal key={c.id} delay={i * 0.05}>
                <Link href={`/shop/${c.slug}`} className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                  {c.image && (
                    <Image src={c.image} alt="" fill sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover transition duration-700 group-hover:scale-105" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-pearl sm:p-6">
                    <div>
                      <h3 className="text-xl sm:text-2xl">{c.name}</h3>
                      <p className="hidden text-sm text-pearl/80 sm:block">{c.description}</p>
                    </div>
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-pearl text-ink transition group-hover:bg-coral">
                      <ArrowRight className="size-4" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Customer favourites" title="Featured pieces" href="/shop" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* How it works — pearl */}
      <section className="surface-pearl">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="No checkout, no fuss" title="How buying with us works" />
          <div className="grid gap-5 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <Reveal key={step.n} delay={i * 0.08}>
                <div className="h-full rounded-2xl border bg-card p-7">
                  <p className="font-heading text-4xl text-ink/25">{step.n}</p>
                  <h3 className="mt-4 text-2xl">{step.title}</h3>
                  <p className="mt-2 text-muted-foreground">{step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-10">
            <Button asChild className="h-12 rounded-full px-7 text-base font-semibold hover:bg-coral-hover">
              <Link href="/contact">
                Make an enquiry <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Inspiration */}
      {inspiration.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Inspiration" title="Real rooms, real homes" href="/gallery" linkLabel="See the gallery" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {inspiration.map((g, i) => (
              <Link
                key={g.id}
                href="/gallery"
                className={`group relative overflow-hidden rounded-2xl ${i === 0 ? "col-span-2 row-span-2 aspect-square lg:aspect-auto" : "aspect-square"}`}
              >
                <Image src={g.url} alt={g.caption} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
