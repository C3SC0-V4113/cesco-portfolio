import { cn } from 'cn';
import { AlertCircleIcon } from 'lucide-react';
import { Fragment } from 'react';
import { FormProvider } from 'react-hook-form';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button, buttonVariants } from '@/components/ui/button';
import { useStartFormController } from '@/features/start/hooks/use-start-form-controller';
import { type Locale } from '@/i18n/messages';

import { StartCopyContext, type StartCopy } from './start-copy';
import { AssetsStep } from './steps/assets-step';
import { ContactStep } from './steps/contact-step';
import { GoalStep } from './steps/goal-step';
import { ProjectStep } from './steps/project-step';
import { ProjectTypeStep } from './steps/project-type-step';
import { Wizard } from './wizard/wizard';
import { useWizard } from './wizard/wizard-context';

/** Throws the draft away: the wizard empties and returns to step 1. */
function DiscardDraftButton({ label }: { label: string }) {
  const { actions } = useWizard();
  return (
    <button
      type="button"
      onClick={actions.reset}
      className={cn(buttonVariants({ variant: 'link', size: 'touch' }), 'px-0')}
    >
      {label}
    </button>
  );
}

interface StartWizardProps {
  copy: StartCopy;
  locale: Locale;
  /** `PUBLIC_TURNSTILE_SITE_KEY`, read by the Astro page at build time. */
  turnstileSiteKey: string;
}

/**
 * The Start island: five steps, a review and the success panel. Copy comes
 * from the page in its own locale; the controller owns every piece of state.
 */
export function StartWizard({ copy, locale, turnstileSiteKey }: StartWizardProps) {
  const controller = useStartFormController({ locale });
  const { wizard } = controller;
  const draftText = controller.draftStatus === 'none' ? null : copy.draft[controller.draftStatus];

  return (
    <StartCopyContext value={copy}>
      <FormProvider {...controller.form}>
        <Wizard.Root {...wizard}>
          <div className="grid gap-7">
            <Wizard.Progress template={copy.progress.step} doneLabel={copy.progress.done}>
              <span aria-live="polite">{draftText}</span>
              {draftText ? <DiscardDraftButton label={copy.draft.discard} /> : null}
            </Wizard.Progress>
            <Wizard.Form
              aria-label={copy.formLabel}
              data-start-form
              className="overflow-hidden rounded-lg border bg-background shadow-md"
            >
              <Wizard.Viewport>
                <Fragment key={controller.resetKey}>
                  <Wizard.Step step={1}>
                    <ProjectTypeStep />
                  </Wizard.Step>
                  <Wizard.Step step={2}>
                    <ProjectStep />
                  </Wizard.Step>
                  <Wizard.Step step={3}>
                    <AssetsStep />
                  </Wizard.Step>
                  <Wizard.Step step={4}>
                    <GoalStep />
                  </Wizard.Step>
                  <Wizard.Step step={5}>
                    <ContactStep
                      siteKey={turnstileSiteKey}
                      locale={locale}
                      verificationKey={controller.verificationKey}
                      onVerificationToken={controller.setVerificationToken}
                    />
                  </Wizard.Step>
                </Fragment>
                <Wizard.Done
                  title={copy.done.title}
                  body={copy.done.body}
                  restartLabel={copy.done.restart}
                />
                {controller.submitFailure && wizard.status !== 'done' ? (
                  <div className="px-5 pb-5 sm:px-7 sm:pb-7">
                    <Alert variant="destructive" data-start-error>
                      <AlertCircleIcon aria-hidden="true" />
                      <AlertTitle>{copy.submitError.title}</AlertTitle>
                      <AlertDescription>
                        <div className="grid justify-items-start gap-3">
                          <p>
                            {controller.submitFailure === 'rateLimited'
                              ? copy.submitError.rateLimited
                              : copy.submitError.body}
                          </p>
                          <Button
                            type="button"
                            variant="outline"
                            size="touch"
                            onClick={controller.retry}
                          >
                            {copy.submitError.retry}
                          </Button>
                        </div>
                      </AlertDescription>
                    </Alert>
                  </div>
                ) : null}
              </Wizard.Viewport>
              <Wizard.Nav
                backLabel={copy.nav.back}
                nextLabel={copy.nav.next}
                submitLabel={copy.nav.submit}
                submittingLabel={copy.nav.submitting}
              />
            </Wizard.Form>
          </div>
        </Wizard.Root>
      </FormProvider>
    </StartCopyContext>
  );
}
