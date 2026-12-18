"use client";

import { Ban, CheckCircle2, Link2, Loader2, Search, ShieldCheck, Trash2, X } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { UserAvatar } from "@/components/shared/user-avatar";
import { adminDeleteUserAction, adminToggleUserActiveAction, adminUpdateUserRoleAction } from "@/lib/actions/admin";
import { ROLE_LABELS } from "@/lib/constants";
import type { AdminUserRow } from "@/lib/data/admin";
import { formatDate } from "@/lib/format";
import type { UserRole } from "@/lib/types";
import { cn } from "@/lib/utils";

interface UsersManagerProps {
  users: AdminUserRow[];
  currentAdminId: string;
}

const ROLES: UserRole[] = ["CUSTOMER", "TECHNICIAN", "ADMIN"];

export function UsersManager({ users, currentAdminId }: UsersManagerProps) {
  const [roleFilter, setRoleFilter] = useState<UserRole | "ALL">("ALL");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const map: Record<UserRole, number> = { CUSTOMER: 0, TECHNICIAN: 0, ADMIN: 0, SUPER_ADMIN: 0 };
    for (const u of users) map[u.role] += 1;
    return map;
  }, [users]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.includes(q)
      );
    });
  }, [users, roleFilter, query]);

  return (
    <div className="grid gap-5">
      <div>
        <h2 className="text-lg font-bold text-foreground">بەکارهێنەران، ڕۆڵەکان و دەسەڵاتەکان</h2>
        <p className="text-xs text-muted-foreground">
          دەتوانیت ڕۆڵی هەر هەژمارێک بگۆڕیت (کڕیار، تەکنیکار، یان سوپەر ئەدمین) یان هەژمارێک بلۆک و چالاک بکەیتەوە.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: "ALL" as const, label: `هەموو (${users.length})` },
            { key: "CUSTOMER" as const, label: `${ROLE_LABELS.CUSTOMER} (${counts.CUSTOMER})` },
            { key: "TECHNICIAN" as const, label: `${ROLE_LABELS.TECHNICIAN} (${counts.TECHNICIAN})` },
            { key: "ADMIN" as const, label: `${ROLE_LABELS.ADMIN} (${counts.ADMIN})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setRoleFilter(tab.key)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold tabular-nums transition-colors",
                roleFilter === tab.key
                  ? "border-brand bg-brand text-white"
                  : "border-border/80 bg-white text-muted-foreground hover:text-foreground dark:border-white/12 dark:bg-zinc-950",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="گەڕان بە ناو، ئیمەیڵ، مۆبایل..."
            aria-label="گەڕان لە بەکارهێنەران"
            className="h-10 rounded-2xl bg-white ps-9 pe-8 dark:bg-zinc-950"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="پاککردنەوە"
              className="absolute inset-y-0 end-2.5 my-auto grid size-5 place-items-center rounded-full text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="هیچ بەکارهێنەرێک نەدۆزرایەوە" description="وشەی گەڕان یان فلتەرەکە بگۆڕە." />
      ) : (
        <>
          {/* Mobile native card list */}
          <div className="grid gap-3 md:hidden">
            {visible.map((u) => (
              <UserMobileCard key={u.id} user={u} isSelf={u.id === currentAdminId} />
            ))}
          </div>

          {/* Tablet / Desktop table */}
          <div className="hidden overflow-x-auto rounded-3xl border border-border/80 bg-white no-scrollbar md:block dark:border-white/12 dark:bg-zinc-950">
            <table className="w-full min-w-[780px] text-sm">
              <thead>
                <tr className="border-b border-border/70 text-start text-xs text-muted-foreground dark:border-white/10">
                  <th className="px-5 py-3 text-start font-medium">بەکارهێنەر</th>
                  <th className="px-4 py-3 text-start font-medium">پەیوەندی</th>
                  <th className="px-4 py-3 text-start font-medium">دۆخی هەژمار</th>
                  <th className="px-4 py-3 text-start font-medium">تۆماربوون</th>
                  <th className="px-4 py-3 text-start font-medium">ڕۆڵ</th>
                  <th className="px-5 py-3 text-end font-medium">کردار</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 dark:divide-white/8">
                {visible.map((u) => (
                  <UserRow key={u.id} user={u} isSelf={u.id === currentAdminId} />
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function UserRow({ user, isSelf }: { user: AdminUserRow; isSelf: boolean }) {
  const [rolePending, startRole] = useTransition();
  const [activePending, startActive] = useTransition();
  const [deletePending, startDelete] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleDelete = () => {
    startDelete(async () => {
      const result = await adminDeleteUserAction(user.id);
      if (result.ok) {
        toast.success(result.message);
        setConfirmOpen(false);
      } else {
        toast.error(result.message);
      }
    });
  };

  const handleRoleChange = (nextRole: string) => {
    const role = nextRole as UserRole;
    if (role === user.role) return;
    startRole(async () => {
      const result = await adminUpdateUserRoleAction({ userId: user.id, role });
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    });
  };

  const handleToggleActive = () => {
    startActive(async () => {
      const result = await adminToggleUserActiveAction({
        userId: user.id,
        isActive: !user.isActive,
      });
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    });
  };

  return (
    <tr className={cn(!user.isActive && "bg-rose-500/5 opacity-75 dark:bg-rose-500/10")}>
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-3">
          <UserAvatar
            name={user.fullName}
            src={user.avatarUrl}
            className="size-9 shrink-0"
            fallbackClassName="bg-brand text-xs text-white"
          />
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 font-bold text-foreground">
              <span className="truncate">{user.fullName}</span>
              {user.role === "ADMIN" && <ShieldCheck className="size-4 shrink-0 text-brand dark:text-[#7da0ff]" />}
              {isSelf && (
                <span className="rounded-full bg-brand/12 px-2 py-0.5 text-[10px] font-bold text-brand dark:bg-brand/25 dark:text-brand-100">
                  تۆ
                </span>
              )}
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <Link2 className="size-3" />
              {user.hasClerk ? "بەستراوە بە چوونەژوورەوە" : "چاوەڕێی یەکەم چوونەژوورەوە"}
            </p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3.5 text-muted-foreground tabular-nums">
        <div dir="ltr" className="text-end font-medium text-foreground">
          {user.phone}
        </div>
        <div dir="ltr" className="text-end text-xs">
          {user.email}
        </div>
      </td>
      <td className="px-4 py-3.5">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
            user.isActive
              ? "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
              : "bg-rose-500/12 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
          )}
        >
          <span className={cn("size-1.5 rounded-full", user.isActive ? "bg-emerald-500" : "bg-rose-500")} />
          {user.isActive ? "چالاک" : "بلۆککراو"}
        </span>
      </td>
      <td className="px-4 py-3.5 text-xs text-muted-foreground tabular-nums">{formatDate(user.createdAt)}</td>
      <td className="px-4 py-3.5">
        <Select value={user.role} onValueChange={handleRoleChange} disabled={isSelf || rolePending}>
          <SelectTrigger className="h-9! w-40 rounded-xl bg-white text-xs dark:bg-zinc-950">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            {ROLES.map((r) => (
              <SelectItem key={r} value={r}>
                {ROLE_LABELS[r]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </td>
      <td className="px-5 py-3.5 text-end">
        <div className="inline-flex items-center gap-1.5">
          <Button
            size="sm"
            variant={user.isActive ? "ghost" : "outline"}
            disabled={isSelf || activePending}
            onClick={handleToggleActive}
            className={cn(
              "h-9 rounded-xl text-xs",
              user.isActive
                ? "text-amber-600 hover:bg-amber-500/10 hover:text-amber-700 dark:text-amber-400"
                : "border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300",
            )}
          >
            {activePending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : user.isActive ? (
              <Ban className="size-3.5" />
            ) : (
              <CheckCircle2 className="size-3.5" />
            )}
            {user.isActive ? "بلۆککردن" : "چالاککردنەوە"}
          </Button>
          <Button
            size="icon-sm"
            variant="ghost"
            disabled={isSelf || deletePending}
            onClick={() => setConfirmOpen(true)}
            aria-label="سڕینەوەی هەژمار"
            className="rounded-xl text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400"
          >
            {deletePending ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
          </Button>
          <ConfirmDeleteDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title={`سڕینەوەی «${user.fullName}»`}
            description="ئایا دڵنیایت دەتەوێت ئەم هەژمارە بە تەواوی بسڕیتەوە؟ ئەم کارە ناگەڕێتەوە."
            pending={deletePending}
            onConfirm={handleDelete}
          />
        </div>
      </td>
    </tr>
  );
}

function UserMobileCard({ user, isSelf }: { user: AdminUserRow; isSelf: boolean }) {
  const [rolePending, startRole] = useTransition();
  const [activePending, startActive] = useTransition();
  const [deletePending, startDelete] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleDelete = () => {
    startDelete(async () => {
      const result = await adminDeleteUserAction(user.id);
      if (result.ok) {
        toast.success(result.message);
        setConfirmOpen(false);
      } else {
        toast.error(result.message);
      }
    });
  };

  const handleRoleChange = (nextRole: string) => {
    const role = nextRole as UserRole;
    if (role === user.role) return;
    startRole(async () => {
      const result = await adminUpdateUserRoleAction({ userId: user.id, role });
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    });
  };

  const handleToggleActive = () => {
    startActive(async () => {
      const result = await adminToggleUserActiveAction({
        userId: user.id,
        isActive: !user.isActive,
      });
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    });
  };

  return (
    <div
      className={cn(
        "grid gap-3 rounded-3xl border border-border/80 bg-white p-4 dark:border-white/12 dark:bg-zinc-950",
        !user.isActive && "border-rose-500/30 bg-rose-500/5 opacity-80 dark:bg-rose-500/10",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar
            name={user.fullName}
            src={user.avatarUrl}
            className="size-11 shrink-0"
            fallbackClassName="bg-brand text-xs text-white"
          />
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 font-bold text-foreground">
              <span className="truncate">{user.fullName}</span>
              {user.role === "ADMIN" && <ShieldCheck className="size-4 shrink-0 text-brand dark:text-[#7da0ff]" />}
              {isSelf && (
                <span className="rounded-full bg-brand/12 px-2 py-0.5 text-[10px] font-bold text-brand dark:bg-brand/25 dark:text-brand-100">
                  تۆ
                </span>
              )}
            </p>
            <p dir="ltr" className="truncate text-start text-xs text-muted-foreground">
              {user.email}
            </p>
          </div>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
            user.isActive
              ? "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
              : "bg-rose-500/12 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
          )}
        >
          {user.isActive ? "چالاک" : "بلۆککراو"}
        </span>
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
        <span dir="ltr" className="font-medium text-foreground">{user.phone}</span>
        <span>{formatDate(user.createdAt)}</span>
      </div>

      <div className="flex items-center gap-2 border-t border-border/60 pt-3 dark:border-white/10">
        <Select value={user.role} onValueChange={handleRoleChange} disabled={isSelf || rolePending}>
          <SelectTrigger className="h-9! flex-1 rounded-xl bg-white text-xs dark:bg-zinc-950">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            {ROLES.map((r) => (
              <SelectItem key={r} value={r}>
                {ROLE_LABELS[r]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          size="sm"
          variant={user.isActive ? "ghost" : "outline"}
          disabled={isSelf || activePending}
          onClick={handleToggleActive}
          className={cn(
            "h-9 shrink-0 rounded-xl text-xs",
            user.isActive
              ? "text-amber-600 hover:bg-amber-500/10 hover:text-amber-700 dark:text-amber-400"
              : "border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300",
          )}
        >
          {activePending ? <Loader2 className="size-3.5 animate-spin" /> : user.isActive ? <Ban className="size-3.5" /> : <CheckCircle2 className="size-3.5" />}
          {user.isActive ? "بلۆک" : "چالاک"}
        </Button>
        <Button
          size="icon-sm"
          variant="ghost"
          disabled={isSelf || deletePending}
          onClick={() => setConfirmOpen(true)}
          aria-label="سڕینەوەی هەژمار"
          className="shrink-0 rounded-xl text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400"
        >
          {deletePending ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
        </Button>
        <ConfirmDeleteDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title={`سڕینەوەی «${user.fullName}»`}
          description="ئایا دڵنیایت دەتەوێت ئەم هەژمارە بە تەواوی بسڕیتەوە؟ ئەم کارە ناگەڕێتەوە."
          pending={deletePending}
          onConfirm={handleDelete}
        />
      </div>
    </div>
  );
}
