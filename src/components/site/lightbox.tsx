"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type LightboxImage = { url: string; alt: string; caption?: string };

type Props = {
  images: LightboxImage[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
};

const SWIPE = 80;

export function Lightbox({ images, index, onIndexChange }: Props) {
  const [direction, setDirection] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const open = index !== null;
  const current = index ?? 0;
  const image = images[current];

  const go = useCallback(
    (delta: number) => {
      if (index === null || images.length < 2) return;
      setZoomed(false);
      setDirection(delta);
      onIndexChange((index + delta + images.length) % images.length);
    },
    [index, images.length, onIndexChange],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go]);

  useEffect(() => {
    if (!open) setZoomed(false);
  }, [open]);

  function onDragEnd(_: unknown, info: PanInfo) {
    if (zoomed) return;
    if (info.offset.x < -SWIPE) go(1);
    else if (info.offset.x > SWIPE) go(-1);
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onIndexChange(null)}>
      <DialogContent
        showCloseButton={false}
        className="top-0 left-0 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-ink/97 p-0 text-pearl ring-0 sm:max-w-none"
      >
        <DialogTitle className="sr-only">{image?.alt || "Image viewer"}</DialogTitle>
        <DialogDescription className="sr-only">Use the arrow keys or swipe to see more images.</DialogDescription>

        <div className="flex items-center justify-between px-4 py-3 sm:px-6">
          <span className="text-sm text-pearl/70 tabular-nums">
            {current + 1} / {images.length}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-lg"
              className="text-pearl hover:bg-ink-raised hover:text-pearl"
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? "Zoom out" : "Zoom in"}
            >
              {zoomed ? <ZoomOut /> : <ZoomIn />}
            </Button>
            <Button
              variant="ghost"
              size="icon-lg"
              className="text-pearl hover:bg-ink-raised hover:text-pearl"
              onClick={() => onIndexChange(null)}
              aria-label="Close"
            >
              <X />
            </Button>
          </div>
        </div>

        <div className="relative min-h-0 flex-1 overflow-hidden">
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            {image && (
              <motion.div
                key={current}
                custom={direction}
                initial={{ opacity: 0, x: direction * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -60 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="absolute inset-0 flex items-center justify-center px-2 sm:px-16"
              >
                <motion.div
                  drag={zoomed ? true : "x"}
                  dragConstraints={zoomed ? { left: -400, right: 400, top: -300, bottom: 300 } : { left: 0, right: 0 }}
                  dragElastic={zoomed ? 0.1 : 0.4}
                  onDragEnd={onDragEnd}
                  animate={{ scale: zoomed ? 2 : 1, ...(zoomed ? {} : { x: 0, y: 0 }) }}
                  transition={{ type: "spring", stiffness: 260, damping: 30 }}
                  onDoubleClick={() => setZoomed((z) => !z)}
                  className={cn("relative h-full w-full touch-none", zoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in")}
                >
                  <Image
                    src={image.url}
                    alt={image.alt}
                    fill
                    sizes="100vw"
                    className="pointer-events-none object-contain select-none"
                    priority
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {images.length > 1 && (
            <>
              <Button
                variant="ghost"
                size="icon-lg"
                onClick={() => go(-1)}
                aria-label="Previous image"
                className="absolute top-1/2 left-2 hidden -translate-y-1/2 rounded-full bg-ink-raised/80 text-pearl hover:bg-coral hover:text-ink sm:inline-flex"
              >
                <ChevronLeft />
              </Button>
              <Button
                variant="ghost"
                size="icon-lg"
                onClick={() => go(1)}
                aria-label="Next image"
                className="absolute top-1/2 right-2 hidden -translate-y-1/2 rounded-full bg-ink-raised/80 text-pearl hover:bg-coral hover:text-ink sm:inline-flex"
              >
                <ChevronRight />
              </Button>
            </>
          )}
        </div>

        <div className="space-y-3 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
          {image?.caption && <p className="text-center text-sm text-pearl/80">{image.caption}</p>}
          {images.length > 1 && (
            <div className="flex justify-center gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={img.url + i}
                  onClick={() => {
                    setZoomed(false);
                    setDirection(i > current ? 1 : -1);
                    onIndexChange(i);
                  }}
                  aria-label={`Show image ${i + 1}`}
                  className={cn(
                    "relative size-14 shrink-0 overflow-hidden rounded-md ring-2 transition sm:size-16",
                    i === current ? "ring-coral" : "opacity-60 ring-transparent hover:opacity-100",
                  )}
                >
                  <Image src={img.url} alt="" fill sizes="64px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
