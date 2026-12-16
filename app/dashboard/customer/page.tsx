import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { DashboardWelcome } from "@/components/dashboard/dashboard-welcome";
import { RequestBoard } from "@/components/dashboard/request-board";
import { requireUser } from "@/lib/auth/session";
import { getBookingsForCustomer } from "@/lib/data/bookings";

export const metadata: Metadata = {
  title: "داشبۆردی کڕیار",
};

export default function CustomerDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <CustomerDashboard />
    </Suspense>
  );
}

async function CustomerDashboard() {
  const user = await requireUser(["CUSTOMER"], "/dashboard/customer");
  const bookings = await getBookingsForCustomer(user.id);

  return (
    <div className="grid gap-8">
      <DashboardWelcome
        user={user}
        subtitle="لێرە دەتوانیت بەدواداچوون بۆ هەموو داواکارییەکانت بکەیت."
        actions={
          <Button asChild size="lg" className="rounded-full px-6 shadow-md shadow-brand/25">
            <Link href="/book">
              <Plus />
              داواکاریی نوێ
            </Link>
          </Button>
        }
      />
      <RequestBoard bookings={bookings} perspective="customer" />
    </div>
  );
}
