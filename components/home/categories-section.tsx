import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CategoryIcon } from "@/components/shared/category-icon";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories } from "@/lib/data/catalog";

const CATEGORY_IMAGES: Record<string, string> = {
  electrical: "/categories/electrical.jpg",
  plumbing: "/categories/plumbing.jpg",
  it: "/categories/it.jpg",
  repair: "/categories/repair.jpg",
  "ac-cooling": "/categories/ac-cooling.jpg",
  carpentry: "/categories/carpentry.jpg",
  painting: "/categories/painting.jpg",
  cleaning: "/categories/cleaning.jpg",
  appliances: "/categories/appliances.jpg",
};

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

        {/* 3D Visual Category Cards — Clean Grid for BOTH Mobile & Desktop */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((category) => {
            const imgSrc = category.imageUrl || CATEGORY_IMAGES[category.slug];
            return (
              <Link
                key={category.id}
                href={`/technicians?category=${category.slug}`}
                className="group flex flex-col items-center gap-3 rounded-3xl border border-border/70 bg-muted/35 p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:bg-white hover:shadow-xl hover:shadow-brand/6 active:scale-[0.98] dark:border-white/10 dark:bg-zinc-950 dark:hover:bg-zinc-900"
              >
                <div className="grid aspect-square w-full max-w-[120px] place-items-center overflow-hidden rounded-2xl bg-white p-2.5 shadow-2xs ring-1 ring-black/5 transition-transform duration-300 group-hover:scale-105">
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={category.nameKu}
                      loading="lazy"
                      className="size-full object-contain"
                    />
                  ) : (
                    <CategoryIcon name={category.iconName} className="size-10 text-brand" />
                  )}
                </div>

                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold text-foreground sm:text-base">{category.nameKu}</h3>
                  <p className="text-[11px] font-medium text-muted-foreground tabular-nums">
                    {category.technicianCount} وەستای بەردەست
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function CategoriesSectionSkeleton() {
  return (
    <section className="py-6 sm:py-10 lg:py-12">
      <div className="container mx-auto grid max-w-5xl grid-cols-2 gap-3 px-4 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-48 rounded-3xl" />
        ))}
      </div>
    </section>
  );
}
