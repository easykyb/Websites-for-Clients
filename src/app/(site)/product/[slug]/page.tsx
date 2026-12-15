import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Clock, MessageCircle, Phone, Ruler, Palette, Layers } from "lucide-react";
import { getProductBySlug, getProducts, getSettings } from "@/lib/data";
import { formatPrice, telLink, whatsappLink } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { ProductGallery } from "@/components/site/product-gallery";
import { ProductCard } from "@/components/site/product-card";
import { SectionHeading } from "@/components/site/section-heading";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.shortDescription,
    openGraph: { images: p.images[0] ? [p.images[0].url] : [] },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();

  const [settings, related] = await Promise.all([
    getSettings(),
    getProducts({ categorySlug: product.category.slug, take: 5 }),
  ]);
  const others = related.filter((r) => r.id !== product.id).slice(0, 4);
  const onSale = product.compareAtCents && product.compareAtCents > product.priceCents;
  const pageUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/product/${product.slug}`;

  const specs = [
    { icon: Layers, label: "Material", value: product.material },
    { icon: Palette, label: "Colour", value: product.colour },
    { icon: Ruler, label: "Dimensions", value: product.dimensions },
    { icon: Clock, label: "Availability", value: product.leadTime },
  ].filter((s) => s.value);

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1 text-sm text-pearl/60">
          <Link href="/shop" className="hover:text-pearl">Shop</Link>
          <ChevronRight className="size-3.5" />
          <Link href={`/shop/${product.category.slug}`} className="hover:text-pearl">{product.category.name}</Link>
          <ChevronRight className="size-3.5" />
          <span className="text-pearl/90">{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <ProductGallery images={product.images.map((i) => ({ url: i.url, alt: i.alt || product.name }))} />

          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-xs font-semibold tracking-[0.2em] text-pearl/60 uppercase">{product.category.name}</p>
            <h1 className="mt-2 text-3xl sm:text-5xl">{product.name}</h1>
            <p className="mt-4 flex items-baseline gap-3 text-2xl">
              {formatPrice(product.priceCents)}
              {onSale && <span className="text-base text-pearl/50 line-through">{formatPrice(product.compareAtCents!)}</span>}
              {onSale && <span className="rounded-full bg-coral px-2.5 py-0.5 text-xs font-semibold text-ink">Sale</span>}
            </p>
            {product.shortDescription && <p className="mt-5 text-lg text-pearl/80">{product.shortDescription}</p>}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Button asChild className="h-12 flex-1 rounded-full text-base font-semibold hover:bg-coral-hover">
                <Link href={`/contact?product=${product.slug}`}>Enquire about this piece</Link>
              </Button>
              {settings.whatsapp && (
                <Button asChild variant="outline" className="h-12 flex-1 rounded-full border-pearl/30 bg-transparent text-base text-pearl hover:bg-pearl hover:text-ink">
                  <a
                    href={whatsappLink(settings.whatsapp, `Hi ${settings.storeName}, I'm interested in the ${product.name} (${formatPrice(product.priceCents)}). ${pageUrl}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle /> WhatsApp us
                  </a>
                </Button>
              )}
            </div>
            {settings.phone && (
              <a href={telLink(settings.phone)} className="mt-4 inline-flex items-center gap-2 text-sm text-pearl/70 hover:text-pearl">
                <Phone className="size-4" /> Or call {settings.phone}
              </a>
            )}
            <p className="mt-3 text-xs text-pearl/50">We don&apos;t take payments online — we&apos;ll confirm stock, delivery and payment with you directly.</p>

            {specs.length > 0 && (
              <dl className="surface-pearl mt-10 divide-y rounded-2xl">
                {specs.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3 px-5 py-4">
                    <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <dt className="w-28 shrink-0 text-sm text-muted-foreground">{label}</dt>
                    <dd className="text-sm font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {product.description && (
              <div className="mt-10">
                <h2 className="text-xl">About this piece</h2>
                <div className="mt-3 space-y-4 whitespace-pre-line text-pearl/80">{product.description}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {others.length > 0 && (
        <section className="surface-pearl">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <SectionHeading title="You might also like" href={`/shop/${product.category.slug}`} linkLabel={`More ${product.category.name.toLowerCase()}`} />
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
              {others.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
