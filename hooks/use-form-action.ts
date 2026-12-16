"use client";

import { startTransition, useActionState, useState } from "react";
import type { z } from "zod";
import type { ActionState } from "@/lib/types";
import { parseFormData } from "@/lib/validations";

/**
 * Wraps `useActionState` for forms that call a Server Action.
 *
 * - Validates with the same Zod schema on the client first, so users get
 *   instant Kurdish error messages without a network round-trip.
 * - Submits via `onSubmit` + `startTransition` instead of `<form action>` so
 *   React doesn't auto-reset the form; controlled Radix inputs (Select,
 *   RadioGroup) keep their values when the server returns errors.
 */
export function useFormAction<S extends ActionState>(
  action: (prev: S, formData: FormData) => Promise<S>,
  initialState: S,
  schema?: z.ZodType,
) {
  const [serverState, formAction, pending] = useActionState<S, FormData>(
    action as (state: Awaited<S>, payload: FormData) => Promise<S>,
    initialState as Awaited<S>,
  );
  const [clientState, setClientState] = useState<ActionState | null>(null);

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    if (schema) {
      const result = parseFormData(schema, formData);
      if (!result.success) {
        setClientState(result.state);
        return;
      }
    }

    setClientState(null);
    startTransition(() => formAction(formData));
  };

  const state = (clientState ?? serverState) as S;
  return { state, onSubmit, pending, errors: state.fieldErrors ?? {} };
}
