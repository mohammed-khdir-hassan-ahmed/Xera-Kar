import { DashboardTopbar } from "@/components/dashboard/dashboard-topbar";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <>
      <DashboardTopbar />
      <main className="container mx-auto flex-1 px-4 py-8">{children}</main>
    </>
  );
}
