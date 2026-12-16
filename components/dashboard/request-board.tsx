"use client";

import { CircleCheckBig, Clock, Hammer, Inbox, ListChecks, Radar, Wallet } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CustomerRequestActions } from "@/components/dashboard/customer-request-actions";
import { RequestCard } from "@/components/dashboard/request-card";
import { StatCard, StatGrid } from "@/components/dashboard/stat-card";
import { TechnicianRequestActions } from "@/components/dashboard/technician-request-actions";
import { EmptyState } from "@/components/shared/empty-state";
import { ACTIVE_STATUSES } from "@/lib/constants";
import { toKuDigits } from "@/lib/format";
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
  /** Technician only: unassigned requests in their city that match their services. */
  openBookings?: BookingView[];
}

/**
 * List of bookings with status tabs, live stats and per-role actions.
 * Data always comes from the server; actions re-render the route with fresh rows.
 */
export function RequestBoard({ bookings, perspective, openBookings = [] }: RequestBoardProps) {
  const isTechnician = perspective === "technician";
  const [tab, setTab] = useState<TabKey>(isTechnician && openBookings.length > 0 ? "open" : "all");

  const tabs: TabKey[] = isTechnician ? ["open", "all", "pending", "active", "completed"] : ["all", "pending", "active", "completed"];
  const countFor = (key: TabKey) => (key === "open" ? openBookings.length : bookings.filter((b) => MATCHERS[key](b.status)).length);
  const visible = tab === "open" ? openBookings : bookings.filter((b) => MATCHERS[tab](b.status));

  return (
    <div className="grid gap-6">
      <RequestStats bookings={bookings} perspective={perspective} openCount={openBookings.length} />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-lg font-bold text-navy">{isTechnician ? "کارەکانم" : "داواکارییەکانم"}</h2>
        <Tabs value={tab} onValueChange={(v) => setTab(v as TabKey)}>
          <TabsList className="no-scrollbar h-10! w-full justify-start overflow-x-auto lg:w-auto">
            {tabs.map((key) => (
              <TabsTrigger key={key} value={key} className="flex-none px-3">
                {key === "open" && <Radar className="text-brand" />}
                {TAB_LABELS[key]}
                <span className="rounded-full bg-muted px-1.5 text-xs text-muted-foreground">{toKuDigits(countFor(key))}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title={tab === "open" ? "هیچ داواکارییەکی کراوە نییە" : "هیچ داواکارییەک لێرە نییە"}
          description={
            tab === "open"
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
                      <TechnicianRequestActions booking={booking} mode={tab === "open" ? "open" : "assigned"} />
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
          tone="bg-brand-50 text-brand"
          hint={openCount ? `${toKuDigits(openCount)} کراوە لە ناوچەکەت` : undefined}
        />
        <StatCard label="کاری چالاک" value={count(...ACTIVE_STATUSES)} icon={Hammer} tone="bg-violet-50 text-violet-600" />
        <StatCard label="کاری تەواوکراو" value={completed.length} icon={CircleCheckBig} tone="bg-emerald-50 text-emerald-600" />
        <StatCard label="کۆی داهات" value={earnings} suffix="د.ع" icon={Wallet} tone="bg-brand-50 text-brand" />
      </StatGrid>
    );
  }

  return (
    <StatGrid>
      <StatCard label="کۆی داواکارییەکان" value={bookings.length} icon={ListChecks} tone="bg-navy-50 text-navy" />
      <StatCard label="چاوەڕوانی" value={count("PENDING")} icon={Clock} tone="bg-brand-50 text-brand" />
      <StatCard label="لە کاردایە" value={count(...ACTIVE_STATUSES)} icon={Hammer} tone="bg-violet-50 text-violet-600" />
      <StatCard label="تەواوکراو" value={completed.length} icon={CircleCheckBig} tone="bg-emerald-50 text-emerald-600" />
    </StatGrid>
  );
}
