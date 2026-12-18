"use client";

import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { PromoBannerView } from "@/lib/data/banners";
import { cn } from "@/lib/utils";

interface PromoCarouselProps {
  banners: PromoBannerView[];
}

export function PromoCarousel({ banners }: PromoCarouselProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = banners.length;
  const safeIndex = count > 0 ? index % count : 0;
  const active = banners[safeIndex];

  const next = useCallback(() => {
    if (count <= 1) return;
    setIndex((i) => (i + 1) % count);
  }, [count]);

  const prev = useCallback(() => {
    if (count <= 1) return;
    setIndex((i) => (i - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (count <= 1 || paused) return;
    const id = setInterval(next, 4000);
    return () => clearInterval(id);
  }, [count, paused, next]);

  if (!active) return null;

  const isExternal = Boolean(active.linkUrl && !active.linkUrl.startsWith("/"));

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
        setPaused(true);
      }}
      onTouchEnd={(e) => {
        const start = touchStartX.current;
        const end = e.changedTouches[0]?.clientX;
        if (start != null && end != null) {
          const delta = end - start;
          if (Math.abs(delta) > 40) {
            // RTL swipe feel: swiping right advances to next, left goes prev
            if (delta > 0) next();
            else prev();
          }
        }
        touchStartX.current = null;
        setPaused(false);
      }}
      className="group relative mx-auto w-full max-w-6xl overflow-hidden rounded-3xl border border-border/70 bg-navy shadow-lg shadow-brand/10 dark:border-white/12 dark:bg-zinc-950"
    >
      <div className="relative aspect-[16/9] w-full sm:aspect-[16/6.8] lg:h-[360px] lg:aspect-auto">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            initial={{ opacity: 0.35, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.35 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="absolute inset-0"
          >
            {/* Background Ad / Promo Photo */}
            <img
              src={active.imageUrl}
              alt={active.titleKu}
              className="absolute inset-0 size-full object-cover"
            />

            {/* Smooth RTL dark-brand gradient scrim so Kurdish copy is crisp on any photo */}
            <div className="absolute inset-0 bg-gradient-to-l from-navy/92 via-navy/68 to-navy/20 sm:via-navy/55 sm:to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent sm:hidden" />

            {/* Content Overlay */}
            <div className="relative z-10 flex h-full flex-col justify-center gap-2 p-5 text-white sm:max-w-[68%] sm:gap-3.5 sm:p-9 lg:max-w-[58%] lg:p-12">
              {active.badgeKu && (
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-[10px] font-bold text-white shadow-sm sm:text-xs">
                  <Sparkles className="size-3" />
                  {active.badgeKu}
                </span>
              )}

              <h2 className="line-clamp-2 text-lg leading-snug font-bold tracking-tight text-white drop-shadow-xs sm:text-3xl lg:text-[2.15rem]">
                {active.titleKu}
              </h2>

              {active.subtitleKu && (
                <p className="line-clamp-2 max-w-lg text-xs leading-relaxed text-white/85 sm:text-sm lg:text-base">
                  {active.subtitleKu}
                </p>
              )}

              {active.ctaLabelKu && active.linkUrl && (
                <div className="pt-1 sm:pt-2">
                  {isExternal ? (
                    <Button
                      asChild
                      size="lg"
                      className="h-9 rounded-full bg-white px-4 text-xs font-bold text-navy shadow-md hover:bg-white/90 sm:h-11 sm:px-6 sm:text-sm"
                    >
                      <a
                        href={active.linkUrl}
                        target={active.linkUrl.startsWith("http") ? "_blank" : undefined}
                        rel={active.linkUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                      >
                        {active.ctaLabelKu}
                        <ArrowLeft className="size-3.5 sm:size-4" />
                      </a>
                    </Button>
                  ) : (
                    <Button
                      asChild
                      size="lg"
                      className="h-9 rounded-full bg-white px-4 text-xs font-bold text-navy shadow-md hover:bg-white/90 sm:h-11 sm:px-6 sm:text-sm"
                    >
                      <Link href={active.linkUrl}>
                        {active.ctaLabelKu}
                        <ArrowLeft className="size-3.5 sm:size-4" />
                      </Link>
                    </Button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Prev / Next arrows on desktop */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="سلایدی پێشوو"
              className="absolute start-3 top-1/2 z-20 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/35 text-white opacity-0 backdrop-blur-md transition-all hover:bg-black/55 group-hover:opacity-100 sm:grid"
            >
              <ChevronRight className="size-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="سلایدی دواتر"
              className="absolute end-3 top-1/2 z-20 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/35 text-white opacity-0 backdrop-blur-md transition-all hover:bg-black/55 group-hover:opacity-100 sm:grid"
            >
              <ChevronLeft className="size-5" />
            </button>
          </>
        )}

        {/* Expanding Pill Pagination Dots */}
        {count > 1 && (
          <div className="absolute inset-x-0 bottom-3 z-20 flex items-center justify-center gap-1.5 sm:bottom-4">
            {banners.map((b, i) => {
              const current = i === safeIndex;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`سلایدی ${i + 1}`}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300",
                    current ? "w-7 bg-white shadow-xs" : "w-2 bg-white/45 hover:bg-white/75",
                  )}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
