import { UserAvatar } from "@/components/shared/user-avatar";
import { ROLE_LABELS } from "@/lib/constants";
import type { SessionUser } from "@/lib/types";

interface DashboardWelcomeProps {
  user: SessionUser;
  subtitle: string;
  /** Right-aligned controls (buttons, toggles …). */
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

export function DashboardWelcome({ user, subtitle, actions, children }: DashboardWelcomeProps) {
  const firstName = user.fullName.split(" ")[0];
  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-navy p-6 text-white sm:p-8">
      <div aria-hidden className="absolute -end-16 -top-16 -z-10 size-72 rounded-full bg-brand/25 blur-[90px]" />
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <UserAvatar name={user.fullName} src={user.avatarUrl} className="size-14 ring-4 ring-white/10" fallbackClassName="bg-brand" />
          <div>
            <p className="text-sm text-navy-100/70">{ROLE_LABELS[user.role]}</p>
            <h1 className="text-2xl font-bold">سڵاو، {firstName}</h1>
            <p className="text-sm text-navy-100/80">{subtitle}</p>
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
      </div>
      {children}
    </section>
  );
}
