import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CategoryIcon } from "@/components/shared/category-icon";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { ServiceCategoryCard } from "@/components/technicians/service-category-card";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories } from "@/lib/data/catalog";

export async function CategoriesSection() {
  const categories = await getCategories();
  if (categories.length === 0) return null;

  return (
    <section className="border-y border-border/60 bg-white py-10 sm:py-16 lg:py-20 dark:border-white/10 dark:bg-black">
      <div className="container mx-auto px-4">
        {/* Mobile header (app-style: title + "See all") */}
        <div className="flex items-center justify-between sm:hidden">
          <h2 className="text-lg font-bold text-foreground">پۆلێنی خزمەتگوزارییەکان</h2>
          <Link
            href="/technicians"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand dark:text-[#7da0ff]"
          >
            هەموو
            <ArrowLeft className="size-3.5" />
          </Link>
        </div>

        {/* Desktop header */}
        <div className="hidden sm:block">
          <SectionHeading
            eyebrow="خزمەتگوزارییەکان"
            title="هەر کێشەیەک بێت، شارەزاکەی لای ئێمەیە"
            description="لە چاککردنی دڵۆپەیەکی بچووکەوە تا دامەزراندنی تۆڕێکی تەواو."
          />
        </div>

        {/* Mobile: clean app-style icon tiles (inspired by native service apps) */}
        <div className="mt-4 grid grid-cols-3 gap-3 sm:hidden">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/technicians?category=${category.slug}`}
              className="group flex flex-col items-center gap-2 rounded-2xl border border-border/70 bg-muted/30 p-3.5 text-center transition-all active:scale-95 dark:border-white/10 dark:bg-zinc-950"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-brand/10 text-brand transition-colors group-hover:bg-brand group-hover:text-white dark:bg-brand/20 dark:text-[#7da0ff]">
                <CategoryIcon name={category.iconName} className="size-6" />
              </span>
              <span className="line-clamp-1 text-xs font-bold text-foreground">{category.nameKu}</span>
              <span className="text-[10px] font-medium text-muted-foreground tabular-nums">
                {category.technicianCount} وەستا
              </span>
            </Link>
          ))}
        </div>

        {/* Tablet / Desktop: rich category cards */}
        <div className="mt-10 hidden gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, index) => (
            <Reveal key={category.id} delay={(index % 3) * 0.06} className="h-full">
              <ServiceCategoryCard category={category} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CategoriesSectionSkeleton() {
  return (
    <section className="border-y border-border/60 bg-white py-10 sm:py-16 lg:py-20 dark:border-white/10 dark:bg-black">
      <div className="container mx-auto grid grid-cols-3 gap-3 px-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl sm:h-52 sm:rounded-3xl" />
        ))}
      </div>
    </section>
  );
}
