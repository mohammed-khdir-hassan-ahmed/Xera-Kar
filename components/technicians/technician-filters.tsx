"use client";

import { ArrowUpDown, Loader2, MapPin, RotateCcw, Search, X } from "lucide-react";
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
 * Modern marketplace filter bar with instant keyword search, horizontal category
 * pills, city selector, availability pill, and sort order — synced to URL query params.
 */
export function TechnicianFilters({ values, categories, cities, resultCount }: TechnicianFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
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

  // Debounced live search
  useEffect(() => {
    const trimmed = search.trim();
    const current = (values.q ?? "").trim();
    if (trimmed === current) return;
    const t = setTimeout(() => {
      update({ q: trimmed || null });
    }, 280);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const hasFilters = Boolean(
    values.category || values.city || values.available || values.q || (values.sort && values.sort !== "recommended"),
  );

  return (
    <div className="grid gap-4">
      {/* Category pill strip */}
      <div className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="پسپۆڕییەکان">
        <button
          type="button"
          role="tab"
          aria-selected={!values.category}
          onClick={() => update({ category: null })}
          className={cn(
            "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-all",
            !values.category
              ? "border-brand bg-brand text-white shadow-sm shadow-brand/25"
              : "border-border/80 bg-white text-muted-foreground hover:border-brand/40 hover:text-foreground dark:border-white/12 dark:bg-zinc-950",
          )}
        >
          هەموو پسپۆڕییەکان
        </button>
        {categories.map((c) => {
          const active = values.category === c.slug;
          return (
            <button
              key={c.slug}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => update({ category: active ? null : c.slug })}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-all",
                active
                  ? "border-brand bg-brand text-white shadow-sm shadow-brand/25"
                  : "border-border/80 bg-white text-muted-foreground hover:border-brand/40 hover:text-foreground dark:border-white/12 dark:bg-zinc-950",
              )}
            >
              <CategoryIcon name={c.iconName} className={cn("size-4", active ? "text-white" : "text-brand dark:text-[#6b8eff]")} />
              {c.nameKu}
            </button>
          );
        })}
      </div>

      {/* Main search + city + availability + sort bar */}
      <div className="flex flex-col gap-3 rounded-3xl border border-border/80 bg-white p-3 shadow-xs lg:flex-row lg:items-center dark:border-white/12 dark:bg-zinc-950">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="گەڕان بە ناوی تەکنیکار، گەڕەک یان جۆری خزمەتگوزاری..."
            aria-label="گەڕان لە تەکنیکارەکان"
            className="h-11 rounded-2xl border-border/70 bg-muted/40 ps-10 pe-9 dark:border-white/10 dark:bg-zinc-900"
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

        <div className="flex flex-wrap items-center gap-2.5">
          <Select value={values.city ?? ALL} onValueChange={(v) => update({ city: v })}>
            <SelectTrigger
              aria-label="شار"
              className="h-11! min-w-36 flex-1 rounded-2xl border-border/70 bg-muted/40 sm:flex-none dark:border-white/10 dark:bg-zinc-900"
            >
              <MapPin className="size-4 text-brand dark:text-[#6b8eff]" />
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
              "h-11 rounded-2xl border-border/70 bg-muted/40 px-4 dark:border-white/10 dark:bg-zinc-900",
              values.available &&
                "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 hover:text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300",
            )}
          >
            <span className={cn("size-2 rounded-full", values.available ? "bg-emerald-500" : "bg-muted-foreground/40")} />
            بەردەستەکان
          </Button>

          <Select value={values.sort ?? "recommended"} onValueChange={(v) => update({ sort: v })}>
            <SelectTrigger
              aria-label="ڕیزبەندکردن"
              className="h-11! min-w-44 flex-1 rounded-2xl border-border/70 bg-muted/40 sm:flex-none dark:border-white/10 dark:bg-zinc-900"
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

      {/* Results summary + clear */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
          <span className="font-bold text-foreground tabular-nums">{resultCount}</span> تەکنیکاری پشتڕاستکراو دۆزرایەوە
          {pending && <Loader2 className="size-4 animate-spin text-brand" aria-label="بارکردن" />}
        </p>
        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 rounded-full text-xs font-semibold text-brand hover:text-brand"
            onClick={() => {
              setSearch("");
              startTransition(() => router.replace(pathname, { scroll: false }));
            }}
          >
            <RotateCcw className="size-3.5" />
            سڕینەوەی هەموو فلتەرەکان
          </Button>
        )}
      </div>
    </div>
  );
}
