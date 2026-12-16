import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 px-4 py-24 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-brand-50 text-brand">
        <SearchX className="size-8" />
      </span>
      <h1 className="text-3xl font-bold text-navy">ئەم پەڕەیە نەدۆزرایەوە</h1>
      <p className="max-w-md text-muted-foreground">ڕەنگە بەستەرەکە هەڵە بێت یان پەڕەکە لابرابێت.</p>
      <Button asChild size="xl">
        <Link href="/">گەڕانەوە بۆ سەرەکی</Link>
      </Button>
    </main>
  );
}
