"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

export function ShopToolbar({
  categories,
  activeCategory,
  materials,
  count,
}: {
  categories: { name: string; slug: string }[];
  activeCategory?: string;
  materials: string[];
  count: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const sort = params.get("sort") ?? "featured";
  const material = params.get("material") ?? "";

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value && !(key === "sort" && value === "featured")) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const query = params.toString() ? `?${params.toString()}` : "";
  const chip = (active: boolean) =>
    cn(
      "shrink-0 rounded-full border px-4 py-1.5 text-sm transition",
      active ? "border-coral bg-coral font-medium text-ink" : "border-ink-line text-pearl/80 hover:border-pearl hover:text-pearl",
    );

  return (
    <div className="space-y-4">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <Link href={`/shop${query}`} className={chip(!activeCategory)}>
          All
        </Link>
        {categories.map((c) => (
          <Link key={c.slug} href={`/shop/${c.slug}${query}`} className={chip(activeCategory === c.slug)}>
            {c.name}
          </Link>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-ink-line py-3">
        <p className="text-sm text-pearl/70">
          {count} {count === 1 ? "piece" : "pieces"}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {materials.length > 1 && (
            <Select value={material || "all"} onValueChange={(v) => setParam("material", v === "all" ? "" : v)}>
              <SelectTrigger className="h-9 min-w-40 border-ink-line bg-ink-raised" aria-label="Filter by material">
                <SelectValue placeholder="Material" />
              </SelectTrigger>
              <SelectContent className="surface-pearl">
                <SelectItem value="all">All materials</SelectItem>
                {materials.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Select value={sort} onValueChange={(v) => setParam("sort", v)}>
            <SelectTrigger className="h-9 min-w-44 border-ink-line bg-ink-raised" aria-label="Sort products">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="surface-pearl">
              {SORTS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
