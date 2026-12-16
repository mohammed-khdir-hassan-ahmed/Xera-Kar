"use client";

import Link from "next/link";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { markNotificationsReadAction } from "@/lib/actions/technician";
import { formatDateTime, toKuDigits } from "@/lib/format";
import type { NotificationView } from "@/lib/types";
import { cn } from "@/lib/utils";

interface NotificationsMenuProps {
  notifications: NotificationView[];
  unreadCount: number;
}

export function NotificationsMenu({ notifications, unreadCount }: NotificationsMenuProps) {
  const [pending, startTransition] = useTransition();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative size-10 rounded-full border-border/80 bg-card/85 shadow-xs backdrop-blur-md hover:border-brand/40 dark:border-white/10 dark:bg-navy-800/85"
          aria-label={`ئاگادارکردنەوەکان (${unreadCount} نەخوێندراوە)`}
        >
          <Bell />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -end-0.5 grid min-w-5 place-items-center rounded-full bg-brand px-1 text-[10px] leading-5 font-bold text-white ring-2 ring-card">
              {toKuDigits(Math.min(unreadCount, 9))}
              {unreadCount > 9 ? "+" : ""}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[22rem] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="font-bold text-foreground">ئاگادارکردنەوەکان</p>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="xs"
              disabled={pending}
              onClick={() => startTransition(async () => void (await markNotificationsReadAction()))}
            >
              {pending ? <Loader2 className="animate-spin" /> : <CheckCheck />}
              هەمووی خوێندرایەوە
            </Button>
          )}
        </div>
        {notifications.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">هیچ ئاگادارکردنەوەیەک نییە</p>
        ) : (
          <ul className="no-scrollbar max-h-96 divide-y overflow-y-auto">
            {notifications.map((n) => {
              const body = (
                <div className={cn("flex gap-3 px-4 py-3 transition-colors hover:bg-muted/60", !n.isRead && "bg-brand/5 dark:bg-brand/15")}>
                  <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.isRead ? "bg-transparent" : "bg-brand")} />
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-bold text-foreground">{n.titleKu}</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">{n.messageKu}</p>
                    <p className="text-[11px] text-muted-foreground/80">{formatDateTime(n.createdAt)}</p>
                  </div>
                </div>
              );
              return <li key={n.id}>{n.linkUrl ? <Link href={n.linkUrl}>{body}</Link> : body}</li>;
            })}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
