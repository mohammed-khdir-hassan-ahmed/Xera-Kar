import { MAIN_NAV } from "@/components/layout/nav-config";
import { NavLinks } from "@/components/layout/nav-links";
import { getCurrentUser } from "@/lib/auth/session";

export async function HeaderNavServer() {
  const user = await getCurrentUser();
  const items = user?.role === "TECHNICIAN" ? MAIN_NAV.filter((item) => item.href !== "/book") : MAIN_NAV;

  return (
    <NavLinks
      pill
      items={items}
      className="flex items-center gap-1 rounded-full border border-border/80 bg-white/90 p-1.5 shadow-sm shadow-black/5 backdrop-blur-xl dark:border-white/12 dark:bg-zinc-950/90 dark:shadow-black/50"
      linkClassName="rounded-full px-5 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
      activeClassName="text-white hover:text-white"
    />
  );
}
