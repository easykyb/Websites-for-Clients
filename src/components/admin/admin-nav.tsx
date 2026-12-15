"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, FolderTree, HelpCircle, Images, Inbox, LayoutDashboard, LogOut, Menu, Settings, Sofa } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Sofa },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/faqs", label: "FAQs", icon: HelpCircle },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, badge: true },
  { href: "/admin/settings", label: "Site content", icon: Settings },
];

function Links({ newEnquiries, onNavigate }: { newEnquiries: number; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-1 flex-col gap-1" aria-label="Admin">
      {ITEMS.map(({ href, label, icon: Icon, exact, badge }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition",
              active ? "bg-ink-raised text-pearl" : "text-pearl/70 hover:bg-ink-raised/60 hover:text-pearl",
            )}
          >
            <Icon className="size-4" />
            {label}
            {badge && newEnquiries > 0 && (
              <span className="ml-auto rounded-full bg-coral px-2 py-0.5 text-xs font-semibold text-ink">{newEnquiries}</span>
            )}
          </Link>
        );
      })}
      <div className="mt-auto space-y-1 pt-6">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-pearl/70 hover:bg-ink-raised/60 hover:text-pearl">
          <ExternalLink className="size-4" /> View website
        </Link>
        <form action={logout}>
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-pearl/70 hover:bg-ink-raised/60 hover:text-pearl">
            <LogOut className="size-4" /> Sign out
          </button>
        </form>
      </div>
    </nav>
  );
}

export function AdminSidebar({ storeName, newEnquiries }: { storeName: string; newEnquiries: number }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col bg-ink p-4 text-pearl lg:flex">
      <div className="mb-8 px-3 pt-2">
        <p className="font-heading text-lg">{storeName}</p>
        <p className="text-xs text-pearl/50">Content manager</p>
      </div>
      <Links newEnquiries={newEnquiries} />
    </aside>
  );
}

export function AdminMobileBar({ storeName, newEnquiries }: { storeName: string; newEnquiries: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="sticky top-0 z-30 flex h-14 items-center gap-3 bg-ink px-4 text-pearl lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="text-pearl hover:bg-ink-raised hover:text-pearl" aria-label="Open admin menu">
            <Menu />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="flex w-72 flex-col border-ink-line bg-ink p-4 text-pearl">
          <SheetTitle className="px-3 pt-2 font-heading text-lg text-pearl">{storeName}</SheetTitle>
          <SheetDescription className="sr-only">Admin navigation</SheetDescription>
          <Links newEnquiries={newEnquiries} onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
      <p className="font-heading">{storeName}</p>
      {newEnquiries > 0 && (
        <Link href="/admin/enquiries" className="ml-auto rounded-full bg-coral px-2.5 py-0.5 text-xs font-semibold text-ink">
          {newEnquiries} new
        </Link>
      )}
    </div>
  );
}
