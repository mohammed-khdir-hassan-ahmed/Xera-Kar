import { Suspense } from "react";
import { DashboardTopbar } from "@/components/dashboard/dashboard-topbar";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="flex min-h-dvh flex-col pb-20 md:pb-0">
      <DashboardTopbar />
      <main className="container mx-auto w-full min-w-0 flex-1 overflow-x-clip px-3 py-4 sm:px-4 sm:py-8">{children}</main>
      <Suspense fallback={null}>
        <MobileBottomNav />
      </Suspense>
    </div>
  );
}
