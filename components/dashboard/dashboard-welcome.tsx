import { HardHat, ShieldCheck, UserRound } from "lucide-react";
import { UserAvatar } from "@/components/shared/user-avatar";
import { ROLE_LABELS } from "@/lib/constants";
import type { SessionUser } from "@/lib/types";

interface DashboardWelcomeProps {
  user: SessionUser;
  subtitle: string;
  /** End-aligned controls (buttons, toggles …). */
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

export function DashboardWelcome({ user, subtitle, actions, children }: DashboardWelcomeProps) {
  const firstName = user.fullName.split(" ")[0];
  const RoleIcon = user.role === "ADMIN" ? ShieldCheck : user.role === "TECHNICIAN" ? HardHat : UserRound;

  return (
    <section className="relative isolate overflow-hidden rounded-3xl border border-border/80 bg-white p-4 shadow-xs sm:p-7 dark:border-white/12 dark:bg-zinc-950">
      {/* Subtle brand wash + decorative dot pattern on the end side */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-l from-brand/[0.06] via-transparent to-transparent dark:from-brand/[0.16]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 end-0 -z-10 hidden w-1/2 opacity-40 [mask-image:radial-gradient(ellipse_at_left,black_30%,transparent_80%)] sm:block dark:opacity-20"
        style={{
          backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      <div className="flex flex-col gap-3.5 sm:gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="relative shrink-0">
            <UserAvatar
              name={user.fullName}
              src={user.avatarUrl}
              className="size-13 ring-3 ring-brand/15 shadow-sm sm:size-16 sm:ring-4 dark:ring-brand/30"
              fallbackClassName="bg-brand text-base font-bold text-white sm:text-lg"
            />
            <span
              className="absolute bottom-0 end-0 size-3 rounded-full border-2 border-white bg-emerald-500 sm:bottom-0.5 sm:end-0.5 sm:size-3.5 dark:border-zinc-950"
              aria-hidden
            />
          </div>
          <div className="min-w-0 space-y-0.5 sm:space-y-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-bold text-brand sm:px-3 sm:text-xs dark:bg-brand/25 dark:text-[#7da0ff]">
              <RoleIcon className="size-3 sm:size-3.5" />
              {ROLE_LABELS[user.role]}
            </span>
            <h1 className="truncate text-lg font-bold tracking-tight text-foreground sm:text-[1.75rem]">
              بەخێربێیتەوە، {firstName}
            </h1>
            <p className="line-clamp-2 max-w-2xl text-xs text-muted-foreground sm:text-sm">{subtitle}</p>
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">{actions}</div>}
      </div>
      {children}
    </section>
  );
}
