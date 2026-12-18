import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { TechnicianFilters } from "@/components/technicians/technician-filters";
import { TechnicianGrid, TechnicianGridSkeleton } from "@/components/technicians/technician-grid";
import { CITIES, TECHNICIAN_SORT_OPTIONS, type TechnicianSort } from "@/lib/constants";
import { getCategories } from "@/lib/data/catalog";
import { getTechnicianCities, getTechnicians } from "@/lib/data/technicians";
import { firstParam } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "وەستا و تەکنیکارەکان",
  description: "گەڕان بەدوای وەستا و تەکنیکاری پشتڕاستکراو بەپێی پسپۆڕی، شار، نرخ و هەڵسەنگاندن.",
};

export default function TechniciansPage({ searchParams }: PageProps<"/technicians">) {
  return (
    <div className="container mx-auto grid max-w-6xl gap-5 px-4 py-5 sm:gap-6 sm:py-8">
      <Suspense fallback={<TechnicianGridSkeleton count={6} />}>
        <TechnicianResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function TechnicianResults({ searchParams }: Pick<PageProps<"/technicians">, "searchParams">) {
  const params = await searchParams;
  const [categories, dbCities] = await Promise.all([getCategories(), getTechnicianCities()]);
  const cities = Array.from(new Set([...dbCities, ...CITIES]));

  const categoryParam = firstParam(params.category);
  const cityParam = firstParam(params.city);
  const sortParam = firstParam(params.sort);
  const qParam = firstParam(params.q)?.trim() || undefined;

  const activeCategory = categories.find((c) => c.slug === categoryParam);
  const category = activeCategory?.slug;
  const city = cityParam && cities.includes(cityParam) ? cityParam : undefined;
  const onlyAvailable = firstParam(params.available) === "1";
  const sort: TechnicianSort = TECHNICIAN_SORT_OPTIONS.some((o) => o.value === sortParam)
    ? (sortParam as TechnicianSort)
    : "recommended";

  const technicians = await getTechnicians({ category, city, onlyAvailable, query: qParam, sort });

  return (
    <>
      {/* Clean app-style page title bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="گەڕانەوە بۆ سەرەکی"
            className="grid size-10 shrink-0 place-items-center rounded-full border border-border/80 bg-white text-foreground shadow-2xs transition-colors hover:border-brand/40 hover:text-brand dark:border-white/12 dark:bg-zinc-950"
          >
            <ArrowRight className="size-4.5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {activeCategory ? activeCategory.nameKu : "وەستا و تەکنیکارەکان"}
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              {activeCategory?.descriptionKu ?? "باشترین وەستا پشتڕاستکراوەکان لە سەرانسەری هەرێمی کوردستان"}
            </p>
          </div>
        </div>

        <span className="hidden items-center gap-1.5 rounded-full border border-brand/20 bg-brand/8 px-3.5 py-1.5 text-xs font-bold text-brand sm:inline-flex dark:border-brand/30 dark:bg-brand/20 dark:text-[#7da0ff]">
          <Sparkles className="size-3.5" />
          هەموویان پشتڕاستکراون
        </span>
      </div>

      <TechnicianFilters
        values={{ category, city, available: onlyAvailable, q: qParam, sort }}
        categories={categories}
        cities={cities}
        resultCount={technicians.length}
      />

      <TechnicianGrid technicians={technicians} />
    </>
  );
}
