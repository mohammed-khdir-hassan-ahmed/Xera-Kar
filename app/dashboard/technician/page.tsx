import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { Briefcase, CheckCircle2, Clock, Home, ShieldCheck, Star, Wallet } from "lucide-react";
import { AvailabilityToggle } from "@/components/dashboard/availability-toggle";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { DashboardWelcome } from "@/components/dashboard/dashboard-welcome";
import { RequestBoard } from "@/components/dashboard/request-board";
import { AvatarUpload } from "@/components/shared/avatar-upload";
import { CategoryIcon } from "@/components/shared/category-icon";
import { Rating } from "@/components/shared/rating";
import { requireUser } from "@/lib/auth/session";
import { getBookingsForTechnician, getOpenBookingsForTechnician } from "@/lib/data/bookings";
import { getTechnicianProfileForUser } from "@/lib/data/technicians";
import { db } from "@/lib/db";
import { serviceCategories, services, technicianServices } from "@/lib/db/schema";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "داشبۆردی تەکنیکار",
};

export default function TechnicianDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <TechnicianDashboard />
    </Suspense>
  );
}

async function TechnicianDashboard() {
  const user = await requireUser(["TECHNICIAN"], "/dashboard/technician");
  const profile = await getTechnicianProfileForUser(user.id);

  if (!profile) {
    return (
      <div className="rounded-3xl border border-border/80 bg-white p-8 text-center dark:border-white/12 dark:bg-zinc-950">
        <p className="text-lg font-bold text-foreground">پرۆفایلی تەکنیکار نەدۆزرایەوە</p>
        <p className="mt-1 text-sm text-muted-foreground">تکایە پەیوەندی بە پشتگیرییەوە بکە.</p>
      </div>
    );
  }

  // Pending approval gate: technician must wait until Admin approves their account
  if (!profile.isVerified) {
    return (
      <div className="mx-auto max-w-xl py-8">
        <div className="rounded-3xl border border-amber-500/30 bg-white p-8 text-center shadow-sm dark:border-amber-500/25 dark:bg-zinc-950">
          <div className="mx-auto mb-5 grid size-16 place-items-center rounded-2xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
            <Clock className="size-8" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/12 px-3.5 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
            <span className="size-1.5 animate-pulse rounded-full bg-amber-500" />
            لە چاوەڕوانی پەسەندکردندایە (Pending)
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-foreground">
            بەخێربێیت، {user.fullName}
          </h1>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
            داواکاریی هەژماری تەکنیکارەکەت بە سەرکەوتوویی گەیشتووەتە بەڕێوەبەرایەتیی خێراکار. تکایە چاوەڕێ بکە تا ئەدمین
            هەژمارەکەت قبوڵ دەکات؛ یەکسەر دوای قبوڵکردن دەتوانیت داواکارییەکان وەربگریت.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-6 text-sm font-bold text-white shadow-sm shadow-brand/25 transition-all hover:bg-brand-600"
            >
              <Home className="size-4" />
              گەڕانەوە بۆ سەرەکی
            </Link>
          </div>

          <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-brand" />
            ئەدمینەکان بە خێرایی داواکارییە نوێیەکان پێداچوونەوەیان بۆ دەکەن
          </p>
        </div>
      </div>
    );
  }

  const [bookings, openBookings, techServiceRows] = await Promise.all([
    getBookingsForTechnician(profile.id),
    profile.isVerified ? getOpenBookingsForTechnician(profile.id, profile.city) : Promise.resolve([]),
    db
      .select({
        serviceTitle: services.titleKu,
        categoryName: serviceCategories.nameKu,
        categoryIcon: serviceCategories.iconName,
      })
      .from(technicianServices)
      .innerJoin(services, eq(services.id, technicianServices.serviceId))
      .innerJoin(serviceCategories, eq(serviceCategories.id, services.categoryId))
      .where(eq(technicianServices.technicianId, profile.id)),
  ]);

  const uniqueCategories = Array.from(
    new Map(techServiceRows.map((r) => [r.categoryName, { name: r.categoryName, icon: r.categoryIcon }])).values(),
  );

  const completedCount = bookings.filter((b) => b.status === "COMPLETED").length;
  const activeCount = bookings.filter((b) =>
    b.status === "ACCEPTED" || b.status === "ON_THE_WAY" || b.status === "IN_PROGRESS",
  ).length;
  const totalEarnings = bookings
    .filter((b) => b.status === "COMPLETED")
    .reduce((sum, b) => sum + (b.finalPrice ?? b.quotedPrice ?? 0), 0);

  return (
    <div className="grid gap-6">
      <DashboardWelcome
        user={user}
        subtitle="داواکارییە نوێیەکان قبوڵ بکە و دۆخی کارەکانت نوێ بکەرەوە."
        actions={
          <>
            <AvatarUpload name={user.fullName} value={user.avatarUrl} autoSaveSelf compact />
            <div className="rounded-full border border-border/80 bg-muted/60 px-3.5 py-2 dark:border-white/12 dark:bg-zinc-900">
              <Rating rating={profile.averageRating} reviewsCount={profile.totalReviews} />
            </div>
            <AvailabilityToggle initial={profile.isAvailable} disabled={!profile.isVerified} />
          </>
        }
      >
        {uniqueCategories.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
            <span className="text-xs font-semibold text-muted-foreground">پسپۆڕییەکانت:</span>
            {uniqueCategories.map((cat) => (
              <span
                key={cat.name}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand dark:bg-brand/20 dark:text-[#7da0ff]"
              >
                <CategoryIcon name={cat.icon} className="size-3.5" />
                {cat.name}
              </span>
            ))}
          </div>
        )}
      </DashboardWelcome>

      {/* Technician KPI Stats */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-3xl border border-border/80 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-zinc-950">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">کارە چالاکەکان</span>
            <span className="grid size-8 place-items-center rounded-xl bg-brand/10 text-brand">
              <Briefcase className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-foreground tabular-nums">{activeCount}</p>
        </div>

        <div className="rounded-3xl border border-border/80 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-zinc-950">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">کارە تەواوبووەکان</span>
            <span className="grid size-8 place-items-center rounded-xl bg-emerald-500/12 text-emerald-600">
              <CheckCircle2 className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-foreground tabular-nums">{completedCount}</p>
        </div>

        <div className="rounded-3xl border border-border/80 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-zinc-950">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">کۆی داهات</span>
            <span className="grid size-8 place-items-center rounded-xl bg-sky-500/12 text-sky-600">
              <Wallet className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xl font-extrabold text-foreground tabular-nums">
            {formatPrice(totalEarnings, "IQD")}
          </p>
        </div>

        <div className="rounded-3xl border border-border/80 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-zinc-950">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">هەڵسەنگاندن</span>
            <span className="grid size-8 place-items-center rounded-xl bg-amber-500/12 text-amber-500">
              <Star className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-foreground tabular-nums">
            {profile.averageRating.toFixed(1)}
            <span className="ms-1 text-xs font-semibold text-muted-foreground">({profile.totalReviews})</span>
          </p>
        </div>
      </div>

      <RequestBoard bookings={bookings} openBookings={openBookings} perspective="technician" />
    </div>
  );
}
