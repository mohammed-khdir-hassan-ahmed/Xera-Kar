"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Home, UserRound, Wrench, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const LEFT_ITEMS = [
  { href: "/", label: "سەرەکی", icon: Home },
  { href: "/technicians", label: "وەستاکان", icon: Wrench },
];

const RIGHT_ITEMS = [
  { href: "/dashboard", label: "داواکاری", icon: ClipboardList },
  { href: "/login", label: "هەژمار", icon: UserRound },
];

/** Native app-style bottom navigation bar for mobile screens (md:hidden). */
export function MobileBottomNav() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav
      aria-label="ناڤیگەیشنی خوارەوەی مۆبایل"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-white/95 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgb(0_0_0/0.05)] backdrop-blur-xl md:hidden dark:border-white/12 dark:bg-black/95 dark:shadow-[0_-6px_24px_rgb(0_0_0/0.5)]"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-end">
        {LEFT_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-semibold transition-colors",
                active ? "text-brand dark:text-[#7da0ff]" : "text-muted-foreground",
              )}
            >
              <Icon className={cn("size-5", active && "stroke-[2.4]")} />
              <span>{item.label}</span>
            </Link>
          );
        })}

        {/* Elevated Center Quick Book Action Button */}
        <Link
          href="/book"
          aria-label="داواکردنی خێرا"
          className="group -mt-6 flex flex-col items-center justify-center gap-1"
        >
          <span
            className={cn(
              "grid size-13 place-items-center rounded-2xl bg-brand text-white shadow-lg shadow-brand/35 ring-4 ring-white transition-transform active:scale-95 dark:ring-black",
              isActive("/book") && "scale-105",
            )}
          >
            <Zap className="size-6 fill-white" />
          </span>
          <span className="text-[11px] font-bold text-brand dark:text-[#7da0ff]">داواکردن</span>
        </Link>

        {RIGHT_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-semibold transition-colors",
                active ? "text-brand dark:text-[#7da0ff]" : "text-muted-foreground",
              )}
            >
              <Icon className={cn("size-5", active && "stroke-[2.4]")} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
