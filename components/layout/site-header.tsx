import Link from "next/link";
import { Suspense } from "react";
import { Globe } from "lucide-react";
import { HeaderAuth } from "@/components/layout/header-auth";
import { MobileNav } from "@/components/layout/mobile-nav";
import { MAIN_NAV } from "@/components/layout/nav-config";
import { NavLinks } from "@/components/layout/nav-links";
import { LogoMark } from "@/components/shared/logo";
import { ModeToggle } from "@/components/shared/mode-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import { APP_NAME } from "@/lib/constants";

/**
 * Modern floating capsule navigation bar (matching the pill-nav aesthetic):
 * - Circular brand mark badge + brand name on the start side
 * - Frosted capsule container in the center with an animated brand-blue active pill
 * - Detached rounded pills on the end side: KU language badge, Auth / Profile, and shadcn ModeToggle
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 w-full py-3.5">
      <div className="container mx-auto flex items-center justify-between gap-3 px-4">
        {/* Start: circular logo emblem + title */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            aria-label={APP_NAME}
            className="group inline-flex items-center gap-2.5 focus-visible:outline-none"
          >
            <span className="grid size-11 place-items-center rounded-full border border-border/80 bg-card/90 text-foreground shadow-sm backdrop-blur-md transition-all duration-300 group-hover:border-brand/40 group-hover:text-brand dark:bg-navy-800/90 dark:text-white">
              <LogoMark size={22} className="transition-transform duration-300 group-hover:-rotate-6" />
            </span>
            <span className="hidden text-lg font-bold tracking-tight text-foreground sm:inline lg:text-xl">
              {APP_NAME}
            </span>
          </Link>
        </div>

        {/* Center: frosted pill capsule navigation */}
        <div className="hidden md:flex">
          <NavLinks
            pill
            items={MAIN_NAV}
            className="flex items-center gap-1 rounded-full border border-border/80 bg-card/80 p-1.5 shadow-sm shadow-navy/5 backdrop-blur-xl dark:border-white/10 dark:bg-navy-800/80 dark:shadow-black/30"
            linkClassName="rounded-full px-5 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
            activeClassName="text-white hover:text-white"
          />
        </div>

        {/* End: detached action pills (KU badge + Auth + shadcn ModeToggle + Mobile menu) */}
        <div className="flex items-center gap-2">
          <span
            title="زمانی کوردی"
            className="hidden h-10 items-center gap-1.5 rounded-full border border-border/80 bg-card/85 px-3.5 text-xs font-bold tracking-wider text-foreground shadow-xs backdrop-blur-md lg:inline-flex dark:border-white/10 dark:bg-navy-800/85"
          >
            <Globe className="size-3.5 text-brand" />
            <span dir="ltr">KU</span>
          </span>

          <Suspense fallback={<Skeleton className="hidden h-10 w-32 rounded-full sm:block" />}>
            <HeaderAuth />
          </Suspense>

          <ModeToggle className="dark:border-white/10 dark:bg-navy-800/85" />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
