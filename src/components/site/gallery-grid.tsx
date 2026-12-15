"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Lightbox } from "./lightbox";
import { cn } from "@/lib/utils";

type Item = { id: string; url: string; caption: string; room: string };

export function GalleryGrid({ items }: { items: Item[] }) {
  const rooms = useMemo(() => ["All", ...Array.from(new Set(items.map((i) => i.room).filter(Boolean)))], [items]);
  const [room, setRoom] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const visible = room === "All" ? items : items.filter((i) => i.room === room);

  return (
    <>
      {rooms.length > 2 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {rooms.map((r) => (
            <button
              key={r}
              onClick={() => setRoom(r)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm transition",
                r === room ? "border-coral bg-coral text-ink" : "border-ink-line text-pearl/80 hover:border-pearl hover:text-pearl",
              )}
            >
              {r}
            </button>
          ))}
        </div>
      )}
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {visible.map((item, i) => (
          <motion.button
            key={item.id}
            layout
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            onClick={() => setOpen(i)}
            className="group relative mb-4 block w-full overflow-hidden rounded-2xl break-inside-avoid"
            aria-label={`Enlarge: ${item.caption || "gallery image"}`}
          >
            <Image
              src={item.url}
              alt={item.caption}
              width={800}
              height={i % 3 === 0 ? 1000 : 600}
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className={cn("w-full object-cover transition duration-500 group-hover:scale-[1.03]", i % 3 === 0 ? "aspect-[4/5]" : "aspect-[4/3]")}
            />
            {item.caption && (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 to-transparent p-4 pt-10 text-left text-sm text-pearl opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                {item.caption}
              </span>
            )}
          </motion.button>
        ))}
      </div>
      <Lightbox
        images={visible.map((v) => ({ url: v.url, alt: v.caption || "Gallery image", caption: v.caption }))}
        index={open}
        onIndexChange={setOpen}
      />
    </>
  );
}
