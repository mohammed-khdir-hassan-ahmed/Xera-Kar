"use client";

import { CheckCircle2, Loader2, Star, Trash2, XCircle } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { adminDeleteFeedbackAction, adminModerateFeedbackAction } from "@/lib/actions/feedbacks";
import type { FeedbackStatus, SiteFeedbackView } from "@/lib/data/feedbacks";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface FeedbacksManagerProps {
  feedbacks: SiteFeedbackView[];
}

const STATUS_STYLE: Record<FeedbackStatus, { label: string; className: string }> = {
  PENDING: {
    label: "چاوەڕێی پەسەندکردن",
    className: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  APPROVED: {
    label: "پەسەندکراو (لە هۆم دیارە)",
    className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  REJECTED: {
    label: "ڕەتکراوە",
    className: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
};

export function FeedbacksManager({ feedbacks }: FeedbacksManagerProps) {
  const [filter, setFilter] = useState<FeedbackStatus | "ALL">("ALL");
  const [deleting, setDeleting] = useState<SiteFeedbackView | null>(null);
  const [pending, startTransition] = useTransition();

  const counts = useMemo(() => {
    const map: Record<FeedbackStatus, number> = { PENDING: 0, APPROVED: 0, REJECTED: 0 };
    for (const f of feedbacks) map[f.status] += 1;
    return map;
  }, [feedbacks]);

  const visible = useMemo(
    () => (filter === "ALL" ? feedbacks : feedbacks.filter((f) => f.status === filter)),
    [feedbacks, filter],
  );

  const moderate = (id: string, status: "APPROVED" | "REJECTED") => {
    startTransition(async () => {
      const result = await adminModerateFeedbackAction({ id, status });
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    });
  };

  const confirmDelete = () => {
    if (!deleting) return;
    startTransition(async () => {
      const result = await adminDeleteFeedbackAction(deleting.id);
      if (result.ok) {
        toast.success(result.message);
        setDeleting(null);
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <div className="grid gap-5">
      <div>
        <h2 className="text-lg font-bold text-foreground">فیدباک و ڕای بەکارهێنەران</h2>
        <p className="text-xs text-muted-foreground">
          فیدباکە نێردراوەکان بپشکنە؛ هەر فیدباکێک پەسەند بکەیت یەکسەر لە بەشی «ڕای بەشداربووان»ـی پەڕەی سەرەکی دەردەکەوێت.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { key: "ALL" as const, label: `هەموو (${feedbacks.length})` },
          { key: "PENDING" as const, label: `چاوەڕێی پەسەندکردن (${counts.PENDING})` },
          { key: "APPROVED" as const, label: `پەسەندکراو (${counts.APPROVED})` },
          { key: "REJECTED" as const, label: `ڕەتکراوە (${counts.REJECTED})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold tabular-nums transition-colors",
              filter === tab.key
                ? "border-brand bg-brand text-white"
                : "border-border/80 bg-white text-muted-foreground hover:text-foreground dark:border-white/12 dark:bg-zinc-950",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="هیچ فیدباکێک لێرە نییە"
          description="کاتێک بەکارهێنەران لە پەڕەی سەرەکی فیدباک بنێرن، لێرە دەردەکەون تا تۆ پەسەندیان بکەیت."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visible.map((f) => (
            <div
              key={f.id}
              className={cn(
                "flex flex-col gap-3.5 rounded-3xl border border-border/80 bg-white p-5 shadow-2xs dark:border-white/12 dark:bg-zinc-950",
                f.status === "PENDING" && "border-brand/40 bg-brand/[0.03] dark:bg-brand/10",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-foreground">{f.authorName}</p>
                  <p className="text-xs text-muted-foreground">
                    {f.serviceLabel ? `${f.serviceLabel} · ${f.city}` : f.city} ·{" "}
                    <span className="tabular-nums">{formatDate(f.createdAt)}</span>
                  </p>
                </div>
                <Badge variant="outline" className={cn("rounded-full px-2.5 text-[11px] font-semibold", STATUS_STYLE[f.status].className)}>
                  {STATUS_STYLE[f.status].label}
                </Badge>
              </div>

              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }, (_, s) => (
                  <Star
                    key={s}
                    className={s < f.rating ? "size-4 fill-amber-400 text-amber-400" : "size-4 text-muted-foreground/30"}
                  />
                ))}
              </div>

              <p className="text-sm leading-relaxed text-foreground">«{f.comment}»</p>

              <div className="mt-auto flex flex-wrap items-center justify-end gap-2 border-t border-border/60 pt-3 dark:border-white/10">
                {f.status !== "APPROVED" && (
                  <Button
                    size="sm"
                    disabled={pending}
                    onClick={() => moderate(f.id, "APPROVED")}
                    className="h-9 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    {pending ? <Loader2 className="size-3.5 animate-spin" /> : <CheckCircle2 className="size-3.5" />}
                    پەسەندکردن
                  </Button>
                )}
                {f.status !== "REJECTED" && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={pending}
                    onClick={() => moderate(f.id, "REJECTED")}
                    className="h-9 rounded-xl text-xs font-semibold text-amber-700 hover:bg-amber-500/10 dark:text-amber-300"
                  >
                    <XCircle className="size-3.5" />
                    ڕەتکردنەوە
                  </Button>
                )}
                <Button
                  size="icon-sm"
                  variant="ghost"
                  disabled={pending}
                  onClick={() => setDeleting(f)}
                  aria-label="سڕینەوە"
                  className="rounded-xl text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`سڕینەوەی فیدباکی «${deleting?.authorName ?? ""}»`}
        description="ئایا دڵنیایت دەتەوێت ئەم فیدباکە بە تەواوی بسڕیتەوە؟"
        pending={pending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
