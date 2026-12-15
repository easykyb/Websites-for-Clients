import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/data";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Delivery & FAQ" };

export default async function FaqPage() {
  const [faqs, s] = await Promise.all([db.faq.findMany({ orderBy: { sortOrder: "asc" } }), getSettings()]);
  const groups = Array.from(new Set(faqs.map((f) => f.group)));

  return (
    <div className="surface-pearl">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_2fr] lg:px-8 lg:py-20">
        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Help</p>
            <h1 className="text-4xl sm:text-5xl">Delivery & FAQ</h1>
          </div>
          {s.deliveryInfo && (
            <div className="rounded-2xl bg-ink p-6 text-pearl">
              <h2 className="text-xl">Delivery at a glance</h2>
              <p className="mt-3 text-sm whitespace-pre-line text-pearl/80">{s.deliveryInfo}</p>
            </div>
          )}
          <div>
            <p className="text-muted-foreground">Can&apos;t find what you need?</p>
            <Button asChild className="mt-3 h-11 rounded-full px-6 font-semibold hover:bg-coral-hover">
              <Link href="/contact">Ask us a question</Link>
            </Button>
          </div>
        </aside>
        <div className="space-y-10">
          {groups.map((g) => (
            <section key={g}>
              <h2 className="mb-2 text-2xl">{g}</h2>
              <Accordion type="single" collapsible className="rounded-2xl border bg-card px-5">
                {faqs
                  .filter((f) => f.group === g)
                  .map((f) => (
                    <AccordionItem key={f.id} value={f.id}>
                      <AccordionTrigger className="py-5 text-base">{f.question}</AccordionTrigger>
                      <AccordionContent className="text-base whitespace-pre-line text-muted-foreground">{f.answer}</AccordionContent>
                    </AccordionItem>
                  ))}
              </Accordion>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
