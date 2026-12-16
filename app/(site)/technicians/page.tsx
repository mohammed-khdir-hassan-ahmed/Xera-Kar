import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { TechnicianFilters } from "@/components/technicians/technician-filters";
import { TechnicianGrid, TechnicianGridSkeleton } from "@/components/technicians/technician-grid";
import { CITIES, TECHNICIAN_SORT_OPTIONS, type TechnicianSort } from "@/lib/constants";
import { getCategories } from "@/lib/data/catalog";
import { getTechnicianCities, getTechnicians } from "@/lib/data/technicians";
import { firstParam } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "تەکنیکارەکان",
  description: "گەڕان بەدوای تەکنیکاری پشتڕاستکراو بەپێی پسپۆڕی، شار، نرخ و هەڵسەنگاندن.",
};

export default function TechniciansPage({ searchParams }: PageProps<"/technicians">) {
  return (
    <>
      <PageHeader
        title="تەکنیکارە پشتڕاستکراوەکان"
        description="بەپێی پسپۆڕی، شار، نرخ یان هەڵسەنگاندن بگەڕێ و ڕاستەوخۆ داواکاری بنێرە."
      />
      <div className="container mx-auto grid gap-6 px-4 py-10">
        <Suspense fallback={<TechnicianGridSkeleton />}>
          <TechnicianResults searchParams={searchParams} />
        </Suspense>
      </div>
    </>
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

  const category = categories.some((c) => c.slug === categoryParam) ? categoryParam : undefined;
  const city = cityParam && cities.includes(cityParam) ? cityParam : undefined;
  const onlyAvailable = firstParam(params.available) === "1";
  const sort: TechnicianSort = TECHNICIAN_SORT_OPTIONS.some((o) => o.value === sortParam)
    ? (sortParam as TechnicianSort)
    : "recommended";

  const technicians = await getTechnicians({ category, city, onlyAvailable, query: qParam, sort });

  return (
    <>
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
