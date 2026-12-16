"use client";

import type { LucideIcon } from "lucide-react";
import CountUp from "@/components/react-bits/count-up";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  /** Tailwind classes for the icon chip, e.g. "bg-amber-50 text-amber-600". */
  tone?: string;
  suffix?: string;
  hint?: string;
}

export function StatCard({ label, value, icon: Icon, tone = "bg-navy-50 text-navy", suffix, hint }: StatCardProps) {
  return (
    <Card className="flex-row items-center gap-4 px-5 py-5 transition-shadow hover:shadow-md">
      <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl", tone)}>
        <Icon className="size-6" />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold text-navy">
          <CountUp to={value} duration={1.2} separator="," kurdishDigits />
          {suffix && <span className="ms-1 text-sm font-medium text-muted-foreground">{suffix}</span>}
        </p>
        {hint && <p className="truncate text-xs text-muted-foreground">{hint}</p>}
      </div>
    </Card>
  );
}

export function StatGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>;
}
