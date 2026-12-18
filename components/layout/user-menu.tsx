"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import { CalendarPlus, ChevronLeft, LayoutDashboard, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/shared/user-avatar";
import { dashboardPathFor, isAdminRole, ROLE_LABELS } from "@/lib/constants";
import type { SessionUser } from "@/lib/types";

export function UserMenu({ user }: { user: SessionUser }) {
  const router = useRouter();
  const clerk = useClerk();
  const dashboardSubtitle =
    isAdminRole(user.role)
      ? "پانێڵی بەڕێوەبردنی تەواوی سیستەم"
      : user.role === "TECHNICIAN"
        ? "داواکاری و کارەکانی من"
        : "بەدواداچوونی داواکارییەکانم";

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    await clerk.signOut().catch(() => null);
    toast.success("بە سەرکەوتوویی چوویتە دەرەوە");
    router.push("/");
    router.refresh();
  };

  return (
    <DropdownMenu dir="rtl" modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="مێنیوی هەژمار"
          className="relative grid size-10 shrink-0 place-items-center rounded-full border border-border/80 bg-white p-0.5 shadow-xs transition-all hover:border-brand/50 hover:ring-4 hover:ring-brand/10 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none dark:border-white/15 dark:bg-zinc-950"
        >
          <UserAvatar name={user.fullName} src={user.avatarUrl} className="size-full" fallbackClassName="text-xs" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-72 rounded-3xl border border-border/80 bg-white/95 p-2 shadow-2xl shadow-black/10 backdrop-blur-xl dark:border-white/12 dark:bg-zinc-950/95 dark:shadow-black/80"
      >
        {/* Account identity card */}
        <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-muted/45 p-3 dark:border-white/8 dark:bg-zinc-900/75">
          <div className="relative shrink-0">
            <UserAvatar
              name={user.fullName}
              src={user.avatarUrl}
              className="size-11 ring-2 ring-brand/25"
              fallbackClassName="bg-brand text-xs font-bold text-white"
            />
            <span
              className="absolute -bottom-0.5 -end-0.5 size-3 rounded-full border-2 border-white bg-emerald-500 dark:border-zinc-900"
              aria-hidden
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-foreground">{user.fullName}</p>
            <p dir="ltr" className="truncate text-end text-[11px] text-muted-foreground">
              {user.email}
            </p>
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-brand/12 px-2 py-0.5 text-[10px] font-bold text-brand dark:bg-brand/25 dark:text-[#7da0ff]">
              {user.role === "ADMIN" && <ShieldCheck className="size-3" />}
              {ROLE_LABELS[user.role]}
            </span>
          </div>
        </div>

        <div className="mt-2 grid gap-1">
          <DropdownMenuItem
            asChild
            className="group flex cursor-pointer items-center gap-3 rounded-2xl px-2.5 py-2.5 focus:bg-muted/70 dark:focus:bg-zinc-900"
          >
            <Link href={dashboardPathFor(user.role)}>
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand transition-colors group-hover:bg-brand group-hover:text-white dark:bg-brand/20 dark:text-[#7da0ff]">
                <LayoutDashboard className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-foreground">داشبۆرد</span>
                <span className="block truncate text-[11px] text-muted-foreground">{dashboardSubtitle}</span>
              </span>
              <ChevronLeft className="size-4 shrink-0 text-muted-foreground/60 transition-transform group-hover:-translate-x-0.5" />
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem
            asChild
            className="group flex cursor-pointer items-center gap-3 rounded-2xl px-2.5 py-2.5 focus:bg-muted/70 dark:focus:bg-zinc-900"
          >
            <Link href="/dashboard/profile">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-sky-500/12 text-sky-600 transition-colors group-hover:bg-sky-600 group-hover:text-white dark:bg-sky-500/20 dark:text-sky-300">
                <UserRound className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-foreground">پڕۆفایلی من</span>
                <span className="block truncate text-[11px] text-muted-foreground">گۆڕینی وێنە، ناو و زانیارییەکان</span>
              </span>
              <ChevronLeft className="size-4 shrink-0 text-muted-foreground/60 transition-transform group-hover:-translate-x-0.5" />
            </Link>
          </DropdownMenuItem>

          {user.role === "CUSTOMER" && (
            <DropdownMenuItem
              asChild
              className="group flex cursor-pointer items-center gap-3 rounded-2xl px-2.5 py-2.5 focus:bg-muted/70 dark:focus:bg-zinc-900"
            >
              <Link href="/book">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-500/12 text-emerald-600 transition-colors group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-500/20 dark:text-emerald-300">
                  <CalendarPlus className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-foreground">داواکاریی نوێ</span>
                  <span className="block truncate text-[11px] text-muted-foreground">ناردنی داواکاری بۆ وەستا</span>
                </span>
                <ChevronLeft className="size-4 shrink-0 text-muted-foreground/60 transition-transform group-hover:-translate-x-0.5" />
              </Link>
            </DropdownMenuItem>
          )}
        </div>

        <DropdownMenuSeparator className="my-2 bg-border/70 dark:bg-white/10" />

        <DropdownMenuItem
          variant="destructive"
          onSelect={handleLogout}
          className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl px-2.5 py-2.5 text-rose-600 focus:bg-rose-500/10 focus:text-rose-600 dark:text-rose-400 dark:focus:bg-rose-500/15 dark:focus:text-rose-300"
        >
          <span className="flex items-center gap-2.5">
            <UserAvatar
              name={user.fullName}
              src={user.avatarUrl}
              className="size-8 ring-1 ring-rose-500/30"
              fallbackClassName="bg-brand text-[11px] font-bold text-white"
            />
            <span className="text-sm font-semibold">چوونەدەرەوە</span>
          </span>
          <LogOut className="size-4 rtl:-scale-x-100" />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
