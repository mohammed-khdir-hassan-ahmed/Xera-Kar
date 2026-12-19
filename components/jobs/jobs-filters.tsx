"use client";

import { ArrowUpDown, MapPin, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CITIES } from "@/lib/constants";

interface JobsFiltersProps {
  city?: string;
  sort: string;
  totalCount: number;
}

export function JobsFilters({ city, sort, totalCount }: JobsFiltersProps) {
  const router = useRouter();

  const updateParams = (nextCity?: string, nextSort?: string) => {
    const params = new URLSearchParams();
    if (nextCity && nextCity !== "ALL") params.set("city", nextCity);
    if (nextSort && nextSort !== "newest") params.set("sort", nextSort);
    const qs = params.toString();
    router.push(qs ? `/jobs?${qs}` : "/jobs");
  };

  const hasFilters = Boolean(city) || sort !== "newest";

  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-border/80 bg-white/90 p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-zinc-950/90">
      <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
        {/* City Filter Dropdown */}
        <Select value={city ?? "ALL"} onValueChange={(v) => updateParams(v, sort)}>
          <SelectTrigger className="h-10 w-full rounded-2xl border-border/80 bg-muted/40 text-xs font-semibold sm:w-48 dark:border-white/10 dark:bg-zinc-900/80">
            <span className="inline-flex items-center gap-1.5 truncate">
              <MapPin className="size-3.5 shrink-0 text-brand" />
              <SelectValue placeholder="هەموو شارەکان" />
            </span>
          </SelectTrigger>
          <SelectContent position="popper" className="max-h-72">
            <SelectItem value="ALL">هەموو شارەکان</SelectItem>
            {CITIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Sort / Urgency Filter Dropdown */}
        <Select value={sort} onValueChange={(v) => updateParams(city, v)}>
          <SelectTrigger className="h-10 w-full rounded-2xl border-border/80 bg-muted/40 text-xs font-semibold sm:w-48 dark:border-white/10 dark:bg-zinc-900/80">
            <span className="inline-flex items-center gap-1.5 truncate">
              <ArrowUpDown className="size-3.5 shrink-0 text-brand" />
              <SelectValue placeholder="نوێترین کارەکان" />
            </span>
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="newest">نوێترین کارەکان</SelectItem>
            <SelectItem value="oldest">کۆنترین کارەکان</SelectItem>
            <SelectItem value="emergency">تەنها فریاگوزاری</SelectItem>
            <SelectItem value="normal">تەنها ئاسایی</SelectItem>
          </SelectContent>
        </Select>

        {hasFilters && (
          <button
            type="button"
            onClick={() => router.push("/jobs")}
            className="col-span-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-2xl border border-border/80 px-3.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground sm:col-span-1 dark:border-white/10"
          >
            <RotateCcw className="size-3.5" />
            پاککردنەوە
          </button>
        )}
      </div>

      <p className="px-1 text-center text-xs font-semibold text-muted-foreground sm:text-end tabular-nums">
        {totalCount} کاری کراوە
      </p>
    </div>
  );
}
