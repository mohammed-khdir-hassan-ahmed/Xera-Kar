"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";
import { useTheme } from "next-themes";
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react";

const Toaster = ({ ...props }: ToasterProps) => {
  const { resolvedTheme = "light" } = useTheme();

  return (
    <Sonner
      theme={resolvedTheme as ToasterProps["theme"]}
      className="toaster group"
      position="top-center"
      icons={{
        success: (
          <span className="grid size-7 shrink-0 place-items-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
            <CircleCheckIcon className="size-4" />
          </span>
        ),
        info: (
          <span className="grid size-7 shrink-0 place-items-center rounded-xl bg-brand/12 text-brand dark:bg-brand/25 dark:text-[#7da0ff]">
            <InfoIcon className="size-4" />
          </span>
        ),
        warning: (
          <span className="grid size-7 shrink-0 place-items-center rounded-xl bg-amber-500/12 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400">
            <TriangleAlertIcon className="size-4" />
          </span>
        ),
        error: (
          <span className="grid size-7 shrink-0 place-items-center rounded-xl bg-rose-500/12 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
            <OctagonXIcon className="size-4" />
          </span>
        ),
        loading: (
          <span className="grid size-7 shrink-0 place-items-center rounded-xl bg-brand/12 text-brand dark:bg-brand/25 dark:text-[#7da0ff]">
            <Loader2Icon className="size-4 animate-spin" />
          </span>
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "1rem",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "cn-toast !rounded-2xl !border !border-border/80 !bg-white/95 !px-4 !py-3 !font-sans !shadow-xl !shadow-black/8 !backdrop-blur-xl dark:!border-white/12 dark:!bg-zinc-950/95 dark:!shadow-black/70 !gap-3",
          title: "!text-sm !font-bold !text-foreground",
          description: "!text-xs !text-muted-foreground",
          actionButton: "!rounded-full !bg-brand !px-3.5 !text-xs !font-semibold !text-white",
          cancelButton: "!rounded-full !bg-muted !px-3 !text-xs !font-medium !text-muted-foreground",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
