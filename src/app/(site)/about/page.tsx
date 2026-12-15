import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getSettings } from "@/lib/data";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "About us" };

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-20">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-pearl/60 uppercase">About {s.storeName}</p>
          <h1 className="text-4xl sm:text-5xl">{s.aboutTitle || `About ${s.storeName}`}</h1>
          <div className="mt-6 space-y-4 text-lg whitespace-pre-line text-pearl/80">{s.aboutBody}</div>
          <Button asChild className="mt-8 h-12 rounded-full px-7 text-base font-semibold hover:bg-coral-hover">
            <Link href="/contact">
              Visit the showroom <ArrowRight />
            </Link>
          </Button>
        </div>
        {s.aboutImage && (
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
            <Image src={s.aboutImage} alt={`Inside ${s.storeName}`} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        )}
      </section>
    </>
  );
}
