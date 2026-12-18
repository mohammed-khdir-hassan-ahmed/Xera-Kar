import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { SuperAdminUsersTable } from "@/components/dashboard/admin/super-admin-users-table";
import { requireUser } from "@/lib/auth/session";
import { getAllUsersForAdmin } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "بەڕێوەبردنی بەکارهێنەران و ئەدمینەکان",
};

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AdminUsersContent />
    </Suspense>
  );
}

async function AdminUsersContent() {
  const currentUser = await requireUser(["ADMIN", "SUPER_ADMIN"], "/dashboard/admin/users");
  const users = await getAllUsersForAdmin();

  return (
    <div className="grid min-w-0 gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/admin"
            className="grid size-10 shrink-0 place-items-center rounded-full border border-border/80 bg-white text-foreground transition-colors hover:border-brand/40 hover:text-brand dark:border-white/12 dark:bg-zinc-950"
            aria-label="گەڕانەوە بۆ پانێڵی ئەدمین"
          >
            <ArrowRight className="size-4.5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-foreground sm:text-2xl">بەڕێوەبردنی بەکارهێنەران و ئەدمینەکان</h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              بینینی هەموو هەژمارەکان و دیاریکردنی ئەدمین تەنها لەلایەن سوپەر ئەدمینەوە.
            </p>
          </div>
        </div>
      </div>

      <SuperAdminUsersTable users={users} currentUserId={currentUser.id} currentUserRole={currentUser.role} />
    </div>
  );
}
