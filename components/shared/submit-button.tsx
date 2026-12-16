"use client";

import { Loader2 } from "lucide-react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

interface SubmitButtonProps extends Omit<React.ComponentProps<typeof Button>, "type"> {
  pendingText?: string;
}

/** Submit button that disables itself and shows a spinner while its parent <form> action is running. */
export function SubmitButton({ children, pendingText = "تکایە چاوەڕێ بکە...", disabled, ...props }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending || disabled} aria-busy={pending} {...props}>
      {pending ? (
        <>
          <Loader2 className="animate-spin" />
          {pendingText}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
