import { CircleAlert, CircleCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { ActionState } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Form-level success / error message returned from a Server Action (shadcn Alert). */
export function FormAlert({ state, className }: { state: ActionState; className?: string }) {
  if (!state.message) return null;
  const Icon = state.ok ? CircleCheck : CircleAlert;
  return (
    <Alert
      variant={state.ok ? "default" : "destructive"}
      role={state.ok ? "status" : "alert"}
      aria-live="polite"
      className={cn(
        "rounded-xl px-3.5 py-2.5",
        state.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-800",
        className,
      )}
    >
      <Icon className="size-4" />
      <AlertDescription className={state.ok ? "text-emerald-800" : "text-rose-800"}>{state.message}</AlertDescription>
    </Alert>
  );
}
