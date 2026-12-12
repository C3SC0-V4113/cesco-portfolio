import { CheckIcon } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  type ComponentProps,
  type ReactNode,
  type Ref,
} from 'react';

import { Button, buttonVariants } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

import {
  stepHeadingId,
  useWizard,
  useWizardStep,
  WizardContext,
  WizardStepContext,
  type WizardContextValue,
  type WizardStatus,
} from './wizard-context';

/** What the owner of the wizard can do from outside it, e.g. after a server error. */
export interface WizardHandle {
  goTo: (step: number) => void;
}

interface WizardRootProps {
  step: number;
  total: number;
  status: WizardStatus;
  onStepChange: (step: number) => void;
  /** Resolves `true` when the step may be left forward. */
  validateStep: (step: number) => boolean | Promise<boolean>;
  /** Called by `next()` on the last step once it validates. */
  onComplete: () => void;
  onReset: () => void;
  ref?: Ref<WizardHandle>;
  children: ReactNode;
}

/**
 * Moves focus to an element the wizard just rendered, without letting the
 * browser jump; scrolls only when it is out of view.
 */
function focusInView(element: HTMLElement) {
  element.focus({ preventScroll: true });
  const { top, bottom } = element.getBoundingClientRect();
  if (top < 0 || bottom > window.innerHeight) {
    element.scrollIntoView({ block: 'start' });
  }
}

/**
 * Holds the navigation for its parts. The step and status are controlled by
 * the owner (the form controller), so the wizard never duplicates form state.
 */
function WizardRoot({
  step,
  total,
  status,
  onStepChange,
  validateStep,
  onComplete,
  onReset,
  ref,
  children,
}: WizardRootProps) {
  const id = useId();
  const pendingFocus = useRef(false);

  const goTo = useCallback(
    (target: number) => {
      const clamped = Math.min(Math.max(target, 1), total);
      pendingFocus.current = true;
      onStepChange(clamped);
    },
    [onStepChange, total]
  );

  useImperativeHandle(ref, () => ({ goTo }), [goTo]);

  const value = useMemo<WizardContextValue>(
    () => ({
      state: { step, total, status },
      actions: {
        next: async () => {
          if (status !== 'editing') return;
          const valid = await validateStep(step);
          if (!valid) return;
          if (step >= total) {
            onComplete();
            return;
          }
          goTo(step + 1);
        },
        back: () => {
          if (status === 'editing' && step > 1) goTo(step - 1);
        },
        goTo,
        reset: () => {
          if (status === 'submitting') return;
          // The owner remounts the steps, so the step 1 heading takes focus.
          pendingFocus.current = true;
          onReset();
        },
      },
      meta: { id, pendingFocus },
    }),
    [goTo, id, onComplete, onReset, status, step, total, validateStep]
  );

  return <WizardContext value={value}>{children}</WizardContext>;
}

interface WizardProgressProps {
  /** e.g. "Paso {step} de {total}". */
  template: string;
  /** Replaces the step text once the wizard is done. */
  doneLabel: string;
  /**
   * The other side: status text (wrap it in its own `aria-live` region) and
   * actions such as discarding the draft.
   */
  children?: ReactNode;
}

function formatStep(template: string, step: number, total: number) {
  return template.replace('{step}', String(step)).replace('{total}', String(total));
}

/**
 * The step text is announced politely; the bar repeats it visually and is
 * hidden from assistive technology.
 */
function WizardProgress({ template, doneLabel, children }: WizardProgressProps) {
  const {
    state: { step, total, status },
  } = useWizard();
  const done = status === 'done';
  const value = done ? 100 : Math.round((step / total) * 100);

  return (
    <div data-wizard-progress className="grid gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <p aria-live="polite" className="font-medium text-foreground">
          {done ? doneLabel : formatStep(template, step, total)}
        </p>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">{children}</div>
      </div>
      <Progress value={value} aria-hidden="true" />
    </div>
  );
}

type WizardFormProps = Omit<ComponentProps<'form'>, 'onSubmit' | 'noValidate'>;

/**
 * The form around the steps. Submitting it (Enter in a field, or the primary
 * button) runs `next()`, so every step advances the same way.
 */
function WizardForm({ children, ...props }: WizardFormProps) {
  const { actions } = useWizard();

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void actions.next();
      }}
      {...props}
    >
      {children}
    </form>
  );
}

/**
 * Animates its height between steps: the inner box is measured and the outer
 * one transitions to it (320ms ease-out, none under reduced motion).
 */
function WizardViewport({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  // Syncs with the DOM: the inner box's size is only known after layout.
  useEffect(() => {
    const target = inner.current;
    if (!target || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      if (outer.current) outer.current.style.height = `${target.offsetHeight}px`;
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} data-wizard-viewport className="overflow-hidden">
      <div ref={inner}>{children}</div>
    </div>
  );
}

interface WizardStepProps {
  step: number;
  children: ReactNode;
}

/** Renders its step only while it is the current one. */
function WizardStep({ step, children }: WizardStepProps) {
  const { state } = useWizard();
  if (state.status === 'done' || state.step !== step) return null;

  return (
    <WizardStepContext value={step}>
      <div data-wizard-step={step} className="grid gap-5 p-5 sm:p-7">
        {children}
      </div>
    </WizardStepContext>
  );
}

/**
 * The step's title. It takes focus when the visitor navigates to the step,
 * so screen readers start reading from it.
 */
function WizardHeading({ children }: { children: ReactNode }) {
  const { meta } = useWizard();
  const step = useWizardStep();

  const focusOnArrival = useCallback(
    (element: HTMLHeadingElement | null) => {
      if (!element || !meta.pendingFocus.current) return;
      meta.pendingFocus.current = false;
      focusInView(element);
    },
    [meta.pendingFocus]
  );

  return (
    <h2
      id={stepHeadingId(meta, step)}
      ref={focusOnArrival}
      tabIndex={-1}
      className="scroll-mt-24 text-heading-card font-semibold outline-none"
    >
      {children}
    </h2>
  );
}

interface WizardNavProps {
  backLabel: string;
  nextLabel: string;
  submitLabel: string;
  submittingLabel: string;
}

/** Back (hidden on the first step) and Continue, which is Send on the last. */
function WizardNav({ backLabel, nextLabel, submitLabel, submittingLabel }: WizardNavProps) {
  const {
    state: { step, total, status },
    actions,
  } = useWizard();
  if (status === 'done') return null;

  const submitting = status === 'submitting';
  const primaryLabel = step < total ? nextLabel : submitting ? submittingLabel : submitLabel;

  return (
    <div
      data-wizard-nav
      className="flex items-center justify-between gap-3 border-t bg-surface-subtle px-5 py-4 sm:px-7"
    >
      <Button
        type="button"
        variant="line"
        size="touch"
        disabled={submitting}
        data-hidden={step === 1 || undefined}
        className="data-hidden:invisible"
        onClick={actions.back}
      >
        {backLabel}
      </Button>
      {/*
        A native button styled with `buttonVariants`: while sending it is
        aria-disabled, not disabled, so focus stays on it. <Button> with
        focusableWhenDisabled is never :disabled, so it would not dim, and
        the shadcn/no-restyle lint rule rejects a dimming class on it.
      */}
      <button
        type="submit"
        aria-disabled={submitting || undefined}
        className={cn(
          buttonVariants({ variant: 'primary', size: 'touch' }),
          'aria-disabled:opacity-50'
        )}
      >
        {primaryLabel}
      </button>
    </div>
  );
}

/** The review list on the last step. Rows are `Wizard.SummaryItem`s. */
function WizardSummary({ children, ...props }: ComponentProps<'dl'>) {
  return (
    <dl data-wizard-summary className="grid divide-y rounded-md border" {...props}>
      {children}
    </dl>
  );
}

interface WizardSummaryItemProps {
  /** The step the "Edit" button returns to. */
  step: number;
  label: string;
  editText: string;
  /** Accessible name of the edit button, e.g. "Editar Tu proyecto". */
  editLabel: string;
  children: ReactNode;
}

function WizardSummaryItem({ step, label, editText, editLabel, children }: WizardSummaryItemProps) {
  const { actions } = useWizard();

  return (
    <div className="grid gap-0.5 px-4 py-3">
      <dt className="text-meta text-muted-foreground">{label}</dt>
      <dd className="flex items-start justify-between gap-4 text-control">
        <span className="min-w-0 break-words whitespace-pre-line">{children}</span>
        <Button
          type="button"
          variant="link-arrow"
          size="inline"
          aria-label={editLabel}
          onClick={() => actions.goTo(step)}
        >
          {editText}
        </Button>
      </dd>
    </div>
  );
}

interface WizardDoneProps {
  title: string;
  body: string;
  restartLabel: string;
}

/** The success panel. It only mounts after a completed submit and takes focus. */
function WizardDone({ title, body, restartLabel }: WizardDoneProps) {
  const { state, actions, meta } = useWizard();

  const focusOnMount = useCallback(
    (element: HTMLDivElement | null) => {
      if (!element) return;
      meta.pendingFocus.current = false;
      focusInView(element);
    },
    [meta.pendingFocus]
  );

  if (state.status !== 'done') return null;

  return (
    <div
      ref={focusOnMount}
      tabIndex={-1}
      data-wizard-done
      aria-labelledby={`${meta.id}-done`}
      role="region"
      className="grid justify-items-start gap-4 px-7 py-9 outline-none max-sm:px-5"
    >
      <span
        aria-hidden="true"
        className="grid size-11 place-items-center rounded-full bg-success-subtle text-success"
      >
        <CheckIcon className="size-5" />
      </span>
      <h2 id={`${meta.id}-done`} className="text-heading-card font-semibold">
        {title}
      </h2>
      <p className="max-w-prose text-muted-foreground">{body}</p>
      <Button type="button" variant="ghost" size="touch" onClick={actions.reset}>
        {restartLabel}
      </Button>
    </div>
  );
}

export const Wizard = {
  Root: WizardRoot,
  Progress: WizardProgress,
  Form: WizardForm,
  Viewport: WizardViewport,
  Step: WizardStep,
  Heading: WizardHeading,
  Nav: WizardNav,
  Summary: WizardSummary,
  SummaryItem: WizardSummaryItem,
  Done: WizardDone,
};
