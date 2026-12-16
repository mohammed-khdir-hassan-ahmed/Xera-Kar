"use client";

import { Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { setAvailabilityAction } from "@/lib/actions/technician";
import { AVAILABILITY_META } from "@/lib/constants";
import { cn } from "@/lib/utils";

/** Segmented pill control the technician uses to switch between "available" and "busy". */
export function AvailabilityToggle({ initial, disabled }: { initial: boolean; disabled?: boolean }) {
  const [value, setValue] = useState(initial);
  const [pending, startTransition] = useTransition();

  const change = (next: boolean) => {
    if (next === value || pending || disabled) return;
    startTransition(async () => {
      const result = await setAvailabilityAction(next);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setValue(next);
      toast.success(result.message);
    });
  };

  return (
    <div
      role="radiogroup"
      aria-label="دۆخی بەردەستبوون"
      aria-disabled={disabled}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border/80 bg-muted/60 p-1 dark:border-white/12 dark:bg-zinc-900",
        disabled && "opacity-60",
      )}
    >
      {([true, false] as const).map((option) => {
        const active = value === option;
        const meta = AVAILABILITY_META[option ? "available" : "busy"];
        return (
          <button
            key={String(option)}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={pending || disabled}
            onClick={() => change(option)}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-sm font-semibold transition-all disabled:cursor-not-allowed",
              active
                ? "bg-white text-foreground shadow-xs ring-1 ring-border/70 dark:bg-zinc-950 dark:ring-white/15"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {pending && !active ? <Loader2 className="size-3.5 animate-spin" /> : <span className={cn("size-2 rounded-full", meta.dot)} />}
            {meta.label}
          </button>
        );
      })}
    </div>
  );
}
