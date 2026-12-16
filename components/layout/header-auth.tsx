import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NotificationsMenu } from "@/components/layout/notifications-menu";
import { UserMenu } from "@/components/layout/user-menu";
import { getAuthState } from "@/lib/auth/session";
import { getNotifications, getUnreadNotificationCount } from "@/lib/data/bookings";

/** Guest button — pill capsule matching the floating navbar aesthetic. */
export function GuestActions() {
  return (
    <Button
      asChild
      className="hidden h-10 rounded-full bg-brand px-5 text-sm font-semibold text-white shadow-md shadow-brand/25 hover:bg-brand-600 sm:inline-flex"
    >
      <Link href="/login">چوونەژوورەوە</Link>
    </Button>
  );
}

/** Reads the session cookie, so it must render inside <Suspense>. */
export async function HeaderAuth({ withNotifications = true }: { withNotifications?: boolean }) {
  const { clerkId, user } = await getAuthState();
  if (!clerkId) return <GuestActions />;

  // Signed in with Clerk, but hasn't finished the 1-step onboarding profile yet.
  if (!user) {
    return (
      <Button
        asChild
        className="h-10 rounded-full bg-brand px-4 text-sm font-semibold text-white shadow-md shadow-brand/25 hover:bg-brand-600"
      >
        <Link href="/onboarding">تەواوکردنی هەژمار</Link>
      </Button>
    );
  }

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
