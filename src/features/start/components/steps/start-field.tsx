import { useId } from 'react';
import { useFormContext, useFormState, type FieldError as FormFieldError } from 'react-hook-form';

import { FieldError } from '@/components/ui/field';
import { useStartCopy, useStartErrorText } from '@/features/start/components/start-copy';
import { type StartFieldName, type StartFormValues } from '@/features/start/shared/start-form';

/**
 * Ids and error state for one form control, so the label, the hint and the
 * error message are wired the same way in every step.
 */
export function useStartField(name: StartFieldName) {
  const base = useId();
  const { control } = useFormContext<StartFormValues>();
  const { errors } = useFormState({ control, name });
  const error = errors[name] as FormFieldError | undefined;
  const invalid = Boolean(error);
  const id = `${base}-control`;
  const hintId = `${base}-hint`;
  const errorId = `${base}-error`;

  return {
    id,
    hintId,
    errorId,
    invalid,
    error,
    /** `aria-describedby` for a control that has a hint. */
    describedBy: (hasHint: boolean) =>
      [hasHint ? hintId : undefined, invalid ? errorId : undefined].filter(Boolean).join(' ') ||
      undefined,
  };
}

interface StartFieldErrorProps {
  field: ReturnType<typeof useStartField>;
}

export function StartFieldError({ field }: StartFieldErrorProps) {
  const errorText = useStartErrorText();
  const message = errorText(field.error);
  if (!message) return null;
  return <FieldError id={field.errorId} errors={[{ message }]} />;
}

/** The muted "(opcional)" after an optional label. */
export function OptionalMark() {
  const copy = useStartCopy();
  return <span className="font-normal text-muted-foreground">{copy.optional}</span>;
}
