import Link from "next/link";
import { Suspense } from "react";
import { HeaderAuth } from "@/components/layout/header-auth";
import { MobileNavServer } from "@/components/layout/mobile-nav-server";
import { MAIN_NAV } from "@/components/layout/nav-config";
import { NavLinks } from "@/components/layout/nav-links";
import { LogoMark } from "@/components/shared/logo";
import { ModeToggle } from "@/components/shared/mode-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import { APP_NAME } from "@/lib/constants";

/**
 * Clean, minimal floating capsule navigation bar:
 * - Start: circular logo mark + brand name
 * - Center: frosted capsule nav with animated brand-blue active pill
 * - End: clean circular icon buttons (Notifications + ModeToggle + Avatar / Sign-in)
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 w-full py-2.5 sm:py-3.5">
      <div className="container mx-auto flex items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4">
        {/* Start: circular logo emblem + title */}
        <Link
          href="/"
          aria-label={APP_NAME}
          className="group inline-flex items-center gap-2.5 focus-visible:outline-none"
        >
          <span className="grid size-10 place-items-center rounded-full border border-border/80 bg-white/95 text-foreground shadow-xs backdrop-blur-md transition-all duration-300 group-hover:border-brand/40 group-hover:text-brand dark:border-white/15 dark:bg-zinc-950/90 dark:text-white">
            <LogoMark size={20} className="transition-transform duration-300 group-hover:-rotate-6" />
          </span>
          <span className="hidden text-lg font-bold tracking-tight text-foreground sm:inline lg:text-xl">
            {APP_NAME}
          </span>
        </Link>

        {/* Center: frosted pill capsule navigation */}
        <div className="hidden md:flex">
          <Suspense fallback={<Skeleton className="h-11 w-80 rounded-full" />}>
            <NavLinks
              pill
              items={MAIN_NAV}
              className="flex items-center gap-1 rounded-full border border-border/80 bg-white/90 p-1.5 shadow-sm shadow-black/5 backdrop-blur-xl dark:border-white/12 dark:bg-zinc-950/90 dark:shadow-black/50"
              linkClassName="rounded-full px-5 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
              activeClassName="text-white hover:text-white"
            />
          </Suspense>
        </div>

        {/* End: minimal circular controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <ModeToggle className="bg-white/90 dark:border-white/12 dark:bg-zinc-950/90" />

          <Suspense fallback={<Skeleton className="size-10 rounded-full" />}>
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
