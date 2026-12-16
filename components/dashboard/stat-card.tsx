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
    <Card className="flex-row items-center gap-4 rounded-3xl border border-border/80 bg-white px-5 py-5 ring-0 transition-all hover:border-brand/30 hover:shadow-md hover:shadow-black/5 dark:border-white/12 dark:bg-zinc-950">
      <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl", tone)}>
        {Icon ? <Icon className="size-6" /> : (icon as ReactNode)}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-2xl font-bold text-foreground tabular-nums">
          <CountUp to={value} duration={1.1} separator="," />
          {suffix && <span className="ms-1 text-sm font-medium text-muted-foreground">{suffix}</span>}
        </p>
        {hint && <p className="mt-0.5 truncate text-xs text-muted-foreground tabular-nums">{hint}</p>}
      </div>
    </Card>
  );
}

export function StatGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>;
}
