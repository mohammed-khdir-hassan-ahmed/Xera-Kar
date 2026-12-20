import Link from "next/link";
import { ArrowLeft, Clock, Headphones, MapPin, ShieldCheck } from "lucide-react";
import { CategoriesGrid } from "@/components/home/categories-grid";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories } from "@/lib/data/catalog";

const TRUST_STRIP = [
  { icon: ShieldCheck, label: "وەستای پشتڕاستکراو" },
  { icon: Clock, label: "گەیشتنی 15 خولەک" },
  { icon: MapPin, label: "هەموو شارەکانی کوردستان" },
  { icon: Headphones, label: "پشتگیری 24/7" },
];

export async function CategoriesSection() {
  const categories = await getCategories();
  if (categories.length === 0) return null;

  return (
    <section className="py-6 sm:py-10 lg:py-12">
      <div className="container mx-auto max-w-6xl px-4">
        {/* Clean App-style Header: Popular Services + View All */}
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-2xl">خزمەتگوزارییە باوەکان</h2>
          <Link
            href="/technicians"
            className="inline-flex items-center gap-1 text-xs font-bold text-brand transition-opacity hover:opacity-80 sm:text-sm dark:text-[#7da0ff]"
          >
            هەموو ببینە
            <ArrowLeft className="size-3.5 sm:size-4" />
          </Link>
        </div>

        <CategoriesGrid categories={categories} />

        {/* Compact 4-Icon Trust Strip — placed directly under Popular Services */}
        <div className="mt-6 grid grid-cols-4 gap-2 rounded-3xl border border-border/70 bg-white p-3 shadow-2xs sm:mt-8 sm:gap-4 sm:p-4 dark:border-white/10 dark:bg-zinc-950">
          {TRUST_STRIP.map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-1.5 text-center sm:flex-row sm:justify-center sm:gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand sm:size-10 sm:rounded-2xl dark:bg-brand/20 dark:text-[#7da0ff]">
                <Icon className="size-4 sm:size-5" />
              </span>
              <span className="text-[10px] leading-tight font-semibold text-foreground sm:text-xs">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CategoriesSectionSkeleton() {
  return (
    <section className="py-6 sm:py-10 lg:py-12">
      <div className="container mx-auto grid max-w-6xl grid-cols-2 gap-3 px-4 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-48 rounded-3xl" />
        ))}
      </div>
    </section>
  );
}
