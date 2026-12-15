import Link from "next/link";
import { Phone } from "lucide-react";
import { getCategories, getSettings } from "@/lib/data";
import { telLink } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { MobileNav } from "./mobile-nav";
import { DesktopNav } from "./desktop-nav";

export async function Header() {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  const cats = categories.map((c) => ({ name: c.name, slug: c.slug }));

  return (
    <>
      {settings.announcement && (
        <div className="bg-ink-raised px-4 py-2 text-center text-xs text-pearl/85 sm:text-sm">
          <span className="mr-2 inline-block size-1.5 rounded-full bg-coral align-middle" />
          {settings.announcement}
        </div>
      )}
      <header className="sticky top-0 z-40 border-b border-ink-line/70 bg-ink/90 backdrop-blur supports-[backdrop-filter]:bg-ink/75">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:h-20 lg:px-8">
          <MobileNav storeName={settings.storeName} categories={cats} phone={settings.phone} />
          <Link href="/" className="font-heading text-xl tracking-tight text-pearl sm:text-2xl">
            {settings.storeName}
          </Link>
          <DesktopNav categories={cats} />
          <div className="ml-auto flex items-center gap-2">
            {settings.phone && (
              <a
                href={telLink(settings.phone)}
                className="hidden items-center gap-2 text-sm text-pearl/80 hover:text-pearl xl:inline-flex"
              >
                <Phone className="size-4" /> {settings.phone}
              </a>
            )}
            <Button asChild className="h-10 rounded-full px-5 font-semibold hover:bg-coral-hover">
              <Link href="/contact">Enquire</Link>
            </Button>
          </div>
        </div>
      </header>
    </>
  );
}
