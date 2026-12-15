import type { Metadata } from "next";
import { BodyClass } from "@/components/admin/body-class";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="surface-pearl min-h-dvh">
      <BodyClass className="surface-pearl" />
      {children}
    </div>
  );
}
