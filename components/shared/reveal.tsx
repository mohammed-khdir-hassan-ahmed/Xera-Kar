"use client";

import { MotionConfig, motion } from "motion/react";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Seconds to wait before animating — use `index * 0.06` for staggered lists. */
  delay?: number;
  /** Vertical offset in px the element slides up from. */
  y?: number;
  as?: "div" | "li" | "section";
}

/**
 * Lightweight scroll reveal (opacity + translate only, GPU-friendly).
 * Animates once when ~15% of the element enters the viewport. With
 * `reducedMotion="user"`, movement is dropped for users who prefer reduced motion.
 */
export function Reveal({ children, className, delay = 0, y = 16, as = "div" }: RevealProps) {
  const Component = motion[as];
  return (
    <MotionConfig reducedMotion="user">
      <Component
        className={className}
        initial={{ opacity: 0, y }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </Component>
    </MotionConfig>
  );
}
