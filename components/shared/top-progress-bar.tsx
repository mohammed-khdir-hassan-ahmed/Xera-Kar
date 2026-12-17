"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Sleek YouTube/GitHub-style top navigation progress bar that starts
 * immediately on any internal link click and completes on route change.
 */
export function TopProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;

  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const [prevRouteKey, setPrevRouteKey] = useState(routeKey);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hideRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (hideRef.current) {
      clearTimeout(hideRef.current);
      hideRef.current = null;
    }
  };

  // Finish the bar smoothly when the route finishes changing
  if (routeKey !== prevRouteKey) {
    setPrevRouteKey(routeKey);
    if (visible) {
      setProgress(100);
    }
  }

  useEffect(() => {
    if (progress === 100 && visible) {
      clearTimers();
      hideRef.current = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 240);
    }
    return () => {
      if (hideRef.current) clearTimeout(hideRef.current);
    };
  }, [progress, visible]);

  useEffect(() => {
    const start = () => {
      clearTimers();
      setVisible(true);
      setProgress(18);
      timerRef.current = setInterval(() => {
        setProgress((p) => (p >= 88 ? p : p + Math.max(2, (90 - p) * 0.14)));
      }, 180);
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      try {
        const nextUrl = new URL(href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;
        if (nextUrl.pathname === window.location.pathname && nextUrl.search === window.location.search) return;
        start();
      } catch {
        // ignore invalid URLs
      }
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimers();
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px] overflow-hidden bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-l from-brand via-sky-400 to-brand shadow-[0_0_10px_var(--brand)] transition-[width,opacity] duration-200 ease-out"
        style={{
          width: `${progress}%`,
          opacity: progress === 100 ? 0 : 1,
        }}
      />
    </div>
  );
}
