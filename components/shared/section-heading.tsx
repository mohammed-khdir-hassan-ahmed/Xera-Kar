import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "start" | "center";
  tone?: "dark" | "light";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  tone = "dark",
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("flex max-w-2xl flex-col gap-3", align === "center" && "mx-auto items-center text-center", className)}>
      {eyebrow && (
        <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/8 px-3.5 py-1 text-sm font-semibold text-brand-700 dark:border-brand/30 dark:bg-brand/15 dark:text-brand-100">
          <span className="size-1.5 rounded-full bg-brand dark:bg-[#6b8eff]" />
          {eyebrow}
        </span>
      )}
      <h2
        className={cn(
          "text-3xl leading-snug font-bold tracking-tight md:text-4xl",
          tone === "light" ? "text-white" : "text-foreground",
        )}
      >
        {title}
      </h2>
      {description && (
        <p className={cn("text-base md:text-lg", tone === "light" ? "text-navy-100/80" : "text-muted-foreground")}>
          {description}
        </p>
      )}
    </div>
  );
}
