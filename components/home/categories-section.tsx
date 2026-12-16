import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { ServiceCategoryCard } from "@/components/technicians/service-category-card";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories } from "@/lib/data/catalog";

export async function CategoriesSection() {
  const categories = await getCategories();
  if (categories.length === 0) return null;

  return (
    <section className="border-y border-border/60 bg-card/70 py-20 dark:border-white/8 dark:bg-navy/50">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="خزمەتگوزارییەکان"
          title="هەر کێشەیەک بێت، شارەزاکەی لای ئێمەیە"
          description="لە چاککردنی دڵۆپەیەکی بچووکەوە تا دامەزراندنی تۆڕێکی تەواو."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
    <section className="border-y border-border/60 bg-card/70 py-20 dark:border-white/8 dark:bg-navy/50">
      <div className="container mx-auto grid gap-5 px-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-52 rounded-3xl" />
        ))}
      </div>
    </section>
  );
}
