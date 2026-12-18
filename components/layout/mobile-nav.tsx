"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import { ChevronUp, LayoutDashboard, LogOut, Menu, Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { MAIN_NAV } from "@/components/layout/nav-config";
import { NavLinks } from "@/components/layout/nav-links";
import { Logo } from "@/components/shared/logo";
import { UserAvatar } from "@/components/shared/user-avatar";
import { dashboardPathFor, ROLE_LABELS } from "@/lib/constants";
import type { SessionUser } from "@/lib/types";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  user?: SessionUser | null;
}

const THEME_ICONS = [
  { value: "system", label: "سیستەم", icon: Monitor },
  { value: "light", label: "ڕووناک", icon: Sun },
  { value: "dark", label: "تاریک", icon: Moon },
] as const;

export function MobileNav({ user }: MobileNavProps) {
  const router = useRouter();
  const clerk = useClerk();
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setAccountOpen(false);
  };

  const handleLogout = async () => {
    handleOpenChange(false);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    await clerk.signOut().catch(() => null);
    toast.success("بە سەرکەوتوویی چوویتە دەرەوە");
    router.push("/");
    router.refresh();
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="size-10 rounded-full border-border/80 bg-white/90 shadow-xs backdrop-blur-md md:hidden dark:border-white/12 dark:bg-zinc-950/90"
          aria-label="کردنەوەی مێنیو"
        >
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>

      {/* In RTL the menu slides in from the right (start) edge */}
      <SheetContent
        side="right"
        className="flex w-[min(84vw,315px)] flex-col gap-0 border-s border-border/80 bg-white p-0 dark:border-white/12 dark:bg-black"
      >
        <SheetHeader className="border-b border-border/70 px-5 py-4 dark:border-white/10">
          <SheetTitle className="text-start">
            <Logo />
          </SheetTitle>
          <SheetDescription className="sr-only">مێنیوی گەڕان لە بەشەکانی خێراکار</SheetDescription>
        </SheetHeader>

        {/* Clean nav links */}
        <NavLinks
          items={MAIN_NAV}
          onNavigate={() => handleOpenChange(false)}
          className="grid gap-1.5 p-4"
          linkClassName="flex h-11 items-center rounded-2xl px-4 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground dark:hover:bg-zinc-900"
          activeClassName="bg-brand text-white shadow-sm shadow-brand/25 hover:bg-brand hover:text-white"
        />

        {/* Bottom section: Theme switcher always visible + collapsible Account menu on avatar tap */}
        <div className="mt-auto border-t border-border/70 dark:border-white/10">
          {/* Always visible Theme row */}
          <div className="flex items-center justify-between px-5 py-3.5">
            <span className="text-xs font-semibold text-muted-foreground">دۆخی ڕەنگ</span>
            <div className="inline-flex items-center gap-0.5 rounded-full border border-border/80 bg-muted/50 p-1 dark:border-white/15 dark:bg-zinc-950">
              {THEME_ICONS.map((opt) => {
                const Icon = opt.icon;
                const active = theme === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-label={opt.label}
                    onClick={() => setTheme(opt.value)}
                    className={cn(
                      "grid size-7 place-items-center rounded-full transition-all",
                      active
                        ? "bg-brand text-white shadow-xs"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="size-3.5" />
                  </button>
                );
              })}
            </div>
          </div>

          {user ? (
            <div className="border-t border-border/70 dark:border-white/10">
              {accountOpen && (
                <div className="grid gap-1 border-b border-border/70 bg-muted/30 p-3 dark:border-white/10 dark:bg-zinc-950">
                  <div className="px-2 pb-1.5">
                    <p dir="ltr" className="truncate text-end text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    href={dashboardPathFor(user.role)}
                    onClick={() => handleOpenChange(false)}
                    className="flex h-10 items-center justify-between rounded-xl px-3 text-sm font-semibold text-foreground transition-colors hover:bg-background dark:hover:bg-zinc-900"
                  >
                    <span>داشبۆرد</span>
                    <LayoutDashboard className="size-4 text-brand dark:text-[#7da0ff]" />
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex h-10 w-full items-center justify-between rounded-xl px-3 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-500/10 dark:text-rose-400"
                  >
                    <span>چوونەدەرەوە</span>
                    <LogOut className="size-4 rtl:-scale-x-100" />
                  </button>
                </div>
              )}

              {/* Compact Avatar + Name trigger */}
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                aria-expanded={accountOpen}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-start transition-colors hover:bg-muted/50 dark:hover:bg-zinc-900"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="relative shrink-0">
                    <UserAvatar
                      name={user.fullName}
                      src={user.avatarUrl}
                      className="size-10 ring-2 ring-brand/25"
                      fallbackClassName="bg-brand text-xs font-bold text-white"
                    />
                    <span
                      className="absolute -bottom-0.5 -end-0.5 size-3 rounded-full border-2 border-white bg-emerald-500 dark:border-black"
                      aria-hidden
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-foreground">{user.fullName}</span>
                    <span className="block text-[11px] font-medium text-brand dark:text-[#7da0ff]">
                      {ROLE_LABELS[user.role]}
                    </span>
                  </span>
                </span>
                <ChevronUp
                  className={cn("size-4 shrink-0 text-muted-foreground transition-transform", accountOpen && "rotate-180")}
                />
              </button>
            </div>
          ) : (
            <div className="border-t border-border/70 p-4 dark:border-white/10">
              <Button asChild size="lg" className="w-full rounded-full" onClick={() => handleOpenChange(false)}>
                <Link href="/login">چوونەژوورەوە</Link>
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
