"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { authInputClass } from "@/components/auth/icon-input";
import { cn } from "@/lib/utils";

type PasswordInputProps = Omit<React.ComponentProps<typeof Input>, "type"> & {
  /** Dark pill styling for the auth pages. */
  variant?: "default" | "auth";
};

/**
 * Password field with a show/hide toggle. The value is LTR, so physical sides are
 * used: text on the right, eye toggle on the left.
 */
export function PasswordInput({ className, variant = "default", ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const auth = variant === "auth";

  return (
    <div className="relative">
      <Input
        type={visible ? "text" : "password"}
        dir="ltr"
        className={cn("pl-11 text-right", auth ? authInputClass : "pr-3", auth && "pl-12", className)}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className={cn(
          "absolute inset-y-0 left-1.5 my-auto grid size-9 place-items-center rounded-lg transition-colors",
          auth ? "text-slate-400 hover:bg-slate-100 hover:text-navy" : "text-muted-foreground hover:bg-muted hover:text-navy",
        )}
        aria-label={visible ? "شاردنەوەی وشەی نهێنی" : "پیشاندانی وشەی نهێنی"}
        aria-pressed={visible}
      >
        {visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
      </button>
    </div>
  );
}
