"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, BellRing, CheckCheck, Loader2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatDateTime } from "@/lib/format";
import type { NotificationView } from "@/lib/types";
import { cn } from "@/lib/utils";

interface NotificationsMenuProps {
  notifications: NotificationView[];
  unreadCount: number;
}

const POLL_MS = 6000;

/** Gentle two-note chime played when a new live notification arrives. */
function playAlertChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [880, 1174.66];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.11);
      gain.gain.setValueAtTime(0.0001, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.24);
    });
    window.setTimeout(() => void ctx.close(), 600);
  } catch {
    // Ignore autoplay restrictions before first user gesture.
  }
}

export function NotificationsMenu({
  notifications: initialNotifications,
  unreadCount: initialUnreadCount,
}: NotificationsMenuProps) {
  const router = useRouter();
  const [items, setItems] = useState<NotificationView[]>(initialNotifications);
  const [unreadCount, setUnreadCount] = useState<number>(initialUnreadCount);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [browserPerm, setBrowserPerm] = useState<NotificationPermission | "unsupported">(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
    return Notification.permission;
  });

  // Track IDs we have already seen so only genuinely new notifications trigger alerts.
  const seenIdsRef = useRef<Set<string>>(new Set(initialNotifications.map((n) => n.id)));

  // Keep synced when server re-renders with newer props.
  const [prevInitial, setPrevInitial] = useState(initialNotifications);
  if (initialNotifications !== prevInitial) {
    setPrevInitial(initialNotifications);
    setItems(initialNotifications);
    setUnreadCount(initialUnreadCount);
  }

  const poll = useCallback(async () => {
    if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { notifications: NotificationView[]; unreadCount: number };
      const freshUnread = data.notifications.filter((n) => !n.isRead && !seenIdsRef.current.has(n.id));

      for (const n of data.notifications) seenIdsRef.current.add(n.id);
      setItems(data.notifications);
      setUnreadCount(data.unreadCount);

      if (freshUnread.length > 0) {
        const latest = freshUnread[0];
        playAlertChime();

        toast.info(latest.titleKu, {
          description: latest.messageKu,
          duration: 6000,
          action: latest.linkUrl
            ? {
                label: "بینین",
                onClick: () => router.push(latest.linkUrl!),
              }
            : undefined,
        });

        if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
          try {
            const native = new Notification(latest.titleKu, { body: latest.messageKu, icon: "/logo/xerakar-mark.png" });
            native.onclick = () => {
              window.focus();
              if (latest.linkUrl) router.push(latest.linkUrl);
            };
          } catch {
            // Some mobile webviews disallow `new Notification` directly.
          }
        }

        // Refresh active route so new bookings / status updates appear immediately on dashboards.
        router.refresh();
      }
    } catch {
      // Transient network hiccup; next poll will recover.
    }
  }, [router]);

  useEffect(() => {
    const id = window.setInterval(() => void poll(), POLL_MS);
    const onFocus = () => void poll();
    const onVisibility = () => {
      if (document.visibilityState === "visible") void poll();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [poll]);

  const markAllRead = () => {
    startTransition(async () => {
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark_all" }),
      });
    });
  };

  const markOneRead = (id: string) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
    void fetch("/api/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_one", id }),
    });
  };

  const enableBrowserNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    const perm = await Notification.requestPermission();
    setBrowserPerm(perm);
    if (perm === "granted") {
      toast.success("ئاگادارکردنەوەی ڕاستەوخۆ چالاک کرا");
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative size-10 rounded-full border-border/80 bg-white/90 shadow-xs backdrop-blur-md hover:border-brand/40 dark:border-white/12 dark:bg-zinc-950/90"
          aria-label={`ئاگادارکردنەوەکان (${unreadCount} نەخوێندراوە)`}
        >
          {unreadCount > 0 ? <BellRing className="size-[1.1rem] text-brand dark:text-[#7da0ff]" /> : <Bell className="size-[1.1rem]" />}
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -end-0.5 grid min-w-5 place-items-center rounded-full bg-brand px-1 text-[10px] leading-5 font-bold text-white tabular-nums ring-2 ring-white dark:ring-zinc-950">
              {Math.min(unreadCount, 9)}
              {unreadCount > 9 ? "+" : ""}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={10}
        collisionPadding={12}
        className="w-[min(calc(100vw-1.5rem),23rem)] overflow-hidden rounded-3xl border border-border/80 bg-white/95 p-0 shadow-2xl shadow-black/10 backdrop-blur-xl dark:border-white/12 dark:bg-zinc-950/95 dark:shadow-black/80"
      >
        <div className="flex items-center justify-between border-b border-border/70 px-4 py-3.5 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-xl bg-brand/10 text-brand dark:bg-brand/20 dark:text-[#7da0ff]">
              <BellRing className="size-4" />
            </span>
            <p className="text-sm font-bold text-foreground">ئاگادارکردنەوەکان</p>
            {unreadCount > 0 && (
              <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                {unreadCount}
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="xs"
              disabled={pending}
              onClick={markAllRead}
              className="rounded-full text-xs text-brand hover:bg-brand/10 hover:text-brand dark:text-[#7da0ff]"
            >
              {pending ? <Loader2 className="animate-spin" /> : <CheckCheck className="size-3.5" />}
              خوێندرایەوە
            </Button>
          )}
        </div>

        {browserPerm === "default" && (
          <div className="flex items-center justify-between gap-2 border-b border-border/70 bg-brand/6 px-4 py-2.5 text-xs dark:border-white/10 dark:bg-brand/15">
            <span className="text-foreground/80">ئاگادارکردنەوەی دەستبەجێ چالاک بکە</span>
            <Button type="button" size="xs" onClick={enableBrowserNotifications} className="h-7 rounded-full px-3 text-[11px]">
              چالاککردن
            </Button>
          </div>
        )}

        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground dark:bg-zinc-900">
              <Bell className="size-5" />
            </span>
            <p className="text-sm font-semibold text-foreground">هیچ ئاگادارکردنەوەیەک نییە</p>
            <p className="text-xs text-muted-foreground">هەر کات داواکاری یان گۆڕانکارییەک هەبوو لێرە دەردەکەوێت.</p>
          </div>
        ) : (
          <ul className="no-scrollbar grid max-h-[min(65dvh,24rem)] gap-1.5 overflow-y-auto p-2">
            {items.map((n) => {
              const handleSelect = () => {
                if (!n.isRead) markOneRead(n.id);
                setOpen(false);
              };
              const body = (
                <div
                  className={cn(
                    "flex items-start gap-3 rounded-2xl border p-3 text-start transition-colors hover:bg-muted/60 dark:hover:bg-zinc-900",
                    n.isRead
                      ? "border-transparent bg-transparent"
                      : "border-brand/20 bg-brand/[0.06] dark:border-brand/30 dark:bg-brand/15",
                  )}
                >
                  <span
                    className={cn(
                      "mt-1.5 size-2.5 shrink-0 rounded-full",
                      n.isRead ? "bg-border dark:bg-white/15" : "bg-brand ring-4 ring-brand/15",
                    )}
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-xs leading-snug font-bold text-foreground sm:text-sm">{n.titleKu}</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">{n.messageKu}</p>
                    <p className="text-[10px] font-medium text-muted-foreground/75 tabular-nums">{formatDateTime(n.createdAt)}</p>
                  </div>
                </div>
              );
              return (
                <li key={n.id}>
                  {n.linkUrl ? (
                    <Link href={n.linkUrl} onClick={handleSelect} className="block">
                      {body}
                    </Link>
                  ) : (
                    <button type="button" onClick={handleSelect} className="w-full">
                      {body}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
