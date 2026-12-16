import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CircleAlert, CircleCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface AuthFieldProps {
  id: string;
  label: string;
  error?: string;
  /** Show the label above the input (default: screen-reader only). */
  showLabel?: boolean;
  children: React.ReactNode;
  className?: string;
}

/** Minimal field wrapper for the auth pages built on shadcn <Field>. */
export function AuthField({ id, label, error, showLabel = false, children, className }: AuthFieldProps) {
  return (
    <Field data-invalid={error ? true : undefined} className={cn("gap-1.5", className)}>
      <FieldLabel htmlFor={id} className={showLabel ? "text-sm font-semibold text-navy" : "sr-only"}>
        {label}
      </FieldLabel>
      {children}
      {error && (
        <FieldError id={`${id}-error`} className="px-1 text-xs font-medium">
          {error}
        </FieldError>
      )}
    </Field>
  );
}

/** Form-level error/success line for the auth pages built on shadcn <Alert>. */
export function AuthAlert({ message, ok }: { message?: string; ok?: boolean }) {
  if (!message) return null;
  const Icon = ok ? CircleCheck : CircleAlert;
  return (
    <Alert
      variant={ok ? "default" : "destructive"}
      role={ok ? "status" : "alert"}
      aria-live="polite"
      className={cn(
        "rounded-xl px-3.5 py-2.5",
        ok ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-rose-200 bg-rose-50 text-rose-700",
      )}
    >
      <Icon className="size-4" />
      <AlertDescription className={ok ? "text-emerald-700" : "text-rose-700"}>{message}</AlertDescription>
    </Alert>
  );
}

/** Primary button style — the single brand blue. */
export const authPrimaryButtonClass =
  "h-12 w-full rounded-xl bg-brand text-[15px] font-semibold text-white shadow-sm shadow-brand/20 transition-colors hover:bg-brand-600 disabled:opacity-60";

/** Quiet text link style. */
export const authLinkClass = "font-semibold text-brand-700 transition-colors hover:text-brand";
