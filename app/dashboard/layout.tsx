import { DashboardTopbar } from "@/components/dashboard/dashboard-topbar";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <>
      <DashboardTopbar />
      <main className="container mx-auto w-full min-w-0 flex-1 overflow-x-clip px-3 py-4 sm:px-4 sm:py-8">{children}</main>
    </>
  );
}
