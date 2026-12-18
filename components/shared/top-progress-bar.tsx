"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Delicate floating glassmorphic pill loader for route transitions.
 * Appears smoothly only when a navigation takes longer than 100ms,
 * avoiding flicker on instant prefetched transitions.
 */
export function TopProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;

  const [loading, setLoading] = useState(false);
  const [prevRouteKey, setPrevRouteKey] = useState(routeKey);
  const delayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const failsafeRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (delayRef.current) {
      clearTimeout(delayRef.current);
      delayRef.current = null;
    }
    if (failsafeRef.current) {
      clearTimeout(failsafeRef.current);
      failsafeRef.current = null;
    }
  };

  if (routeKey !== prevRouteKey) {
    setPrevRouteKey(routeKey);
    if (loading) setLoading(false);
  }

  useEffect(() => {
    clearTimers();
  }, [routeKey]);

  useEffect(() => {
    const start = () => {
      clearTimers();
      delayRef.current = setTimeout(() => {
        setLoading(true);
      }, 100);
      failsafeRef.current = setTimeout(() => {
        setLoading(false);
      }, 8000);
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

  if (!loading) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center animate-in fade-in duration-150"
    >
      <div className="flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/95 px-3.5 py-2.5 shadow-md shadow-slate-900/10 dark:border-zinc-800 dark:bg-zinc-950/95 dark:shadow-black/50">
        <span className="size-1.5 animate-bounce rounded-full bg-brand [animation-delay:-0.3s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-brand/80 [animation-delay:-0.15s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-brand/60" />
      </div>
    </div>
  );
}
