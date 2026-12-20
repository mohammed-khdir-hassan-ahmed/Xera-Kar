"use client";

import { AlertCircle, BarChart3, ClipboardList, HardHat, LayoutGrid, Megaphone, MessageSquareHeart, Users, Wrench } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BannersManager } from "@/components/dashboard/admin/banners-manager";
import { BookingsManager } from "@/components/dashboard/admin/bookings-manager";
import { CategoriesManager } from "@/components/dashboard/admin/categories-manager";
import { FeedbacksManager } from "@/components/dashboard/admin/feedbacks-manager";
import { ReportsManager } from "@/components/dashboard/admin/reports-manager";
import { ServicesManager } from "@/components/dashboard/admin/services-manager";
import { TechniciansManager } from "@/components/dashboard/admin/technicians-manager";
import { UsersManager } from "@/components/dashboard/admin/users-manager";
import type { AdminCategoryRow, AdminServiceRow, AdminTechnicianRow, AdminUserRow } from "@/lib/data/admin";
import type { PromoBannerView } from "@/lib/data/banners";
import type { SiteFeedbackView } from "@/lib/data/feedbacks";
import type { BookingStatus, BookingView, UserRole } from "@/lib/types";
import { cn } from "@/lib/utils";

type AdminTab = "banners" | "categories" | "services" | "technicians" | "bookings" | "reports" | "feedbacks" | "users";

interface AdminPanelProps {
  currentAdminId: string;
  currentUserRole: UserRole;
  banners: PromoBannerView[];
  categories: AdminCategoryRow[];
  services: AdminServiceRow[];
  technicians: AdminTechnicianRow[];
  users: AdminUserRow[];
  bookings: BookingView[];
  bookingCounts: Record<BookingStatus, number>;
  feedbacks: SiteFeedbackView[];
}

export function AdminPanel({
  currentAdminId,
  currentUserRole,
  banners,
  categories,
  services,
  technicians,
  users,
  bookings,
  bookingCounts,
  feedbacks,
}: AdminPanelProps) {
  const [tab, setTab] = useState<AdminTab>("banners");

  const unverifiedTechs = technicians.filter((t) => !t.isVerified).length;
  const pendingBookings = bookingCounts.PENDING ?? 0;
  const pendingFeedbacks = feedbacks.filter((f) => f.status === "PENDING").length;

  const isSuperAdmin = currentUserRole === "SUPER_ADMIN";

  const tabs: {
    value: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count: number;
    alertCount?: number;
  }[] = [
    { value: "banners", label: "ڕیکلامەکان", icon: Megaphone, count: banners.length },
    ...(isSuperAdmin
      ? [
          { value: "categories" as const, label: "پسپۆڕییەکان", icon: LayoutGrid, count: categories.length },
          { value: "services" as const, label: "خزمەتگوزاری و نرخ", icon: Wrench, count: services.length },
        ]
      : []),
    { value: "technicians", label: "وەستاکان", icon: HardHat, count: technicians.length, alertCount: unverifiedTechs },
    { value: "bookings", label: "داواکارییەکان", icon: ClipboardList, count: bookings.length, alertCount: pendingBookings },
    { value: "reports", label: "ڕاپۆرت و داهات", icon: BarChart3, count: technicians.length },
    { value: "feedbacks", label: "فیدباکەکان", icon: MessageSquareHeart, count: feedbacks.length, alertCount: pendingFeedbacks },
    { value: "users", label: "بەکارهێنەران", icon: Users, count: users.length },
  ];

  return (
    <div className="grid min-w-0 gap-6">
      {(unverifiedTechs > 0 || pendingBookings > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-brand/25 bg-brand/6 px-5 py-3.5 text-sm dark:border-brand/35 dark:bg-brand/15">
          <div className="flex items-center gap-2.5 text-foreground">
            <AlertCircle className="size-4.5 shrink-0 text-brand dark:text-[#7da0ff]" />
            <p className="font-medium tabular-nums">
              {unverifiedTechs > 0 && (
                <span>
                  <strong className="font-bold">{unverifiedTechs}</strong> وەستا چاوەڕێی پشتڕاستکردنەوەن
                </span>
              )}
              {unverifiedTechs > 0 && pendingBookings > 0 && " · "}
              {pendingBookings > 0 && (
                <span>
                  <strong className="font-bold">{pendingBookings}</strong> داواکاری لە چاوەڕوانیدان
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {unverifiedTechs > 0 && (
              <Button size="sm" variant="outline" onClick={() => setTab("technicians")} className="h-8 rounded-full text-xs">
                پێداچوونەوەی وەستاکان
              </Button>
            )}
            {pendingBookings > 0 && (
              <Button size="sm" onClick={() => setTab("bookings")} className="h-8 rounded-full text-xs">
                بینینی داواکارییەکان
              </Button>
            )}
          </div>
        </div>
      )}

      <Tabs value={tab} onValueChange={(v) => setTab(v as AdminTab)} dir="rtl" className="grid min-w-0 gap-6">
        <div className="min-w-0 overflow-hidden">
          <TabsList className="no-scrollbar flex h-auto! w-fit max-w-full justify-start gap-1 overflow-x-auto rounded-full border border-border/80 bg-white p-1.5 shadow-xs dark:border-white/12 dark:bg-zinc-950">
            {tabs.map((item) => {
              const Icon = item.icon;
              return (
                <TabsTrigger
                  key={item.value}
                  value={item.value}
                  className="group h-9 flex-none gap-1.5 rounded-full px-3.5 text-xs font-semibold text-muted-foreground transition-all hover:text-foreground data-[state=active]:bg-brand data-[state=active]:text-white data-[state=active]:shadow-sm data-[state=active]:shadow-brand/25 sm:h-10 sm:gap-2 sm:px-4 sm:text-sm dark:data-[state=active]:bg-brand dark:data-[state=active]:text-white"
                >
                  <Icon className="size-4 text-brand group-data-[state=active]:text-white dark:text-[#7da0ff]" />
                  <span>{item.label}</span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums transition-colors",
                      item.alertCount
                        ? "bg-brand text-white group-data-[state=active]:bg-white/20"
                        : "bg-muted text-muted-foreground group-data-[state=active]:bg-white/20 group-data-[state=active]:text-white dark:bg-zinc-900",
                    )}
                  >
                    {item.alertCount ? `${item.count} · ${item.alertCount}!` : item.count}
                  </span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        <TabsContent value="banners" className="mt-0 min-w-0">
          <BannersManager banners={banners} />
        </TabsContent>

        {isSuperAdmin && (
          <TabsContent value="categories" className="mt-0 min-w-0">
            <CategoriesManager categories={categories} />
          </TabsContent>
        )}

        {isSuperAdmin && (
          <TabsContent value="services" className="mt-0 min-w-0">
            <ServicesManager services={services} categories={categories} />
          </TabsContent>
        )}

        <TabsContent value="technicians" className="mt-0 min-w-0">
          <TechniciansManager technicians={technicians} categories={categories} services={services} />
        </TabsContent>

        <TabsContent value="bookings" className="mt-0 min-w-0">
          <BookingsManager bookings={bookings} bookingCounts={bookingCounts} technicians={technicians} />
        </TabsContent>

        <TabsContent value="reports" className="mt-0 min-w-0">
          <ReportsManager technicians={technicians} bookings={bookings} />
        </TabsContent>

        <TabsContent value="feedbacks" className="mt-0 min-w-0">
          <FeedbacksManager feedbacks={feedbacks} />
        </TabsContent>

        <TabsContent value="users" className="mt-0 min-w-0">
          <UsersManager users={users} currentAdminId={currentAdminId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
