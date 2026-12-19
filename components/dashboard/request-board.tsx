"use client";

import { CircleCheckBig, Clock, Hammer, Inbox, ListChecks, MessageCircle, Phone, Radar, Search, Wallet, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CustomerRequestActions } from "@/components/dashboard/customer-request-actions";
import { RequestCard } from "@/components/dashboard/request-card";
import { StatCard, StatGrid } from "@/components/dashboard/stat-card";
import { TechnicianRequestActions } from "@/components/dashboard/technician-request-actions";
import { EmptyState } from "@/components/shared/empty-state";
import { ACTIVE_STATUSES } from "@/lib/constants";
import type { BookingStatus, BookingView } from "@/lib/types";

type Perspective = "customer" | "technician";
type TabKey = "all" | "open" | "pending" | "active" | "completed";

const MATCHERS: Record<Exclude<TabKey, "open">, (s: BookingStatus) => boolean> = {
  all: () => true,
  pending: (s) => s === "PENDING",
  active: (s) => ACTIVE_STATUSES.includes(s),
  completed: (s) => s === "COMPLETED",
};

const TAB_LABELS: Record<TabKey, string> = {
  all: "هەموو",
  open: "کراوە لە ناوچەکەت",
  pending: "چاوەڕوانی",
  active: "چالاک",
  completed: "تەواوکراو",
};

interface RequestBoardProps {
  bookings: BookingView[];
  perspective: Perspective;
  openBookings?: BookingView[];
}

/**
 * List of bookings with status tabs, instant search by code/service/city,
 * live stats, and per-role actions.
 */
export function RequestBoard({ bookings, perspective, openBookings = [] }: RequestBoardProps) {
  const isTechnician = perspective === "technician";
  const [tab, setTab] = useState<TabKey>(isTechnician && openBookings.length > 0 ? "open" : "all");
  const [query, setQuery] = useState("");

  const tabs: TabKey[] = isTechnician ? ["open", "all", "pending", "active", "completed"] : ["all", "pending", "active", "completed"];
  const countFor = (key: TabKey) => (key === "open" ? openBookings.length : bookings.filter((b) => MATCHERS[key](b.status)).length);

  const visible = useMemo(() => {
    const base = tab === "open" ? openBookings : bookings.filter((b) => MATCHERS[tab](b.status));
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (b) =>
        b.bookingCode.toLowerCase().includes(q) ||
        b.service.titleKu.toLowerCase().includes(q) ||
        b.address.city.toLowerCase().includes(q) ||
        b.address.districtOrNeighborhood.toLowerCase().includes(q) ||
        b.problemDescription.toLowerCase().includes(q) ||
        (b.technician?.fullName.toLowerCase().includes(q) ?? false) ||
        b.customer.fullName.toLowerCase().includes(q),
    );
  }, [tab, openBookings, bookings, query]);

  return (
    <div className="grid min-w-0 gap-6">
      <RequestStats bookings={bookings} perspective={perspective} openCount={openBookings.length} />

      <div className="flex min-w-0 flex-col gap-3 rounded-3xl border border-border/80 bg-white p-3 lg:flex-row lg:items-center lg:justify-between dark:border-white/12 dark:bg-zinc-950">
        <Tabs value={tab} onValueChange={(v) => setTab(v as TabKey)} className="w-full min-w-0 lg:w-auto">
          <TabsList className="no-scrollbar h-10! w-full justify-start overflow-x-auto rounded-2xl bg-muted/60 p-1 lg:w-auto dark:bg-zinc-900">
            {tabs.map((key) => (
              <TabsTrigger key={key} value={key} className="flex-none rounded-xl px-3">
                {key === "open" && <Radar className="text-brand" />}
                {TAB_LABELS[key]}
                <span className="rounded-full bg-background/80 px-1.5 text-xs font-semibold text-muted-foreground tabular-nums">
                  {countFor(key)}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="گەڕان بە کۆد یان خزمەتگوزاری..."
            aria-label="گەڕان لە داواکارییەکان"
            className="h-10 rounded-2xl border-border/70 bg-muted/40 ps-9 pe-8 dark:border-white/10 dark:bg-zinc-900"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="پاککردنەوە"
              className="absolute inset-y-0 end-2.5 my-auto grid size-5 place-items-center rounded-full text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title={
            query
              ? "هیچ داواکارییەک بەم گەڕانە نەدۆزرایەوە"
              : tab === "open"
                ? "هیچ داواکارییەکی کراوە نییە"
                : "هیچ داواکارییەک لێرە نییە"
          }
          description={
            query
              ? "کۆد یان وشەیەکی تر بنووسە."
              : tab === "open"
                ? "کاتێک کڕیارێک لە شارەکەت داوای یەکێک لە خزمەتگوزارییەکانت بکات، لێرە دەردەکەوێت."
                : tab === "all"
                  ? "کاتێک داواکارییەک دروست بکرێت لێرە دەردەکەوێت."
                  : "تابێکی تر هەڵبژێرە."
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((booking) => (
              <motion.div
                key={booking.id}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
              >
                <RequestCard
                  booking={booking}
                  perspective={perspective}
                  className="h-full"
                  actions={
                    isTechnician ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <TechnicianRequestActions booking={booking} mode={tab === "open" ? "open" : "assigned"} />
                        {(booking.status === "ACCEPTED" ||
                          booking.status === "ON_THE_WAY" ||
                          booking.status === "IN_PROGRESS") &&
                          booking.customer.phone && (
                            <>
                              <a
                                href={`tel:${booking.customer.phone}`}
                                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border/80 bg-white px-3.5 text-xs font-bold text-foreground transition-colors hover:border-brand/50 hover:text-brand dark:border-white/12 dark:bg-zinc-900"
                              >
                                <Phone className="size-3.5 text-brand" />
                                پەیوەندی
                              </a>
                              <a
                                href={`https://wa.me/${booking.customer.phone.replace(/^0/, "964").replace(/\D/g, "")}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
                              >
                                <MessageCircle className="size-3.5" />
                                واتسئەپ
                              </a>
                            </>
                          )}
                      </div>
                    ) : (
                      <CustomerRequestActions booking={booking} />
                    )
                  }
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function RequestStats({
  bookings,
  perspective,
  openCount,
}: {
  bookings: BookingView[];
  perspective: Perspective;
  openCount: number;
}) {
  const count = (...statuses: BookingStatus[]) => bookings.filter((b) => statuses.includes(b.status)).length;
  const completed = bookings.filter((b) => b.status === "COMPLETED");

  if (perspective === "technician") {
    const earnings = completed.reduce((sum, b) => sum + (b.finalPrice ?? b.quotedPrice ?? 0), 0);
    return (
      <StatGrid>
        <StatCard
          label="داواکاریی نوێ"
          value={count("PENDING") + openCount}
          icon={Inbox}
          tone="bg-brand/10 text-brand dark:bg-brand/20 dark:text-[#7da0ff]"
          hint={openCount ? `${openCount} کراوە لە ناوچەکەت` : undefined}
        />
        <StatCard
          label="کاری چالاک"
          value={count(...ACTIVE_STATUSES)}
          icon={Hammer}
          tone="bg-violet-500/12 text-violet-600 dark:text-violet-300"
        />
        <StatCard
          label="کاری تەواوکراو"
          value={completed.length}
          icon={CircleCheckBig}
          tone="bg-emerald-500/12 text-emerald-600 dark:text-emerald-300"
        />
        <StatCard
          label="کۆی داهات"
          value={earnings}
          suffix="د.ع"
          icon={Wallet}
          tone="bg-brand/10 text-brand dark:bg-brand/20 dark:text-[#7da0ff]"
        />
      </StatGrid>
    );
  }

  return (
    <StatGrid>
      <StatCard label="کۆی داواکارییەکان" value={bookings.length} icon={ListChecks} />
      <StatCard label="چاوەڕوانی" value={count("PENDING")} icon={Clock} tone="bg-amber-500/12 text-amber-600 dark:text-amber-300" />
      <StatCard label="لە کاردایە" value={count(...ACTIVE_STATUSES)} icon={Hammer} tone="bg-violet-500/12 text-violet-600 dark:text-violet-300" />
      <StatCard label="تەواوکراو" value={completed.length} icon={CircleCheckBig} tone="bg-emerald-500/12 text-emerald-600 dark:text-emerald-300" />
    </StatGrid>
  );
}
