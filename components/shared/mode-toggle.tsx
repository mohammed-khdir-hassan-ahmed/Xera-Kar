"use client";

import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface ModeToggleProps {
  className?: string;
}

/** Official shadcn/ui Dark / Light / System mode toggle dropdown button. */
export function ModeToggle({ className }: ModeToggleProps) {
  const { theme, setTheme } = useTheme();

  const items = [
    { value: "light", label: "ڕووناک", icon: Sun },
    { value: "dark", label: "تاریک", icon: Moon },
    { value: "system", label: "سیستەم", icon: Monitor },
  ] as const;

  return (
    <DropdownMenu dir="rtl" modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label="گۆڕینی دۆخی ڕەنگ"
          className={cn(
            "relative size-10 rounded-full border-border/80 bg-card/80 text-foreground shadow-xs backdrop-blur-md transition-all hover:border-brand/40 hover:bg-accent",
            className,
          )}
        >
          <Sun className="size-[1.15rem] scale-100 rotate-0 text-amber-500 transition-all dark:scale-0 dark:-rotate-90" />
          <Moon className="absolute size-[1.1rem] scale-0 rotate-90 text-brand-100 transition-all dark:scale-100 dark:rotate-0" />
          <span className="sr-only">گۆڕینی دۆخی ڕووناک و تاریک</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-36 rounded-xl p-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = theme === item.value;
          return (
            <DropdownMenuItem
              key={item.value}
              onSelect={() => setTheme(item.value)}
              className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm font-medium"
            >
              <span className="flex items-center gap-2">
                <Icon className="size-4 text-muted-foreground" />
                {item.label}
              </span>
              {active && <Check className="size-4 text-brand" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
