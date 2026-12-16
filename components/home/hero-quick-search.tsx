"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2, MapPin, Search, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CategoryIcon } from "@/components/shared/category-icon";
import { CITIES } from "@/lib/constants";
import type { CategoryRef } from "@/lib/types";

interface HeroQuickSearchProps {
  categories: CategoryRef[];
}

const ALL = "all";

/**
 * Thumbtack / TaskRabbit style instant dispatch search bar:
 * select service category + city -> jump straight to matching verified technicians.
 */
export function HeroQuickSearch({ categories }: HeroQuickSearchProps) {
  const router = useRouter();
  const [category, setCategory] = useState<string>(ALL);
  const [city, setCity] = useState<string>(ALL);
  const [pending, startTransition] = useTransition();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (category !== ALL) params.set("category", category);
    if (city !== ALL) params.set("city", city);
    const query = params.toString();
    startTransition(() => {
      router.push(query ? `/technicians?${query}` : "/technicians");
    });
  };

  return (
    <form
      onSubmit={handleSearch}
      className="flex w-full max-w-xl flex-col gap-2 rounded-3xl border border-border/80 bg-white p-2 shadow-xl shadow-black/5 sm:flex-row sm:items-center sm:rounded-full dark:border-white/15 dark:bg-zinc-950 dark:shadow-black/60"
    >
      <div className="flex flex-1 items-center ps-2">
        <Wrench className="size-4 shrink-0 text-brand dark:text-[#6b8eff]" />
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger
            aria-label="جۆری خزمەتگوزاری"
            className="h-11! w-full border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
          >
            <SelectValue placeholder="چ خزمەتگوزارییەکت دەوێت؟" />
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
      </div>

      <span aria-hidden className="hidden h-6 w-px bg-border sm:block dark:bg-white/12" />

      <div className="flex sm:w-40 items-center ps-2">
        <MapPin className="size-4 shrink-0 text-brand dark:text-[#6b8eff]" />
        <Select value={city} onValueChange={setCity}>
          <SelectTrigger
            aria-label="شار"
            className="h-11! w-full border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
          >
            <SelectValue placeholder="شار" />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value={ALL}>هەموو شارەکان</SelectItem>
            {CITIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button
        type="submit"
        size="xl"
        disabled={pending}
        className="h-11 rounded-2xl px-6 font-semibold shadow-md shadow-brand/25 sm:rounded-full"
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
        گەڕان
      </Button>
    </form>
  );
}
