import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { HeaderAuth } from "@/components/layout/header-auth";
import { Logo } from "@/components/shared/logo";
import { ModeToggle } from "@/components/shared/mode-toggle";
import { getCurrentUser } from "@/lib/auth/session";

export function DashboardTopbar() {
  return (
    <header className="sticky top-0 z-40 border-b bg-card/90 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center gap-3 px-4">
        <Logo />
        <div className="ms-auto flex items-center gap-2">
          <Suspense fallback={<Skeleton className="h-10 w-40 rounded-full" />}>
            <NewBookingButton />
            <HeaderAuth />
          </Suspense>
          <ModeToggle className="dark:border-white/10 dark:bg-navy-800/85" />
        </div>
      </div>
    </header>
  );
}

async function NewBookingButton() {
  const user = await getCurrentUser();
  if (user?.role !== "CUSTOMER") return null;
  return (
    <Button asChild size="lg" className="me-1 hidden sm:inline-flex">
      <Link href="/book">
        <Plus />
        داواکاریی نوێ
      </Link>
    </Button>
  );
}
