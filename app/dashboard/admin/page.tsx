import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ClipboardList, ExternalLink, HardHat, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPanel } from "@/components/dashboard/admin/admin-panel";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { DashboardWelcome } from "@/components/dashboard/dashboard-welcome";
import { StatCard, StatGrid } from "@/components/dashboard/stat-card";
import { requireUser } from "@/lib/auth/session";
import {
  getAdminCategories,
  getAdminServices,
  getAllTechniciansForAdmin,
  getAllUsersForAdmin,
  getTotalCompletedRevenue,
  getUserCountsByRole,
} from "@/lib/data/admin";
import { getAllBannersForAdmin } from "@/lib/data/banners";
import { getBookingCountsByStatus, getRecentBookings } from "@/lib/data/bookings";
import { getAllFeedbacksForAdmin } from "@/lib/data/feedbacks";

export const metadata: Metadata = {
  title: "پانێڵی سوپەر ئەدمین",
};

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AdminDashboard />
    </Suspense>
  );
}

async function AdminDashboard() {
  const user = await requireUser(["ADMIN", "SUPER_ADMIN"], "/dashboard/admin");
  const [userCounts, bookingCounts, banners, categories, services, technicians, allUsers, bookings, totalRevenue, feedbacks] =
    await Promise.all([
      getUserCountsByRole(),
      getBookingCountsByStatus(),
      getAllBannersForAdmin(),
      getAdminCategories(),
      getAdminServices(),
      getAllTechniciansForAdmin(),
      getAllUsersForAdmin(),
      getRecentBookings(50),
      getTotalCompletedRevenue(),
      getAllFeedbacksForAdmin(),
    ]);

  const totalBookings = Object.values(bookingCounts).reduce((a, b) => a + b, 0);
  const unverified = technicians.filter((t) => !t.isVerified).length;

  return (
    <div className="grid min-w-0 gap-6 sm:gap-8">
      <DashboardWelcome
        user={user}
        subtitle="کۆنتڕۆڵی تەواوی پلاتفۆرمی خێراکار: پسپۆڕییەکان، خزمەتگوزاری و نرخ، وەستاکان، داواکارییەکان و بەکارهێنەران."
        actions={
          <Button asChild variant="outline" size="sm" className="h-10 rounded-full px-4 text-xs font-semibold">
            <Link href="/technicians">
              <ExternalLink className="size-3.5" />
              بینینی لیستی وەستاکان
            </Link>
          </Button>
        }
      />

      <StatGrid>
        <StatCard
          label="کڕیارەکان"
          value={userCounts.CUSTOMER}
          icon={<Users className="size-6" />}
          hint={`کۆی هەژمارەکان: ${allUsers.length}`}
        />
        <StatCard
          label="وەستا و تەکنیکارەکان"
          value={userCounts.TECHNICIAN}
          icon={<HardHat className="size-6" />}
          hint={unverified ? `${unverified} چاوەڕێی پشتڕاستکردنەوەن` : `${technicians.filter((t) => t.isAvailable).length} ئێستا بەردەستن`}
        />
        <StatCard
          label="کۆی داواکارییەکان"
          value={totalBookings}
          icon={<ClipboardList className="size-6" />}
          tone="bg-violet-500/12 text-violet-600 dark:text-violet-300"
          hint={`${bookingCounts.COMPLETED} تەواوکراو · ${bookingCounts.PENDING} چاوەڕوانی`}
        />
        <StatCard
          label="داهاتی کاری تەواوکراو"
          value={totalRevenue}
          suffix="د.ع"
          icon={<Wallet className="size-6" />}
          tone="bg-emerald-500/12 text-emerald-600 dark:text-emerald-300"
          hint={`${categories.filter((c) => c.isActive).length} پسپۆڕی · ${services.filter((s) => s.isActive).length} خزمەتگوزاری`}
        />
      </StatGrid>

      <AdminPanel
        currentAdminId={user.id}
        currentUserRole={user.role}
        banners={banners}
        categories={categories}
        services={services}
        technicians={technicians}
        users={allUsers}
        bookings={bookings}
        bookingCounts={bookingCounts}
        feedbacks={feedbacks}
      />
    </div>
  );
}
