import Link from "next/link";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";

const MARK_SRC = "/logo/xerakar-mark.png";
const MARK_RATIO = 283 / 256;

interface LogoMarkProps {
  className?: string;
  /** Height in px; width follows the logo's aspect ratio. */
  size?: number;
}

/**
 * The XERAKAR house-and-hammer mark.
 * Rendered as a CSS mask so it takes the current text colour
 * (`text-navy`, `text-white`, `text-brand`, …) instead of a fixed black PNG.
 */
export function LogoMark({ className, size = 36 }: LogoMarkProps) {
  return (
    <span
      aria-hidden
      className={cn("inline-block shrink-0 bg-current", className)}
      style={{
        width: Math.round(size * MARK_RATIO),
        height: size,
        maskImage: `url(${MARK_SRC})`,
        WebkitMaskImage: `url(${MARK_SRC})`,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
    />
  );
}

interface LogoProps {
  className?: string;
  /** Use `light` on dark (navy) backgrounds. */
  tone?: "dark" | "light";
  href?: string;
  size?: "sm" | "md" | "lg";
}

const SIZES = {
  sm: { mark: 28, title: "text-lg" },
  md: { mark: 34, title: "text-xl" },
  lg: { mark: 48, title: "text-3xl" },
} as const;

export function Logo({ className, tone = "dark", href = "/", size = "md" }: LogoProps) {
  const s = SIZES[size];
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2.5",
        tone === "light" ? "text-white" : "text-foreground",
        className,
      )}
      aria-label={APP_NAME}
    >
      <LogoMark size={s.mark} className="transition-transform duration-300 group-hover:-rotate-6" />
      <span className={cn("leading-none font-bold", s.title)}>{APP_NAME}</span>
    </Link>
  );
}
