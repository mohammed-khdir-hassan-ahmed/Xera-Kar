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
  return (
    <section className="relative isolate overflow-hidden rounded-3xl border border-border/80 bg-white p-6 shadow-xs sm:p-8 dark:border-white/12 dark:bg-zinc-950">
      <div aria-hidden className="pointer-events-none absolute -end-20 -top-20 -z-10 hidden size-72 rounded-full bg-brand/10 blur-[90px] sm:block dark:bg-brand/25" />
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <UserAvatar
            name={user.fullName}
            src={user.avatarUrl}
            className="size-14 ring-2 ring-brand/20 dark:ring-brand/35"
            fallbackClassName="bg-brand text-white"
          />
          <div className="space-y-0.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand dark:bg-brand/25 dark:text-brand-100">
              {ROLE_LABELS[user.role]}
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">بەخێربێیتەوە، {firstName}</h1>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
      </div>
      {children}
    </section>
  );
}
