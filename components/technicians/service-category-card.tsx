"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import SpotlightCard from "@/components/react-bits/spotlight-card";
import { CategoryIcon } from "@/components/shared/category-icon";
import { toKuDigits } from "@/lib/format";
import type { CategoryView } from "@/lib/types";

const subscribeNoop = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

/** Service category tile with a React Bits spotlight that adapts to Light & Dark mode. */
export function ServiceCategoryCard({ category }: { category: CategoryView }) {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribeNoop, getClientMounted, getServerMounted);
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <Link
      href={`/technicians?category=${category.slug}`}
      className="group block h-full rounded-3xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <SpotlightCard
        theme={isDark ? "dark" : "light"}
        spotlightColor={isDark ? "#4d7cfe" : "#2952CC"}
        intensity={isDark ? 0.25 : 0.35}
        spotlightSize={240}
        style={
          isDark
            ? ({
                "--spotlight-card-surface": "#112240",
                "--spotlight-card-border": "rgba(255, 255, 255, 0.09)",
              } as React.CSSProperties)
            : undefined
        }
        className="flex h-full flex-col gap-4 p-6! transition-transform duration-300 group-hover:-translate-y-1"
      >
        <span className="grid size-12 place-items-center rounded-2xl bg-brand/10 text-brand ring-1 ring-brand/20 transition-colors group-hover:bg-brand group-hover:text-white dark:bg-brand/20 dark:text-[#7da0ff] dark:ring-brand/30">
          <CategoryIcon name={category.iconName} className="size-6" />
        </span>
        <div className="space-y-1.5">
          <h3 className="text-lg font-bold text-foreground">{category.nameKu}</h3>
          {category.descriptionKu && (
            <p className="text-sm leading-relaxed text-muted-foreground">{category.descriptionKu}</p>
          )}
        </div>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-brand dark:text-[#7da0ff]">
          {category.technicianCount > 0
            ? `${toKuDigits(category.technicianCount)} تەکنیکاری پشتڕاستکراو`
            : "بینینی تەکنیکارەکان"}
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
        </span>
      </SpotlightCard>
    </Link>
  );
}
