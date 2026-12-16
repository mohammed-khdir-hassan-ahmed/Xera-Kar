import { Check, CircleX } from "lucide-react";
import { STATUS_FLOW, STATUS_META } from "@/lib/constants";
import type { BookingStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STEP_HINTS: Partial<Record<BookingStatus, string>> = {
  PENDING: "داواکارییەکەت نێردرا و چاوەڕێی وەڵامی تەکنیکارە",
  ACCEPTED: "تەکنیکار داواکارییەکەی قبوڵ کرد",
  ON_THE_WAY: "تەکنیکار بەڕێوەیە بۆ لات",
  IN_PROGRESS: "تەکنیکار گەیشتووە و خەریکی کارە",
  COMPLETED: "کارەکە تەواو بوو",
};

/** Vertical step tracker that shows how far a booking has progressed. */
export function RequestProgress({ status }: { status: BookingStatus }) {
  if (status === "REJECTED" || status === "CANCELLED") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-700 dark:text-rose-300">
        <CircleX className="size-5 shrink-0" />
        <p className="text-sm">
          ئەم داواکارییە <strong>{STATUS_META[status].label}</strong>. دەتوانیت داواکارییەکی نوێ بنێریت.
        </p>
      </div>
    );
  }

  const current = STATUS_FLOW.indexOf(status);

  return (
    <ol className="relative grid gap-0">
      {STATUS_FLOW.map((step, index) => {
        const done = index < current || status === "COMPLETED";
        const active = index === current && status !== "COMPLETED";
        const last = index === STATUS_FLOW.length - 1;
        return (
          <li key={step} className="relative flex gap-3 pb-6 last:pb-0">
            {!last && (
              <span
                className={cn("absolute start-[15px] top-8 h-[calc(100%-2rem)] w-0.5", done ? "bg-emerald-500" : "bg-border")}
                aria-hidden
              />
            )}
            <span
              className={cn(
                "relative z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 text-xs font-bold tabular-nums",
                done && "border-emerald-500 bg-emerald-500 text-white",
                active && "border-brand bg-brand text-white ring-4 ring-brand/20",
                !done && !active && "border-border bg-white text-muted-foreground dark:bg-zinc-900",
              )}
            >
              {done ? <Check className="size-4" /> : index + 1}
            </span>
            <div className="pt-1">
              <p className={cn("text-sm font-bold", done || active ? "text-foreground" : "text-muted-foreground")}>
                {STATUS_META[step].label}
              </p>
              <p className="text-xs text-muted-foreground">{STEP_HINTS[step]}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
