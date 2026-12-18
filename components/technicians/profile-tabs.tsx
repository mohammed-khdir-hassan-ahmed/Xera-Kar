"use client";

import Link from "next/link";
import { ArrowLeft, Info, MapPin, Star, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { UserAvatar } from "@/components/shared/user-avatar";
import { bookingHref } from "@/components/technicians/technician-card";
import type { TechnicianReviewItem } from "@/lib/data/technicians";
import { formatDate, formatPrice, formatPriceRange } from "@/lib/format";
import type { TechnicianView } from "@/lib/types";

interface ProfileTabsProps {
  technician: TechnicianView;
  reviews: TechnicianReviewItem[];
}

/** App-style interactive tabs on the technician profile page (Services / About & Areas / Reviews). */
export function ProfileTabs({ technician, reviews }: ProfileTabsProps) {
  return (
    <Tabs defaultValue="services" dir="rtl" className="grid gap-5">
      <div className="overflow-hidden">
        <TabsList className="no-scrollbar flex h-auto! w-full justify-start gap-1 overflow-x-auto rounded-full border border-border/80 bg-white p-1.5 shadow-2xs sm:w-fit dark:border-white/12 dark:bg-zinc-950">
          <TabsTrigger
            value="services"
            className="group h-9 flex-1 gap-1.5 rounded-full px-4 text-xs font-bold text-muted-foreground transition-all data-[state=active]:bg-brand data-[state=active]:text-white data-[state=active]:shadow-xs sm:h-10 sm:flex-none sm:text-sm dark:data-[state=active]:bg-brand dark:data-[state=active]:text-white"
          >
            <Wrench className="size-3.5 text-brand group-data-[state=active]:text-white dark:text-[#7da0ff]" />
            <span>خزمەتگوزارییەکان</span>
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-bold text-foreground tabular-nums group-data-[state=active]:bg-white/20 group-data-[state=active]:text-white dark:bg-zinc-900">
              {technician.services.length}
            </span>
          </TabsTrigger>

          <TabsTrigger
            value="about"
            className="group h-9 flex-1 gap-1.5 rounded-full px-4 text-xs font-bold text-muted-foreground transition-all data-[state=active]:bg-brand data-[state=active]:text-white data-[state=active]:shadow-xs sm:h-10 sm:flex-none sm:text-sm dark:data-[state=active]:bg-brand dark:data-[state=active]:text-white"
          >
            <Info className="size-3.5 text-brand group-data-[state=active]:text-white dark:text-[#7da0ff]" />
            <span>دەربارە و ناوچەکان</span>
          </TabsTrigger>

          <TabsTrigger
            value="reviews"
            className="group h-9 flex-1 gap-1.5 rounded-full px-4 text-xs font-bold text-muted-foreground transition-all data-[state=active]:bg-brand data-[state=active]:text-white data-[state=active]:shadow-xs sm:h-10 sm:flex-none sm:text-sm dark:data-[state=active]:bg-brand dark:data-[state=active]:text-white"
          >
            <Star className="size-3.5 fill-amber-400 text-amber-400 group-data-[state=active]:fill-white group-data-[state=active]:text-white" />
            <span>هەڵسەنگاندن</span>
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-bold text-foreground tabular-nums group-data-[state=active]:bg-white/20 group-data-[state=active]:text-white dark:bg-zinc-900">
              {technician.totalReviews}
            </span>
          </TabsTrigger>
        </TabsList>
      </div>

      {/* Tab 1: Services & Pricing */}
      <TabsContent value="services" className="mt-0 grid gap-3">
        {technician.services.length === 0 ? (
          <EmptyState title="هیچ خزمەتگوزارییەک دیاری نەکراوە" />
        ) : (
          technician.services.map((s) => (
            <div
              key={s.id}
              className="flex flex-col justify-between gap-3 rounded-3xl border border-border/80 bg-white p-4 shadow-2xs transition-all hover:border-brand/40 sm:flex-row sm:items-center sm:p-5 dark:border-white/12 dark:bg-zinc-950"
            >
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-bold text-foreground sm:text-base">{s.titleKu}</p>
                <p className="text-xs font-bold text-brand tabular-nums sm:text-sm dark:text-[#7da0ff]">
                  {s.customPrice != null
                    ? formatPrice(s.customPrice, technician.currency)
                    : formatPriceRange(s.priceMin, s.priceMax, technician.currency)}
                </p>
              </div>
              <Button asChild size="sm" className="h-9 shrink-0 rounded-full px-5 text-xs font-bold">
                <Link href={bookingHref(technician, s.id)}>
                  داواکردن
                  <ArrowLeft className="size-3.5" />
                </Link>
              </Button>
            </div>
          ))
        )}
      </TabsContent>

      {/* Tab 2: About & Service Areas */}
      <TabsContent value="about" className="mt-0 grid gap-4">
        <div className="grid gap-3 rounded-3xl border border-border/80 bg-white p-5 shadow-2xs dark:border-white/12 dark:bg-zinc-950">
          <h3 className="text-sm font-bold text-foreground sm:text-base">دەربارەی وەستا</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {technician.bio || "وەستایەکی پشتڕاستکراو و شارەزا لە پلاتفۆرمی خێراکار."}
          </p>
        </div>

        <div className="grid gap-3 rounded-3xl border border-border/80 bg-white p-5 shadow-2xs dark:border-white/12 dark:bg-zinc-950">
          <h3 className="flex items-center gap-2 text-sm font-bold text-foreground sm:text-base">
            <MapPin className="size-4 text-brand dark:text-[#7da0ff]" />
            شار و گەڕەکەکانی کارکردن
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand px-3.5 py-1.5 text-xs font-bold text-white">{technician.city}</span>
            {technician.serviceArea.map((area) => (
              <span
                key={area}
                className="rounded-full border border-border/80 bg-muted/40 px-3.5 py-1.5 text-xs font-medium text-foreground dark:border-white/12 dark:bg-zinc-900"
              >
                {area}
              </span>
            ))}
            {technician.serviceArea.length === 0 && (
              <span className="text-xs text-muted-foreground">هەموو گەڕەکەکانی شاری {technician.city}</span>
            )}
          </div>
        </div>
      </TabsContent>

      {/* Tab 3: Customer Reviews */}
      <TabsContent value="reviews" className="mt-0 grid gap-3">
        {reviews.length === 0 ? (
          <EmptyState
            title="هێشتا هیچ هەڵسەنگاندنێک نییە"
            description="دوای تەواوکردنی یەکەم کار، بۆچوون و هەڵسەنگاندنی کڕیارەکان لێرە دەردەکەون."
          />
        ) : (
          reviews.map((rev) => (
            <div
              key={rev.id}
              className="grid gap-2.5 rounded-3xl border border-border/80 bg-white p-4 shadow-2xs sm:p-5 dark:border-white/12 dark:bg-zinc-950"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <UserAvatar
                    name={rev.customerName}
                    className="size-10"
                    fallbackClassName="bg-brand/15 text-xs font-bold text-brand dark:bg-brand/25 dark:text-[#7da0ff]"
                  />
                  <div>
                    <p className="text-sm font-bold text-foreground">{rev.customerName}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {rev.serviceTitle} · <span className="tabular-nums">{formatDate(rev.createdAt)}</span>
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-1 text-xs font-bold text-amber-700 tabular-nums dark:text-amber-300">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  {rev.rating}.0
                </span>
              </div>
              {rev.comment && <p className="text-sm leading-relaxed text-muted-foreground">«{rev.comment}»</p>}
            </div>
          ))
        )}
      </TabsContent>
    </Tabs>
  );
}
