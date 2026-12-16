"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import type { NavItem } from "@/components/layout/nav-config";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact || href === "/") return pathname === href;
  const base = `/${href.split("/")[1]}`;
  return pathname === base || pathname.startsWith(`${base}/`);
}

interface NavLinksProps {
  items: NavItem[];
  className?: string;
  linkClassName?: string;
  activeClassName?: string;
  onNavigate?: () => void;
  /** Only highlight a link when the path matches exactly. */
  exact?: boolean;
  /** Render a smooth animated sliding pill behind the active item (desktop capsule nav). */
  pill?: boolean;
}

export function NavLinks({
  items,
  className,
  linkClassName,
  activeClassName,
  onNavigate,
  exact,
  pill = false,
}: NavLinksProps) {
  const pathname = usePathname();
  return (
    <nav className={className}>
      {items.map((item) => {
        const active = isActive(pathname, item.href, exact);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              pill && "relative isolate",
              linkClassName,
              active && activeClassName,
            )}
          >
            {pill && active && (
              <motion.span
                layoutId="site-nav-active-pill"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="absolute inset-0 -z-10 rounded-full bg-brand shadow-md shadow-brand/30"
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
