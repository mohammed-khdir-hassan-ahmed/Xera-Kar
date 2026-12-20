"use client";

import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { CategoryIcon } from "@/components/shared/category-icon";
import type { CategoryView } from "@/lib/types";
import { cn } from "@/lib/utils";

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

interface CategoriesGridProps {
  categories: CategoryView[];
}

export function CategoriesGrid({ categories }: CategoriesGridProps) {
  const [expanded, setExpanded] = useState(false);

  const hasMoreMobile = categories.length > 6;
  const hasMoreDesktop = categories.length > 8;
  const extraMobileCount = Math.max(0, categories.length - 6);
  const extraDesktopCount = Math.max(0, categories.length - 8);

  return (
    <div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {categories.map((category, idx) => {
          const imgSrc = category.imageUrl || CATEGORY_IMAGES[category.slug];

          // When collapsed:
          // - Mobile & sm (<lg): show 6 items (3 rows on mobile 2-col, 2 rows on tablet 3-col)
          // - Desktop (lg+): show 8 items (2 rows on 4-col)
          const visibilityClass = !expanded
            ? idx >= 8
              ? "hidden"
              : idx >= 6
                ? "hidden lg:flex"
                : "flex"
            : "flex animate-in fade-in zoom-in-95 duration-200";

          return (
            <Link
              key={category.id}
              href={`/technicians?category=${category.slug}`}
              className={cn(
                "group flex-col items-center gap-3 rounded-3xl border border-border/70 bg-muted/35 p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:bg-white hover:shadow-xl hover:shadow-brand/6 active:scale-[0.98] dark:border-white/10 dark:bg-zinc-950 dark:hover:bg-zinc-900",
                visibilityClass,
              )}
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

      {/* Expand / Collapse button (automatically hidden on desktop if <= 8 items, or mobile if <= 6 items) */}
      {(hasMoreMobile || hasMoreDesktop) && (
        <div
          className={cn(
            "mt-5 justify-center sm:mt-6",
            !expanded && !hasMoreDesktop ? "flex lg:hidden" : "flex",
          )}
        >
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="group inline-flex items-center gap-2 rounded-full border border-border/80 bg-white px-5 py-2.5 text-xs font-bold text-foreground shadow-2xs transition-all duration-200 hover:border-brand/45 hover:bg-brand/5 hover:text-brand active:scale-[0.98] sm:px-6 sm:text-sm dark:border-white/12 dark:bg-zinc-950 dark:hover:border-brand/50 dark:hover:bg-zinc-900 dark:hover:text-[#7da0ff]"
          >
            {expanded ? (
              <>
                <span>پیشاندانی کەمتر</span>
                <ChevronUp className="size-4 transition-transform group-hover:-translate-y-0.5" />
              </>
            ) : (
              <>
                <span>بینینی زیاتر</span>
                <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-extrabold text-brand tabular-nums lg:hidden dark:bg-brand/20 dark:text-[#7da0ff]">
                  +{extraMobileCount}
                </span>
                {extraDesktopCount > 0 && (
                  <span className="hidden rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-extrabold text-brand tabular-nums lg:inline-flex dark:bg-brand/20 dark:text-[#7da0ff]">
                    +{extraDesktopCount}
                  </span>
                )}
                <ChevronDown className="size-4 transition-transform group-hover:translate-y-0.5" />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
