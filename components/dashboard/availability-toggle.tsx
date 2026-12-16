"use client";

import { Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { setAvailabilityAction } from "@/lib/actions/technician";
import { AVAILABILITY_META } from "@/lib/constants";
import { cn } from "@/lib/utils";

/** Segmented control the technician uses to switch between "available" and "busy". */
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
      className={cn("inline-flex items-center gap-1 rounded-xl bg-white/10 p-1", disabled && "opacity-60")}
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
              "inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed",
              active ? "bg-white text-navy shadow-sm" : "text-white/80 hover:bg-white/10 hover:text-white",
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
