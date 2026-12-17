import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { HeaderAuth } from "@/components/layout/header-auth";
import { MobileNavServer } from "@/components/layout/mobile-nav-server";
import { MAIN_NAV } from "@/components/layout/nav-config";
import { NavLinks } from "@/components/layout/nav-links";
import { LogoMark } from "@/components/shared/logo";
import { ModeToggle } from "@/components/shared/mode-toggle";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth/session";
import { APP_NAME } from "@/lib/constants";

/** Matching floating capsule header for all Dashboard pages. */
export function DashboardTopbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-white/90 py-2.5 backdrop-blur-xl sm:py-3 dark:border-white/10 dark:bg-black/90">
      <div className="container mx-auto flex items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4">
        <Link href="/" aria-label={APP_NAME} className="group inline-flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-full border border-border/80 bg-white text-foreground shadow-xs transition-all group-hover:border-brand/40 group-hover:text-brand dark:border-white/15 dark:bg-zinc-950 dark:text-white">
            <LogoMark size={20} className="transition-transform duration-300 group-hover:-rotate-6" />
          </span>
          <span className="hidden text-lg font-bold text-foreground sm:inline">{APP_NAME}</span>
        </Link>

        <div className="hidden md:flex">
          <NavLinks
            pill
            items={MAIN_NAV}
            className="flex items-center gap-1 rounded-full border border-border/80 bg-muted/50 p-1 dark:border-white/12 dark:bg-zinc-950"
            linkClassName="rounded-full px-4 py-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
            activeClassName="text-white hover:text-white"
          />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <ModeToggle className="bg-white dark:border-white/12 dark:bg-zinc-950" />
          <Suspense fallback={<Skeleton className="size-10 rounded-full" />}>
            <NewBookingButton />
            <HeaderAuth />
          </Suspense>
          <Suspense fallback={<Skeleton className="size-10 rounded-full md:hidden" />}>
            <MobileNavServer />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function NewBookingButton() {
  const user = await getCurrentUser();
  if (user?.role !== "CUSTOMER") return null;
  return (
    <Button asChild className="hidden h-10 rounded-full px-4 shadow-sm shadow-brand/20 sm:inline-flex">
      <Link href="/book">
        <Plus />
        داواکاریی نوێ
      </Link>
    </Button>
  );
}
