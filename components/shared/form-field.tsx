import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Label + control + hint/error wrapper built on shadcn's <Field> primitives.
 * Pass `aria-invalid` and `aria-describedby={`${id}-error`}` on the control
 * (see `fieldA11y` below) so screen readers announce the error.
 */
export function FormField({ id, label, error, hint, required, className, children }: FormFieldProps) {
  return (
    <Field data-invalid={error ? true : undefined} className={className}>
      <FieldLabel htmlFor={id} className="text-sm font-medium text-navy">
        {label}
        {required && <span className="text-brand">*</span>}
      </FieldLabel>
      {children}
      {error ? (
        <FieldError id={`${id}-error`} className="text-xs font-medium">
          {error}
        </FieldError>
      ) : hint ? (
        <FieldDescription id={`${id}-hint`} className="text-xs">
          {hint}
        </FieldDescription>
      ) : null}
    </Field>
  );
}

/** Accessibility props for a control rendered inside <FormField>. */
export function fieldA11y(id: string, error?: string) {
  return {
    id,
    name: id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  } as const;
}
