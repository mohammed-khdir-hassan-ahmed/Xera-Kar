"use client";

import Link from "next/link";
import { CalendarPlus, ChevronDown, LayoutDashboard, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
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
        <Button
          variant="outline"
          className="h-10 gap-2 rounded-full border-border/80 bg-card/85 ps-1.5 pe-3 shadow-xs backdrop-blur-md hover:border-brand/40 dark:border-white/10 dark:bg-navy-800/85"
          aria-label="مێنیوی هەژمار"
        >
          <UserAvatar name={user.fullName} src={user.avatarUrl} className="size-7" fallbackClassName="text-xs" />
          <span className="hidden max-w-28 truncate text-sm font-medium text-foreground sm:inline">{user.fullName}</span>
          <ChevronDown className="size-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="grid gap-0.5 py-2">
          <span className="font-bold text-foreground">{user.fullName}</span>
          <span dir="ltr" className="text-end text-xs font-normal text-muted-foreground">
            {user.email}
          </span>
          <span className="mt-1 w-fit rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-medium text-brand dark:bg-brand/20 dark:text-brand-100">
            {ROLE_LABELS[user.role]}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={dashboardPathFor(user.role)}>
            <LayoutDashboard />
            داشبۆرد
          </Link>
        </DropdownMenuItem>
        {user.role === "CUSTOMER" && (
          <DropdownMenuItem asChild>
            <Link href="/book">
              <CalendarPlus />
              داواکاریی نوێ
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <SignOutButton redirectUrl="/">
          <DropdownMenuItem variant="destructive">
            <LogOut className="rtl:-scale-x-100" />
            چوونەدەرەوە
          </DropdownMenuItem>
        </SignOutButton>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
