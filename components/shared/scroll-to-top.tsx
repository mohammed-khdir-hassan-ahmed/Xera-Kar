"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Floating Back-to-Top button with a subtle circular scroll-progress ring. */
export function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setVisible(y > 320);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, y / max) : 0);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="گەڕانەوە بۆ سەرەوەی پەڕە"
      className={cn(
        "group fixed bottom-24 start-4 z-30 grid size-12 place-items-center rounded-full border border-border/80 bg-white/95 text-brand shadow-lg shadow-brand/15 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:bg-brand hover:text-white active:scale-95 md:bottom-7 md:start-7 dark:border-white/15 dark:bg-zinc-950/95 dark:text-[#7da0ff] dark:shadow-black/70 dark:hover:bg-brand dark:hover:text-white",
        visible ? "pointer-events-auto translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-4 scale-90 opacity-0",
      )}
    >
      {/* Circular scroll progress ring */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full -rotate-90" viewBox="0 0 48 48">
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeOpacity="0.14"
        />
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>

      <ArrowUp className="relative size-4.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
    </button>
  );
}
