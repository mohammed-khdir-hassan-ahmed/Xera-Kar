import type { Metadata } from "next";
import { Suspense } from "react";
import { ShieldAlert } from "lucide-react";
import { AvailabilityToggle } from "@/components/dashboard/availability-toggle";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { DashboardWelcome } from "@/components/dashboard/dashboard-welcome";
import { RequestBoard } from "@/components/dashboard/request-board";
import { AvatarUpload } from "@/components/shared/avatar-upload";
import { Rating } from "@/components/shared/rating";
import { requireUser } from "@/lib/auth/session";
import { getBookingsForTechnician, getOpenBookingsForTechnician } from "@/lib/data/bookings";
import { getTechnicianProfileForUser } from "@/lib/data/technicians";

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

  const [bookings, openBookings] = await Promise.all([
    getBookingsForTechnician(profile.id),
    profile.isVerified ? getOpenBookingsForTechnician(profile.id, profile.city) : Promise.resolve([]),
  ]);

  return (
    <div className="grid gap-8">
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
        {!profile.isVerified && (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-800 dark:text-amber-200">
            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-300" />
            <div className="text-sm">
              <p className="font-bold">هەژمارەکەت چاوەڕێی پشتڕاستکردنەوەیە</p>
              <p className="opacity-85">
                دوای ئەوەی بەڕێوەبەر هەژمارەکەت پشتڕاست کردەوە، لە لیستی تەکنیکارەکاندا دەردەکەویت و دەتوانیت کار وەربگریت.
              </p>
            </div>
          </div>
        )}
      </DashboardWelcome>
      <RequestBoard bookings={bookings} openBookings={openBookings} perspective="technician" />
    </div>
  );
}
