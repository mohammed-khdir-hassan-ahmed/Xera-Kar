import { Suspense } from "react";
import { redirect } from "next/navigation";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { requireUser } from "@/lib/auth/session";
import { dashboardPathFor } from "@/lib/constants";

export default function DashboardIndexPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <RoleRedirect />
    </Suspense>
  );
}

/** Sends each user to their own dashboard (or to /login). */
async function RoleRedirect(): Promise<null> {
  const user = await requireUser(undefined, "/dashboard");
  redirect(dashboardPathFor(user.role));
}
