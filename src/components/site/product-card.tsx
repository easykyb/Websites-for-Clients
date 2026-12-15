import Image from "next/image";
import Link from "next/link";
import type { ProductCardData } from "@/lib/data";
import { formatPrice } from "@/lib/format";

export function ProductCard({ product, priority }: { product: ProductCardData; priority?: boolean }) {
  const [first, second] = product.images;
  return (
    <Link
      href={`/product/${product.slug}`}
      className="group surface-pearl flex flex-col overflow-hidden rounded-2xl shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:ring-2 focus-visible:ring-coral"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-pearl-dim">
        {first && (
          <Image
            src={first.url}
            alt={first.alt || product.name}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
        )}
        {second && (
          <Image
            src={second.url}
            alt=""
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="object-cover opacity-0 transition duration-700 group-hover:opacity-100"
          />
        )}
        {product.compareAtCents && product.compareAtCents > product.priceCents && (
          <span className="absolute top-3 left-3 rounded-full bg-coral px-2.5 py-1 text-xs font-semibold text-ink">Sale</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs tracking-wide text-muted-foreground uppercase">{product.category.name}</p>
        <h3 className="font-heading text-base leading-snug sm:text-lg">{product.name}</h3>
        <p className="mt-auto flex items-baseline gap-2 pt-2 text-sm font-medium">
          {formatPrice(product.priceCents)}
          {product.compareAtCents && product.compareAtCents > product.priceCents && (
            <span className="text-xs text-muted-foreground line-through">{formatPrice(product.compareAtCents)}</span>
          )}
        </p>
      </div>
    </Link>
  );
}
