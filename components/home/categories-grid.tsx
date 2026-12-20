"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

interface CategoriesGridProps {
  categories: CategoryView[];
}

function CategoryCard({ category }: { category: CategoryView }) {
  const imgSrc = category.imageUrl || CATEGORY_IMAGES[category.slug];
  return (
    <Link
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
}

/**
 * Swipeable paged carousel for categories:
 * - Mobile / Tablet (<lg): 6 items per slide (2x3 on mobile, 3x2 on sm/md) with horizontal swipe & dot indicators.
 * - Desktop (lg+): 8 items per slide (4x2) with prev/next arrows & dot indicators.
 */
export function CategoriesGrid({ categories }: CategoriesGridProps) {
  const mobilePages = useMemo(() => chunk(categories, 6), [categories]);
  const desktopPages = useMemo(() => chunk(categories, 8), [categories]);

  // Mobile swipe state
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const [mobilePage, setMobilePage] = useState(0);

  // Desktop page state
  const [desktopPage, setDesktopPage] = useState(0);

  const handleMobileScroll = useCallback(() => {
    const el = mobileTrackRef.current;
    if (!el || el.clientWidth === 0) return;
    // In RTL scrollLeft can be negative in Chromium/Firefox; Math.abs handles both cleanly
    const idx = Math.round(Math.abs(el.scrollLeft) / el.clientWidth);
    const clamped = Math.max(0, Math.min(mobilePages.length - 1, idx));
    setMobilePage(clamped);
  }, [mobilePages.length]);

  const scrollMobileTo = (index: number) => {
    const el = mobileTrackRef.current;
    if (!el) return;
    const isRtl = getComputedStyle(el).direction === "rtl";
    el.scrollTo({
      left: (isRtl ? -1 : 1) * index * el.clientWidth,
      behavior: "smooth",
    });
    setMobilePage(index);
  };

  useEffect(() => {
    if (desktopPage >= desktopPages.length) setDesktopPage(0);
  }, [desktopPage, desktopPages.length]);

  return (
    <div className="mt-4 sm:mt-6">
      {/* ==================== MOBILE / TABLET (<lg): Swipeable 6-per-slide ==================== */}
      <div className="lg:hidden">
        <div
          ref={mobileTrackRef}
          onScroll={handleMobileScroll}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto scroll-smooth"
        >
          {mobilePages.map((pageItems, pIdx) => (
            <div key={pIdx} className="w-full shrink-0 snap-center px-0.5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                {pageItems.map((category) => (
                  <CategoryCard key={category.id} category={category} />
                ))}
              </div>
            </div>
          ))}
        </div>

        {mobilePages.length > 1 && (
          <div className="mt-4 flex items-center justify-center gap-1.5" role="tablist" aria-label="سلایدەکانی خزمەتگوزاری">
            {mobilePages.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`پەڕەی ${i + 1}`}
                aria-selected={mobilePage === i}
                onClick={() => scrollMobileTo(i)}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  mobilePage === i ? "w-6 bg-brand" : "w-2 bg-border hover:bg-muted-foreground/40 dark:bg-zinc-700",
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* ==================== DESKTOP (lg+): 8-per-slide with Arrows & Dots ==================== */}
      <div className="hidden lg:block">
        <div className="grid grid-cols-4 gap-4">
          {(desktopPages[desktopPage] ?? []).map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>

        {desktopPages.length > 1 && (
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={desktopPage === 0}
              onClick={() => setDesktopPage((p) => Math.max(0, p - 1))}
              aria-label="پێشوو"
              className="grid size-9 place-items-center rounded-full border border-border/80 bg-white text-foreground shadow-2xs transition-all hover:border-brand/50 hover:text-brand disabled:opacity-40 dark:border-white/12 dark:bg-zinc-950"
            >
              <ChevronRight className="size-4" />
            </button>

            <div className="flex items-center gap-1.5">
              {desktopPages.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`پەڕەی ${i + 1}`}
                  onClick={() => setDesktopPage(i)}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300",
                    desktopPage === i ? "w-6 bg-brand" : "w-2 bg-border hover:bg-muted-foreground/40 dark:bg-zinc-700",
                  )}
                />
              ))}
            </div>

            <button
              type="button"
              disabled={desktopPage === desktopPages.length - 1}
              onClick={() => setDesktopPage((p) => Math.min(desktopPages.length - 1, p + 1))}
              aria-label="دواتر"
              className="grid size-9 place-items-center rounded-full border border-border/80 bg-white text-foreground shadow-2xs transition-all hover:border-brand/50 hover:text-brand disabled:opacity-40 dark:border-white/12 dark:bg-zinc-950"
            >
              <ChevronLeft className="size-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
