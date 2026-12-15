import Link from "next/link";
import { ArrowRight, FolderTree, Images, Inbox, Plus, Settings, Sofa } from "lucide-react";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/admin/page-header";

export default async function DashboardPage() {
  const [products, hidden, categories, gallery, newEnquiries, recent] = await Promise.all([
    db.product.count(),
    db.product.count({ where: { published: false } }),
    db.category.count(),
    db.galleryImage.count(),
    db.enquiry.count({ where: { status: "NEW" } }),
    db.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  const stats = [
    { label: "Products", value: products, sub: hidden ? `${hidden} hidden` : "All visible", href: "/admin/products", icon: Sofa },
    { label: "Categories", value: categories, sub: "Shop sections", href: "/admin/categories", icon: FolderTree },
    { label: "Gallery photos", value: gallery, sub: "Inspiration page", href: "/admin/gallery", icon: Images },
    { label: "New enquiries", value: newEnquiries, sub: "Waiting for a reply", href: "/admin/enquiries", icon: Inbox },
  ];

  return (
    <>
      <PageHeader
        title="Welcome back"
        description="Update products, photos and page content. Changes go live as soon as you save."
        actions={
          <Button asChild className="font-semibold">
            <Link href="/admin/products/new">
              <Plus /> Add product
            </Link>
          </Button>
        }
      />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, sub, href, icon: Icon }) => (
          <Link key={label} href={href} className="rounded-xl border bg-card p-5 transition hover:border-ink/30 hover:shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-sm">{label}</span>
              <Icon className="size-4" />
            </div>
            <p className="mt-3 text-3xl font-semibold tabular-nums">{value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="rounded-xl border bg-card">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <h2 className="font-sans text-base font-semibold">Latest enquiries</h2>
            <Link href="/admin/enquiries" className="inline-flex items-center gap-1 text-sm hover:underline">
              View all <ArrowRight className="size-3.5" />
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">No enquiries yet.</p>
          ) : (
            <ul className="divide-y">
              {recent.map((e) => (
                <li key={e.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{e.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{e.productName || e.message}</p>
                  </div>
                  {e.status === "NEW" && <Badge className="bg-coral text-ink">New</Badge>}
                  <span className="text-xs whitespace-nowrap text-muted-foreground">
                    {e.createdAt.toLocaleDateString("en-AU", { day: "numeric", month: "short" })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="space-y-2 rounded-xl border bg-card p-5">
          <h2 className="mb-3 font-sans text-base font-semibold">Quick edits</h2>
          {[
            { href: "/admin/settings", label: "Homepage banner & text", icon: Settings },
            { href: "/admin/settings?tab=contact", label: "Phone, WhatsApp & address", icon: Settings },
            { href: "/admin/gallery", label: "Upload inspiration photos", icon: Images },
          ].map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-muted">
              <Icon className="size-4 text-muted-foreground" /> {label}
            </Link>
          ))}
        </section>
      </div>
    </>
  );
}
