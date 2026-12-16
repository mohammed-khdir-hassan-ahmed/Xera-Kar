import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NotificationsMenu } from "@/components/layout/notifications-menu";
import { UserMenu } from "@/components/layout/user-menu";
import { getCurrentUser } from "@/lib/auth/session";
import { getNotifications, getUnreadNotificationCount } from "@/lib/data/bookings";

/** Guest buttons — pill capsules matching the floating navbar aesthetic. */
export function GuestActions() {
  return (
    <>
      <Button
        asChild
        variant="outline"
        className="hidden h-10 rounded-full border-border/80 bg-card/85 px-4 text-sm font-semibold text-foreground shadow-xs backdrop-blur-md hover:border-brand/40 hover:bg-accent sm:inline-flex"
      >
        <Link href="/login">چوونەژوورەوە</Link>
      </Button>
      <Button
        asChild
        className="hidden h-10 rounded-full bg-brand px-5 text-sm font-semibold text-white shadow-md shadow-brand/25 hover:bg-brand-600 sm:inline-flex"
      >
        <Link href="/register">تۆماربوون</Link>
      </Button>
    </>
  );
}

/** Reads the session cookie, so it must render inside <Suspense>. */
export async function HeaderAuth({ withNotifications = true }: { withNotifications?: boolean }) {
  const user = await getCurrentUser();
  if (!user) return <GuestActions />;

  const [notifications, unreadCount] = withNotifications
    ? await Promise.all([getNotifications(user.id, 15), getUnreadNotificationCount(user.id)])
    : [[], 0];

  return (
    <>
      {withNotifications && <NotificationsMenu notifications={notifications} unreadCount={unreadCount} />}
      <UserMenu user={user} />
    </>
  );
}
