import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { TechnicianFilters } from "@/components/technicians/technician-filters";
import { TechnicianGrid, TechnicianGridSkeleton } from "@/components/technicians/technician-grid";
import { getCategories } from "@/lib/data/catalog";
import { getTechnicianCities, getTechnicians } from "@/lib/data/technicians";
import { toKuDigits } from "@/lib/format";
import { firstParam } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "تەکنیکارەکان",
  description: "گەڕان بەدوای تەکنیکاری پشتڕاستکراو بەپێی پسپۆڕی، شار و بەردەستبوون.",
};

export default function TechniciansPage({ searchParams }: PageProps<"/technicians">) {
  return (
    <>
      <PageHeader
        title="تەکنیکارەکان"
        description="تەکنیکاری گونجاو بەپێی پسپۆڕی و شار هەڵبژێرە و ڕاستەوخۆ داواکاری بنێرە."
      />
      <div className="container mx-auto grid gap-6 px-4 py-10">
        {/* searchParams is request-time data, so everything reading it streams inside Suspense. */}
        <Suspense fallback={<TechnicianGridSkeleton />}>
          <TechnicianResults searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function TechnicianResults({ searchParams }: Pick<PageProps<"/technicians">, "searchParams">) {
  const params = await searchParams;
  const [categories, cities] = await Promise.all([getCategories(), getTechnicianCities()]);

  // Ignore unknown values instead of erroring.
  const categoryParam = firstParam(params.category);
  const cityParam = firstParam(params.city);
  const category = categories.some((c) => c.slug === categoryParam) ? categoryParam : undefined;
  const city = cityParam && cities.includes(cityParam) ? cityParam : undefined;
  const onlyAvailable = firstParam(params.available) === "1";

  const technicians = await getTechnicians({ category, city, onlyAvailable });

  return (
    <>
      <TechnicianFilters values={{ category, city, available: onlyAvailable }} categories={categories} cities={cities} />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {toKuDigits(technicians.length)} تەکنیکار دۆزرایەوە
      </p>
      <TechnicianGrid technicians={technicians} />
    </>
  );
}
