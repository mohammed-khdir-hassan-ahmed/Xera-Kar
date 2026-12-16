"use client";

import Link from "next/link";
import { CalendarPlus, LayoutDashboard, LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/shared/user-avatar";
import { SignOutButton } from "@clerk/nextjs";
import { dashboardPathFor, ROLE_LABELS } from "@/lib/constants";
import type { SessionUser } from "@/lib/types";

export function UserMenu({ user }: { user: SessionUser }) {
  return (
    <DropdownMenu dir="rtl">
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="مێنیوی هەژمار"
          className="relative grid size-10 shrink-0 place-items-center rounded-full border border-border/80 bg-white p-0.5 shadow-xs transition-all hover:border-brand/50 hover:ring-4 hover:ring-brand/10 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none dark:border-white/15 dark:bg-zinc-950"
        >
          <UserAvatar name={user.fullName} src={user.avatarUrl} className="size-full" fallbackClassName="text-xs" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-2xl p-1.5">
        <DropdownMenuLabel className="flex items-center gap-3 px-2.5 py-2">
          <UserAvatar name={user.fullName} src={user.avatarUrl} className="size-10 shrink-0" fallbackClassName="text-xs" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-foreground">{user.fullName}</p>
            <p dir="ltr" className="truncate text-end text-xs font-normal text-muted-foreground">
              {user.email}
            </p>
            <span className="mt-1 inline-block rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand dark:bg-brand/25 dark:text-brand-100">
              {ROLE_LABELS[user.role]}
            </span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="rounded-xl py-2">
          <Link href={dashboardPathFor(user.role)}>
            <LayoutDashboard />
            داشبۆرد
          </Link>
        </DropdownMenuItem>
        {user.role === "CUSTOMER" && (
          <DropdownMenuItem asChild className="rounded-xl py-2">
            <Link href="/book">
              <CalendarPlus />
              داواکاریی نوێ
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <SignOutButton redirectUrl="/">
          <DropdownMenuItem variant="destructive" className="rounded-xl py-2">
            <LogOut className="rtl:-scale-x-100" />
            چوونەدەرەوە
          </DropdownMenuItem>
        </SignOutButton>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
