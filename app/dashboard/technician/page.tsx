import type { Metadata } from "next";
import { Suspense } from "react";
import { ShieldAlert } from "lucide-react";
import { AvailabilityToggle } from "@/components/dashboard/availability-toggle";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { DashboardWelcome } from "@/components/dashboard/dashboard-welcome";
import { RequestBoard } from "@/components/dashboard/request-board";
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
      <div className="rounded-2xl bg-card p-8 text-center ring-1 ring-foreground/5">
        <p className="text-lg font-bold text-navy">پرۆفایلی تەکنیکار نەدۆزرایەوە</p>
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
            <div className="rounded-xl bg-white/10 px-3 py-2">
              <Rating rating={profile.averageRating} reviewsCount={profile.totalReviews} className="[&_span]:text-white" />
            </div>
            <AvailabilityToggle initial={profile.isAvailable} disabled={!profile.isVerified} />
          </>
        }
      >
        {!profile.isVerified && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl bg-white/10 p-4 text-white ring-1 ring-white/15">
            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-brand-100" />
            <div className="text-sm">
              <p className="font-bold text-white">هەژمارەکەت چاوەڕێی پشتڕاستکردنەوەیە</p>
              <p className="text-white/75">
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
