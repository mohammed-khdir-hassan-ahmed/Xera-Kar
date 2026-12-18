"use client";

import { ArrowUpDown, Loader2, MapPin, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CategoryIcon } from "@/components/shared/category-icon";
import { TECHNICIAN_SORT_OPTIONS, type TechnicianSort } from "@/lib/constants";
import type { CategoryRef } from "@/lib/types";
import { cn } from "@/lib/utils";

const ALL = "all";

const CATEGORY_THUMBS: Record<string, string> = {
  electrical: "/categories/electrical.jpg",
  plumbing: "/categories/plumbing.jpg",
  it: "/categories/it.jpg",
  repair: "/categories/repair.jpg",
};

export interface TechnicianFilterValues {
  category?: string;
  city?: string;
  available?: boolean;
  q?: string;
  sort?: TechnicianSort;
}

interface TechnicianFiltersProps {
  values: TechnicianFilterValues;
  categories: CategoryRef[];
  cities: string[];
  resultCount: number;
}

/**
 * Official app-grade filter bar with instant keyword search, 3D-thumbnail category pills,
 * collapsible mobile filter tray, city selector, availability toggle, and sort selector.
 */
export function TechnicianFilters({ values, categories, cities, resultCount }: TechnicianFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [search, setSearch] = useState(values.q ?? "");
  const [prevQ, setPrevQ] = useState(values.q);
  if (values.q !== prevQ) {
    setPrevQ(values.q);
    setSearch(values.q ?? "");
  }

  const update = (patch: Partial<Record<"category" | "city" | "available" | "q" | "sort", string | null>>) => {
    const params = new URLSearchParams();
    const next = {
      category: values.category ?? null,
      city: values.city ?? null,
      available: values.available ? "1" : null,
      q: values.q ?? null,
      sort: values.sort && values.sort !== "recommended" ? values.sort : null,
      ...patch,
    };
    for (const [key, value] of Object.entries(next)) {
      if (value && value !== ALL && !(key === "sort" && value === "recommended")) {
        params.set(key, value);
      }
    }
    const query = params.toString();
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  };

  useEffect(() => {
    const trimmed = search.trim();
    const current = (values.q ?? "").trim();
    if (trimmed === current) return;
    const t = setTimeout(() => {
      update({ q: trimmed || null });
    }, 260);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const activeExtraCount =
    (values.city ? 1 : 0) + (values.available ? 1 : 0) + (values.sort && values.sort !== "recommended" ? 1 : 0);

  const hasFilters = Boolean(values.category || values.q || activeExtraCount > 0);

  return (
    <div className="grid gap-3.5">
      {/* Row 1: App-style Search Bar + Mobile Filter Toggle Button */}
      <div className="flex items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute inset-y-0 start-4 my-auto size-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="گەڕان بە ناوی وەستا، گەڕەک یان کار..."
            aria-label="گەڕان لە تەکنیکارەکان"
            className="h-12 rounded-2xl border-border/80 bg-white ps-11 pe-10 shadow-2xs sm:rounded-full dark:border-white/12 dark:bg-zinc-950"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                update({ q: null });
              }}
              aria-label="پاککردنەوەی گەڕان"
              className="absolute inset-y-0 end-3 my-auto grid size-6 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {/* Mobile filter button (toggles city/sort/available panel) */}
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((v) => !v)}
          aria-expanded={mobileFiltersOpen}
          aria-label="فلتەرەکان"
          className={cn(
            "relative grid size-12 shrink-0 place-items-center rounded-2xl transition-all active:scale-95 lg:hidden",
            mobileFiltersOpen || activeExtraCount > 0
              ? "bg-brand text-white shadow-md shadow-brand/25"
              : "border border-border/80 bg-white text-foreground shadow-2xs dark:border-white/12 dark:bg-zinc-950",
          )}
        >
          <SlidersHorizontal className="size-4.5" />
          {activeExtraCount > 0 && (
            <span className="absolute -top-1 -end-1 grid size-5 place-items-center rounded-full bg-emerald-500 text-[10px] font-bold text-white ring-2 ring-white tabular-nums dark:ring-black">
              {activeExtraCount}
            </span>
          )}
        </button>

        {/* Desktop inline controls */}
        <div className="hidden items-center gap-2 lg:flex">
          <Select value={values.city ?? ALL} onValueChange={(v) => update({ city: v })}>
            <SelectTrigger
              aria-label="شار"
              className="h-12! min-w-36 rounded-full border-border/80 bg-white px-4 shadow-2xs dark:border-white/12 dark:bg-zinc-950"
            >
              <MapPin className="size-4 text-brand dark:text-[#7da0ff]" />
              <SelectValue placeholder="هەموو شارەکان" />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value={ALL}>هەموو شارەکان</SelectItem>
              {cities.map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            aria-pressed={values.available ?? false}
            onClick={() => update({ available: values.available ? null : "1" })}
            className={cn(
              "h-12 rounded-full border-border/80 bg-white px-4 shadow-2xs dark:border-white/12 dark:bg-zinc-950",
              values.available &&
                "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 dark:border-emerald-500/40 dark:bg-emerald-500/20 dark:text-emerald-300",
            )}
          >
            <span className={cn("size-2 rounded-full", values.available ? "bg-emerald-500" : "bg-muted-foreground/40")} />
            بەردەستەکان
          </Button>

          <Select value={values.sort ?? "recommended"} onValueChange={(v) => update({ sort: v })}>
            <SelectTrigger
              aria-label="ڕیزبەندکردن"
              className="h-12! min-w-44 rounded-full border-border/80 bg-white px-4 shadow-2xs dark:border-white/12 dark:bg-zinc-950"
            >
              <ArrowUpDown className="size-4 text-muted-foreground" />
              <SelectValue placeholder="ڕیزبەندکردن" />
            </SelectTrigger>
            <SelectContent position="popper">
              {TECHNICIAN_SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Collapsible Mobile Filter Panel */}
      {mobileFiltersOpen && (
        <div className="grid gap-2.5 rounded-3xl border border-border/80 bg-white p-3.5 shadow-sm lg:hidden dark:border-white/12 dark:bg-zinc-950">
          <div className="grid grid-cols-2 gap-2.5">
            <Select value={values.city ?? ALL} onValueChange={(v) => update({ city: v })}>
              <SelectTrigger aria-label="شار" className="h-10! w-full rounded-xl bg-muted/40 dark:bg-zinc-900">
                <MapPin className="size-3.5 text-brand dark:text-[#7da0ff]" />
                <SelectValue placeholder="هەموو شارەکان" />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value={ALL}>هەموو شارەکان</SelectItem>
                {cities.map((city) => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={values.sort ?? "recommended"} onValueChange={(v) => update({ sort: v })}>
              <SelectTrigger aria-label="ڕیزبەندکردن" className="h-10! w-full rounded-xl bg-muted/40 dark:bg-zinc-900">
                <ArrowUpDown className="size-3.5 text-muted-foreground" />
                <SelectValue placeholder="ڕیزبەندکردن" />
              </SelectTrigger>
              <SelectContent position="popper">
                {TECHNICIAN_SORT_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            type="button"
            variant="outline"
            aria-pressed={values.available ?? false}
            onClick={() => update({ available: values.available ? null : "1" })}
            className={cn(
              "h-10 w-full rounded-xl bg-muted/40 dark:bg-zinc-900",
              values.available &&
                "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/20 dark:text-emerald-300",
            )}
          >
            <span className={cn("size-2 rounded-full", values.available ? "bg-emerald-500" : "bg-muted-foreground/40")} />
            تەنها وەستا بەردەستەکان پیشان بدە
          </Button>
        </div>
      )}

      {/* Row 2: Visual Category Pills with 3D thumbnails */}
      <div className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-0.5" role="tablist" aria-label="پسپۆڕییەکان">
        <button
          type="button"
          role="tab"
          aria-selected={!values.category}
          onClick={() => update({ category: null })}
          className={cn(
            "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-xs font-bold transition-all sm:text-sm",
            !values.category
              ? "border-brand bg-brand text-white shadow-sm shadow-brand/25"
              : "border-border/80 bg-white text-muted-foreground hover:border-brand/40 hover:text-foreground dark:border-white/12 dark:bg-zinc-950",
          )}
        >
          هەموو
        </button>

        {categories.map((c) => {
          const active = values.category === c.slug;
          const thumb = CATEGORY_THUMBS[c.slug];
          return (
            <button
              key={c.slug}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => update({ category: active ? null : c.slug })}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border ps-2 pe-3.5 text-xs font-bold transition-all sm:text-sm",
                active
                  ? "border-brand bg-brand text-white shadow-sm shadow-brand/25"
                  : "border-border/80 bg-white text-foreground/85 hover:border-brand/40 hover:text-foreground dark:border-white/12 dark:bg-zinc-950",
              )}
            >
              {thumb ? (
                <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-white p-0.5 shadow-2xs">
                  <img src={thumb} alt="" className="size-full object-contain" />
                </span>
              ) : (
                <CategoryIcon name={c.iconName} className={cn("size-4", active ? "text-white" : "text-brand dark:text-[#7da0ff]")} />
              )}
              <span>{c.nameKu}</span>
            </button>
          );
        })}
      </div>

      {/* Row 3: Live Results Count + Clear All */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <p className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm" aria-live="polite">
          <span className="font-bold text-foreground tabular-nums">{resultCount}</span> وەستای پشتڕاستکراو بەردەستە
          {pending && <Loader2 className="size-3.5 animate-spin text-brand" aria-label="بارکردن" />}
        </p>
        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 rounded-full text-xs font-bold text-brand hover:bg-brand/10 hover:text-brand dark:text-[#7da0ff]"
            onClick={() => {
              setSearch("");
              startTransition(() => router.replace(pathname, { scroll: false }));
            }}
          >
            <RotateCcw className="size-3" />
            سڕینەوەی فلتەر
          </Button>
        )}
      </div>
    </div>
  );
}
