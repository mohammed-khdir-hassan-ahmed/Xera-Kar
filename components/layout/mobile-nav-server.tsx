import { MobileNav } from "@/components/layout/mobile-nav";
import { getCurrentUser } from "@/lib/auth/session";

export async function MobileNavServer() {
  const user = await getCurrentUser();
  return <MobileNav user={user} />;
}
