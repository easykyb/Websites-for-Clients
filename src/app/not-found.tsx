import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <p className="font-heading text-7xl text-coral">404</p>
        <h1 className="mt-4 text-3xl">We couldn&apos;t find that page</h1>
        <p className="mt-2 text-pearl/70">It may have moved, or the piece is no longer available.</p>
        <Button asChild className="mt-8 h-11 rounded-full px-6 font-semibold">
          <Link href="/shop">Browse the collection</Link>
        </Button>
      </div>
    </div>
  );
}
