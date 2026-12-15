"use client";

import { useState } from "react";
import Image from "next/image";
import { Expand } from "lucide-react";
import { Lightbox, type LightboxImage } from "./lightbox";
import { cn } from "@/lib/utils";

export function ProductGallery({ images }: { images: LightboxImage[] }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const main = images[active];

  if (!main) {
    return <div className="aspect-[4/5] rounded-2xl bg-ink-raised" />;
  }

  return (
    <div className="flex flex-col gap-3 lg:flex-row-reverse">
      <button
        type="button"
        onClick={() => setOpen(active)}
        className="group relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-pearl-dim sm:aspect-[5/4] lg:aspect-[4/5]"
        aria-label="Enlarge image"
      >
        <Image
          src={main.url}
          alt={main.alt}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-ink/80 px-3 py-1.5 text-xs font-medium text-pearl backdrop-blur">
          <Expand className="size-3.5" /> Click to enlarge
        </span>
      </button>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto lg:w-20 lg:flex-col">
          {images.map((img, i) => (
            <button
              key={img.url + i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`View image ${i + 1}`}
              className={cn(
                "relative aspect-square w-16 shrink-0 overflow-hidden rounded-lg ring-2 transition lg:w-full",
                i === active ? "ring-coral" : "opacity-70 ring-transparent hover:opacity-100",
              )}
            >
              <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      <Lightbox images={images} index={open} onIndexChange={setOpen} />
    </div>
  );
}
