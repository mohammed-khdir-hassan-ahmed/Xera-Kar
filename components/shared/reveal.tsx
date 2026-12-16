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
 * Uses `amount: "some"` and a generous `margin` so tall cards on small mobile
 * screens never get stuck at `opacity: 0` waiting for 15% intersection.
 */
export function Reveal({ children, className, delay = 0, y = 12, as = "div" }: RevealProps) {
  const Component = motion[as];
  return (
    <MotionConfig reducedMotion="user">
      <Component
        className={className}
        initial={{ opacity: 0, y }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some", margin: "0px 0px -20px 0px" }}
        transition={{ duration: 0.35, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </Component>
    </MotionConfig>
  );
}
