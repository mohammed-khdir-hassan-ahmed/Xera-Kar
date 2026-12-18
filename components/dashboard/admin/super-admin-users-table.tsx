"use client";

import { Loader2, ShieldAlert, ShieldCheck, ShieldOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/shared/user-avatar";
import { ROLE_LABELS } from "@/lib/constants";
import type { AdminUserRow } from "@/lib/data/admin";
import { formatDate } from "@/lib/format";
import type { UserRole } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SuperAdminUsersTableProps {
  users: AdminUserRow[];
  currentUserId: string;
  currentUserRole: UserRole;
}

const ROLE_BADGE_STYLE: Record<UserRole, string> = {
  SUPER_ADMIN: "border-brand/40 bg-brand text-white",
  ADMIN: "border-violet-500/40 bg-violet-500/12 text-violet-700 dark:text-violet-300",
  TECHNICIAN: "border-sky-500/40 bg-sky-500/12 text-sky-700 dark:text-sky-300",
  CUSTOMER: "border-border bg-muted text-muted-foreground",
};

export function SuperAdminUsersTable({ users, currentUserId, currentUserRole }: SuperAdminUsersTableProps) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const isSuperAdmin = currentUserRole === "SUPER_ADMIN";

  const changeRole = async (userId: string, nextRole: "ADMIN" | "CUSTOMER") => {
    setBusyId(userId);
    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
      if (res.ok && data?.ok) {
        toast.success(data.message ?? "ڕۆڵەکە گۆڕدرا");
        router.refresh();
      } else {
        toast.error(data?.message ?? "نەتوانرا ڕۆڵەکە بگۆڕدرێت");
      }
    } catch {
      toast.error("هەڵەی پەیوەندی ڕوویدا");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="grid gap-4">
      {!isSuperAdmin && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs font-semibold text-amber-800 dark:text-amber-200">
          <ShieldAlert className="size-4 shrink-0" />
          تۆ وەک ئەدمینی ئاسایی چوویتە ژوورەوە؛ تەنها سوپەر ئەدمین (SUPER_ADMIN) دەتوانێت کەسێک بکاتە ئەدمین یان لایبدات.
        </div>
      )}

      <div className="overflow-x-auto rounded-3xl border border-border/80 bg-white no-scrollbar dark:border-white/12 dark:bg-zinc-950">
        <table className="w-full min-w-[700px] text-sm">
          <thead>
            <tr className="border-b border-border/70 text-start text-xs text-muted-foreground dark:border-white/10">
              <th className="px-5 py-3.5 text-start font-semibold">بەکارهێنەر</th>
              <th className="px-4 py-3.5 text-start font-semibold">مۆبایل</th>
              <th className="px-4 py-3.5 text-start font-semibold">ڕۆڵ</th>
              <th className="px-4 py-3.5 text-start font-semibold">تۆماربوون</th>
              {isSuperAdmin && <th className="px-5 py-3.5 text-end font-semibold">بەڕێوەبردنی ئەدمینی</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60 dark:divide-white/8">
            {users.map((u) => {
              const isSelf = u.id === currentUserId;
              const isBusy = busyId === u.id;
              return (
                <tr key={u.id}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        name={u.fullName}
                        src={u.avatarUrl}
                        className="size-9 shrink-0"
                        fallbackClassName="bg-brand text-xs text-white"
                      />
                      <div className="min-w-0">
                        <p className="inline-flex items-center gap-1.5 font-bold text-foreground">
                          <span className="truncate">{u.fullName}</span>
                          {isSelf && (
                            <span className="rounded-full bg-brand/12 px-2 py-0.5 text-[10px] font-bold text-brand dark:bg-brand/25 dark:text-[#7da0ff]">
                              تۆ
                            </span>
                          )}
                        </p>
                        <p dir="ltr" className="truncate text-start text-xs text-muted-foreground">
                          {u.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-foreground tabular-nums">
                    <span dir="ltr">{u.phone}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant="outline" className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-bold", ROLE_BADGE_STYLE[u.role])}>
                      {ROLE_LABELS[u.role]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-muted-foreground tabular-nums">{formatDate(u.createdAt)}</td>
                  {isSuperAdmin && (
                    <td className="px-5 py-3.5 text-end">
                      {isSelf || u.role === "SUPER_ADMIN" ? (
                        <span className="text-xs text-muted-foreground">—</span>
                      ) : u.role === "ADMIN" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => changeRole(u.id, "CUSTOMER")}
                          className="h-9 rounded-xl border-rose-500/35 text-xs font-semibold text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400"
                        >
                          {isBusy ? <Loader2 className="size-3.5 animate-spin" /> : <ShieldOff className="size-3.5" />}
                          لادان لە ئەدمینی
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          disabled={isBusy}
                          onClick={() => changeRole(u.id, "ADMIN")}
                          className="h-9 rounded-xl text-xs font-bold"
                        >
                          {isBusy ? <Loader2 className="size-3.5 animate-spin" /> : <ShieldCheck className="size-3.5" />}
                          کردن بە ئەدمین
                        </Button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
