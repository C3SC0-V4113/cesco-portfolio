import { createContext, use } from 'react';
import { type FieldError } from 'react-hook-form';

import { isStartErrorKey } from '@/features/start/shared/start-schema';
import { type Messages } from '@/i18n/messages';

export type StartCopy = Messages['start'];

/** The Start dictionary of the page's locale, passed once to the island. */
export const StartCopyContext = createContext<StartCopy | null>(null);

export function useStartCopy(): StartCopy {
  const copy = use(StartCopyContext);
  if (!copy) throw new Error('useStartCopy must be used inside <StartCopyContext>.');
  return copy;
}

/**
 * Turns a field error into copy. The schema reports keys of
 * `messages.start.errors`; anything else falls back to the generic message.
 */
export function useStartErrorText() {
  const { errors } = useStartCopy();
  return (error: FieldError | undefined): string | undefined => {
    if (!error) return undefined;
    return isStartErrorKey(error.message) ? errors[error.message] : errors.spamDetected;
  };
}
