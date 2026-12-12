import { createContext, use, type RefObject } from 'react';

/**
 * `editing`: the visitor moves between steps. `submitting`: the last step is
 * being sent. `done`: the success panel replaces the steps.
 */
export type WizardStatus = 'editing' | 'submitting' | 'done';

export interface WizardState {
  step: number;
  total: number;
  status: WizardStatus;
}

export interface WizardActions {
  /** Validates the current step, then moves on, or completes on the last step. */
  next: () => Promise<void>;
  back: () => void;
  goTo: (step: number) => void;
  /**
   * Starts again from step 1 and focuses its heading. The owner must remount
   * the steps (e.g. with a `key`) so controlled fields drop their old values.
   */
  reset: () => void;
}

export interface WizardMeta {
  /** Prefix for the ids of step headings. */
  id: string;
  /**
   * Set by navigation, read once by the next heading that mounts: focus only
   * moves when the visitor navigated, never on the first render.
   */
  pendingFocus: RefObject<boolean>;
}

export interface WizardContextValue {
  state: WizardState;
  actions: WizardActions;
  meta: WizardMeta;
}

export const WizardContext = createContext<WizardContextValue | null>(null);

export function useWizard(): WizardContextValue {
  const context = use(WizardContext);
  if (!context) throw new Error('Wizard parts must be rendered inside <Wizard.Root>.');
  return context;
}

/** The step a `Wizard.Step` renders, for the heading inside it. */
export const WizardStepContext = createContext<number | null>(null);

export function useWizardStep(): number {
  const step = use(WizardStepContext);
  if (step === null) throw new Error('Wizard.Heading must be rendered inside <Wizard.Step>.');
  return step;
}

export function stepHeadingId(meta: WizardMeta, step: number): string {
  return `${meta.id}-step-${step}`;
}
