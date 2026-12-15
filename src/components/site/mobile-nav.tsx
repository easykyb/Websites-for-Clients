"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Phone } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { telLink } from "@/lib/format";
import { NAV_LINKS } from "./desktop-nav";

export function MobileNav({
  storeName,
  categories,
  phone,
}: {
  storeName: string;
  categories: { name: string; slug: string }[];
  phone: string;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-lg" className="-ml-2 text-pearl hover:bg-ink-raised hover:text-pearl lg:hidden" aria-label="Open menu">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[85vw] max-w-sm border-ink-line bg-ink p-0 text-pearl">
        <SheetTitle className="px-6 pt-6 font-heading text-2xl">{storeName}</SheetTitle>
        <SheetDescription className="sr-only">Site navigation</SheetDescription>
        <nav className="flex flex-col gap-1 overflow-y-auto px-4 pb-8" aria-label="Mobile">
          <p className="px-2 pt-4 pb-2 text-xs font-semibold tracking-[0.2em] text-pearl/50 uppercase">Shop</p>
          <Link href="/shop" onClick={close} className="rounded-lg px-2 py-2.5 text-lg hover:bg-ink-raised">
            All furniture
          </Link>
          {categories.map((c) => (
            <Link key={c.slug} href={`/shop/${c.slug}`} onClick={close} className="rounded-lg px-2 py-2.5 text-lg hover:bg-ink-raised">
              {c.name}
            </Link>
          ))}
          <Separator className="my-4 bg-ink-line" />
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={close} className="rounded-lg px-2 py-2.5 text-lg hover:bg-ink-raised">
              {l.label}
            </Link>
          ))}
          {phone && (
            <a href={telLink(phone)} className="mt-6 inline-flex items-center gap-2 px-2 text-pearl/80">
              <Phone className="size-4" /> {phone}
            </a>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
