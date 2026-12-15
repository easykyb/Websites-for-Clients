"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export const NAV_LINKS = [
  { href: "/gallery", label: "Inspiration" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "Delivery & FAQ" },
  { href: "/contact", label: "Contact" },
];

export function DesktopNav({ categories }: { categories: { name: string; slug: string }[] }) {
  const pathname = usePathname();
  const link = (active: boolean) =>
    cn(
      "relative rounded-md px-3 py-2 text-sm text-pearl/80 transition hover:text-pearl",
      active && "text-pearl after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-coral",
    );

  return (
    <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main">
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger className={cn(link(pathname.startsWith("/shop")), "inline-flex items-center gap-1 outline-none")}>
          Shop <ChevronDown className="size-3.5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="surface-pearl w-56">
          <DropdownMenuItem asChild>
            <Link href="/shop">All furniture</Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {categories.map((c) => (
            <DropdownMenuItem key={c.slug} asChild>
              <Link href={`/shop/${c.slug}`}>{c.name}</Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {NAV_LINKS.map((l) => (
        <Link key={l.href} href={l.href} className={link(pathname.startsWith(l.href))}>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
