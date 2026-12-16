"use client";

import type { LucideIcon } from "lucide-react";
import { isValidElement, type ReactNode } from "react";
import CountUp from "@/components/react-bits/count-up";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: number;
  icon: LucideIcon | ReactNode;
  /** Tailwind classes for the icon chip. */
  tone?: string;
  suffix?: string;
  hint?: string;
}

export function StatCard({
  label,
  value,
  icon,
  tone = "bg-brand/10 text-brand dark:bg-brand/20 dark:text-[#7da0ff]",
  suffix,
  hint,
}: StatCardProps) {
  const Icon = !isValidElement(icon) && (typeof icon === "function" || (typeof icon === "object" && icon !== null))
    ? (icon as LucideIcon)
    : null;

  return (
    <Card className="flex-col items-start gap-2.5 rounded-2xl border border-border/80 bg-white px-4 py-4 ring-0 transition-all hover:border-brand/30 hover:shadow-md hover:shadow-black/5 sm:flex-row sm:items-center sm:gap-4 sm:rounded-3xl sm:px-5 sm:py-5 dark:border-white/12 dark:bg-zinc-950">
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl sm:size-12 sm:rounded-2xl", tone)}>
        {Icon ? <Icon className="size-5 sm:size-6" /> : (icon as ReactNode)}
      </span>
      <div className="min-w-0 w-full">
        <p className="truncate text-[11px] font-medium text-muted-foreground sm:text-xs">{label}</p>
        <p className="mt-0.5 truncate text-xl font-bold text-foreground tabular-nums sm:text-2xl">
          <CountUp to={value} duration={1.1} separator="," />
          {suffix && <span className="ms-1 text-xs font-medium text-muted-foreground sm:text-sm">{suffix}</span>}
        </p>
        {hint && <p className="mt-0.5 truncate text-[11px] text-muted-foreground tabular-nums sm:text-xs">{hint}</p>}
      </div>
    </Card>
  );
}

export function StatGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">{children}</div>;
}
