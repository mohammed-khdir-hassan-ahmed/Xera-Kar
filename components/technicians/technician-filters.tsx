"use client";

import { Loader2, RotateCcw } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CategoryIcon } from "@/components/shared/category-icon";
import type { CategoryRef } from "@/lib/types";
import { cn } from "@/lib/utils";

const ALL = "all";

export interface TechnicianFilterValues {
  category?: string;
  city?: string;
  available?: boolean;
}

interface TechnicianFiltersProps {
  values: TechnicianFilterValues;
  categories: CategoryRef[];
  cities: string[];
}

/**
 * Filter bar that writes its state to the URL (?category=&city=&available=1).
 * The page reads these search params and runs the database query, so the
 * same URL can be shared or bookmarked.
 */
export function TechnicianFilters({ values, categories, cities }: TechnicianFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const update = (patch: Partial<Record<"category" | "city" | "available", string | null>>) => {
    const params = new URLSearchParams();
    const next = {
      category: values.category ?? null,
      city: values.city ?? null,
      available: values.available ? "1" : null,
      ...patch,
    };
    for (const [key, value] of Object.entries(next)) {
      if (value && value !== ALL) params.set(key, value);
    }
    const query = params.toString();
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  };

  const hasFilters = Boolean(values.category || values.city || values.available);

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-card p-3 shadow-sm ring-1 ring-foreground/5 md:flex-row md:items-center">
      <Select value={values.category ?? ALL} onValueChange={(v) => update({ category: v })}>
        <SelectTrigger className="h-10! w-full bg-background md:w-56" aria-label="پسپۆڕی">
          <SelectValue placeholder="هەموو پسپۆڕییەکان" />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value={ALL}>هەموو پسپۆڕییەکان</SelectItem>
          {categories.map((c) => (
            <SelectItem key={c.slug} value={c.slug}>
              <CategoryIcon name={c.iconName} className="text-brand" />
              {c.nameKu}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={values.city ?? ALL} onValueChange={(v) => update({ city: v })}>
        <SelectTrigger className="h-10! w-full bg-background md:w-44" aria-label="شار">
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
        size="lg"
        aria-pressed={values.available ?? false}
        onClick={() => update({ available: values.available ? null : "1" })}
        className={cn(
          "h-10",
          values.available && "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800",
        )}
      >
        <span className={cn("size-2 rounded-full", values.available ? "bg-emerald-500" : "bg-muted-foreground/40")} />
        تەنها بەردەستەکان
      </Button>

      <div className="flex items-center gap-2 md:ms-auto">
        {pending && <Loader2 className="size-4 animate-spin text-muted-foreground" aria-label="بارکردن" />}
        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="h-10"
            onClick={() => startTransition(() => router.replace(pathname, { scroll: false }))}
          >
            <RotateCcw />
            سڕینەوەی فلتەر
          </Button>
        )}
      </div>
    </div>
  );
}
