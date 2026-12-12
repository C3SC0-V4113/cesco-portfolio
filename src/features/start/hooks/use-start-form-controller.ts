import { zodResolver } from '@hookform/resolvers/zod';
import { actions, isInputError } from 'astro:actions';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import { type WizardHandle } from '@/features/start/components/wizard/wizard';
import { type WizardStatus } from '@/features/start/components/wizard/wizard-context';
import {
  clearStartDraft,
  emptyStartValues,
  readStartDraft,
  START_TOTAL_STEPS,
  startFormSchema,
  stepOfField,
  toDraftValues,
  writeStartDraft,
  type StartFieldName,
  type StartFormOutput,
  type StartFormValues,
} from '@/features/start/shared/start-form';
import {
  isStartErrorKey,
  startStepFields,
  type StartStep,
} from '@/features/start/shared/start-schema';
import { type Locale } from '@/i18n/messages';

/** Debounce of the localStorage draft after an edit. */
export const DRAFT_SAVE_DELAY_MS = 400;

export type DraftStatus = 'none' | 'restored' | 'saved';

/** Why the last submit failed: the server, or too many attempts from this visitor. */
export type SubmitFailure = 'server' | 'rateLimited';

interface UseStartFormControllerOptions {
  locale: Locale;
}

function hasDraftContent(values: Partial<StartFormValues>): boolean {
  const draft = toDraftValues(values);
  return Object.values(draft).some((value) =>
    Array.isArray(value) ? value.length > 0 : Boolean(value)
  );
}

const fieldOrder: readonly string[] = Object.values(startStepFields).flat();

/** The field the visitor meets first, walking the steps in order. */
function firstInStepOrder(fields: readonly StartFieldName[]): StartFieldName | undefined {
  return fields.toSorted((a, b) => rank(a) - rank(b))[0];
}

function rank(field: string): number {
  const index = fieldOrder.indexOf(field);
  return index === -1 ? fieldOrder.length : index;
}

function asStep(step: number): StartStep {
  return Math.min(Math.max(Math.trunc(step), 1), START_TOTAL_STEPS) as StartStep;
}

/**
 * Owns the Start wizard: the React Hook Form instance (validated with the
 * shared schema), the current step, the localStorage draft and the submit to
 * `actions.start.submit`. The Wizard compound only renders what this decides.
 */
export function useStartFormController({ locale }: UseStartFormControllerOptions) {
  // The island renders on the client only, so the draft can seed the first render.
  const [initialDraft] = useState(readStartDraft);
  const [step, setStep] = useState<StartStep>(initialDraft?.step ?? 1);
  const [status, setStatus] = useState<WizardStatus>('editing');
  const [draftStatus, setDraftStatus] = useState<DraftStatus>(initialDraft ? 'restored' : 'none');
  const [submitFailure, setSubmitFailure] = useState<SubmitFailure | null>(null);
  /** Bumped to remount the Turnstile widget: a token is good for one submit only. */
  const [verificationKey, setVerificationKey] = useState(0);
  /** Bumped on restart so every step remounts with the emptied form. */
  const [resetKey, setResetKey] = useState(0);

  const stepRef = useRef<StartStep>(step);
  const saveTimer = useRef<number | undefined>(undefined);
  const wizardRef = useRef<WizardHandle>(null);
  const inFlight = useRef(false);

  const form = useForm<StartFormValues, unknown, StartFormOutput>({
    resolver: zodResolver(startFormSchema),
    defaultValues: { ...emptyStartValues(locale), ...initialDraft?.values },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  const cancelPendingSave = useCallback(() => {
    window.clearTimeout(saveTimer.current);
    saveTimer.current = undefined;
  }, []);

  const saveDraft = useCallback(
    (values: Partial<StartFormValues>) => {
      cancelPendingSave();
      if (!hasDraftContent(values)) {
        // Every answer was cleared: there is nothing left worth resuming.
        clearStartDraft();
        setDraftStatus('none');
        return;
      }
      if (writeStartDraft(stepRef.current, values)) setDraftStatus('saved');
    },
    [cancelPendingSave]
  );

  // Subscribes to the form store (outside React): saves the draft after a
  // pause, and re-checks a field that is showing an error as it is corrected.
  // A pending save is flushed when the page is hidden or the island unmounts.
  useEffect(() => {
    const flush = () => {
      if (saveTimer.current !== undefined) saveDraft(form.getValues());
    };
    const unsubscribe = form.subscribe({
      formState: { values: true },
      callback: ({ values, name }) => {
        if (name && form.getFieldState(name as StartFieldName).invalid) {
          void form.trigger(name as StartFieldName);
        }
        window.clearTimeout(saveTimer.current);
        saveTimer.current = window.setTimeout(() => saveDraft(values), DRAFT_SAVE_DELAY_MS);
      },
    });
    window.addEventListener('pagehide', flush);
    return () => {
      unsubscribe();
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [form, saveDraft]);

  const changeStep = useCallback(
    (next: number) => {
      const target = asStep(next);
      stepRef.current = target;
      setStep(target);
      saveDraft(form.getValues());
    },
    [form, saveDraft]
  );

  const validateStep = useCallback(
    (current: number) => form.trigger([...startStepFields[asStep(current)]], { shouldFocus: true }),
    [form]
  );

  const setVerificationToken = useCallback(
    (token: string) => {
      form.setValue('turnstileToken', token, { shouldValidate: token.length > 0 });
    },
    [form]
  );

  const send = useCallback(
    async (values: StartFormOutput) => {
      setSubmitFailure(null);
      setStatus('submitting');

      let result: Awaited<ReturnType<typeof actions.start.submit>> | undefined;
      try {
        result = await actions.start.submit(values);
      } catch (networkError) {
        // The fetch itself failed (offline, DNS, aborted): treat it like a server failure.
        console.error(networkError);
      }
      const error = result ? result.error : { code: 'INTERNAL_SERVER_ERROR' as const };

      if (!error) {
        cancelPendingSave();
        clearStartDraft();
        setDraftStatus('none');
        setStatus('done');
        return;
      }

      setStatus('editing');
      setVerificationToken('');
      setVerificationKey((key) => key + 1);

      if (result && isInputError(error)) {
        const invalid: StartFieldName[] = [];
        for (const [field, messages] of Object.entries(error.fields)) {
          const message = messages?.[0];
          if (!(field in form.getValues()) || !isStartErrorKey(message)) continue;
          form.setError(field as StartFieldName, { type: 'server', message });
          invalid.push(field as StartFieldName);
        }
        const first = firstInStepOrder(invalid);
        if (first) {
          const owner = stepOfField(first);
          if (owner && owner !== stepRef.current) wizardRef.current?.goTo(owner);
          // After the field's step has rendered (and its heading took focus).
          window.requestAnimationFrame(() => form.setFocus(first));
        }
        if (invalid.length > 0) return;
      }

      setSubmitFailure(error.code === 'TOO_MANY_REQUESTS' ? 'rateLimited' : 'server');
    },
    [cancelPendingSave, form, setVerificationToken]
  );

  const complete = useCallback(() => {
    // A second Enter or click while validating or sending must not send twice.
    if (inFlight.current) return;
    inFlight.current = true;
    const submitOnce = form.handleSubmit(send, (errors) => {
      // A restored draft can reach the last step with an earlier step invalid.
      const owners = Object.keys(errors)
        .map(stepOfField)
        .filter((owner) => owner !== undefined);
      const first = Math.min(...owners);
      if (owners.length > 0 && first !== stepRef.current) wizardRef.current?.goTo(first);
    });
    void submitOnce().finally(() => {
      inFlight.current = false;
    });
  }, [form, send]);

  const restart = useCallback(() => {
    cancelPendingSave();
    clearStartDraft();
    form.reset(emptyStartValues(locale));
    stepRef.current = 1;
    setStep(1);
    setDraftStatus('none');
    setSubmitFailure(null);
    setVerificationKey((key) => key + 1);
    setResetKey((key) => key + 1);
    setStatus('editing');
  }, [cancelPendingSave, form, locale]);

  return {
    form,
    wizard: {
      ref: wizardRef,
      step,
      total: START_TOTAL_STEPS,
      status,
      onStepChange: changeStep,
      validateStep,
      onComplete: complete,
      onReset: restart,
    },
    draftStatus,
    submitFailure,
    retry: complete,
    verificationKey,
    resetKey,
    setVerificationToken,
  };
}
