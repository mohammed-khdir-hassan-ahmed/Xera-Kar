import type { Metadata } from "next";
import { Suspense } from "react";
import { BadgeCheck, ClipboardList, HardHat, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { DashboardWelcome } from "@/components/dashboard/dashboard-welcome";
import { RequestCard } from "@/components/dashboard/request-card";
import { StatCard, StatGrid } from "@/components/dashboard/stat-card";
import { VerifyTechnicianButton } from "@/components/dashboard/verify-technician-button";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { requireUser } from "@/lib/auth/session";
import { getAllTechniciansForAdmin, getUserCountsByRole } from "@/lib/data/admin";
import { getBookingCountsByStatus, getRecentBookings } from "@/lib/data/bookings";
import { formatDate, formatRating, toKuDigits } from "@/lib/format";
import type { BookingStatus } from "@/lib/types";

export const metadata: Metadata = {
  title: "داشبۆردی بەڕێوەبەر",
};

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AdminDashboard />
    </Suspense>
  );
}

async function AdminDashboard() {
  const user = await requireUser(["ADMIN"], "/dashboard/admin");
  const [userCounts, bookingCounts, technicians, recent] = await Promise.all([
    getUserCountsByRole(),
    getBookingCountsByStatus(),
    getAllTechniciansForAdmin(),
    getRecentBookings(6),
  ]);
  const totalBookings = Object.values(bookingCounts).reduce((a, b) => a + b, 0);
  const unverified = technicians.filter((t) => !t.isVerified).length;

  return (
    <div className="grid gap-8">
      <DashboardWelcome user={user} subtitle="چاودێریی داواکارییەکان و پشتڕاستکردنەوەی تەکنیکارەکان." />

      <StatGrid>
        <StatCard label="کڕیارەکان" value={userCounts.CUSTOMER} icon={Users} tone="bg-navy-50 text-navy" />
        <StatCard
          label="تەکنیکارەکان"
          value={userCounts.TECHNICIAN}
          icon={HardHat}
          tone="bg-brand-50 text-brand"
          hint={unverified ? `${toKuDigits(unverified)} چاوەڕێی پشتڕاستکردنەوەن` : undefined}
        />
        <StatCard label="کۆی داواکارییەکان" value={totalBookings} icon={ClipboardList} tone="bg-violet-50 text-violet-600" />
        <StatCard label="تەواوکراو" value={bookingCounts.COMPLETED} icon={BadgeCheck} tone="bg-emerald-50 text-emerald-600" />
      </StatGrid>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-bold text-navy">داواکارییەکان بەپێی دۆخ</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {(Object.entries(bookingCounts) as [BookingStatus, number][]).map(([status, count]) => (
            <div key={status} className="flex items-center gap-2 rounded-xl border bg-muted/40 px-3 py-2">
              <StatusBadge status={status} />
              <span className="font-bold text-navy">{toKuDigits(count)}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-bold text-navy">تەکنیکارەکان</CardTitle>
        </CardHeader>
        <CardContent className="no-scrollbar overflow-x-auto">
          {technicians.length === 0 ? (
            <EmptyState title="هیچ تەکنیکارێک تۆمار نەکراوە" />
          ) : (
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b text-start text-xs text-muted-foreground">
                  <th className="py-2 text-start font-medium">ناو</th>
                  <th className="py-2 text-start font-medium">پەیوەندی</th>
                  <th className="py-2 text-start font-medium">شار</th>
                  <th className="py-2 text-start font-medium">هەڵسەنگاندن</th>
                  <th className="py-2 text-start font-medium">کار</th>
                  <th className="py-2 text-start font-medium">تۆماربوون</th>
                  <th className="py-2 text-end font-medium">پشتڕاستکردنەوە</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {technicians.map((t) => (
                  <tr key={t.id} className={t.isVerified ? "" : "bg-brand-50/60"}>
                    <td className="py-3 font-bold text-navy">
                      <span className="inline-flex items-center gap-1.5">
                        {t.fullName}
                        {t.isVerified && <BadgeCheck className="size-4 fill-sky-500 text-white" />}
                      </span>
                    </td>
                    <td className="py-3 text-muted-foreground">
                      <div dir="ltr" className="text-end">
                        {t.phone}
                      </div>
                      <div dir="ltr" className="text-end text-xs">
                        {t.email}
                      </div>
                    </td>
                    <td className="py-3">{t.city}</td>
                    <td className="py-3">{formatRating(t.averageRating)}</td>
                    <td className="py-3">{toKuDigits(t.completedJobsCount)}</td>
                    <td className="py-3 text-muted-foreground">{formatDate(t.createdAt)}</td>
                    <td className="py-3 text-end">
                      <VerifyTechnicianButton technicianId={t.id} isVerified={t.isVerified} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <section className="grid gap-4">
        <h2 className="text-lg font-bold text-navy">دوایین داواکارییەکان</h2>
        {recent.length === 0 ? (
          <EmptyState title="هیچ داواکارییەک نییە" />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {recent.map((booking) => (
              <RequestCard key={booking.id} booking={booking} perspective="admin" />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
