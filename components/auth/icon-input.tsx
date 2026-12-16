import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Soft, light input style used on the auth pages. */
export const authInputClass =
  "h-12 rounded-xl border border-slate-200 bg-white px-4 text-[15px] text-navy shadow-xs transition-[border-color,box-shadow] placeholder:text-slate-400 hover:border-slate-300 focus-visible:border-brand/60 focus-visible:ring-4 focus-visible:ring-brand/10 aria-invalid:border-destructive aria-invalid:ring-0 aria-invalid:shadow-none";

interface AuthInputProps extends React.ComponentProps<typeof Input> {
  /** For LTR values (email, phone) inside the RTL page — text stays right-aligned. */
  ltr?: boolean;
}

export function AuthInput({ ltr, className, ...props }: AuthInputProps) {
  return <Input dir={ltr ? "ltr" : undefined} className={cn(authInputClass, ltr && "text-right", className)} {...props} />;
}
