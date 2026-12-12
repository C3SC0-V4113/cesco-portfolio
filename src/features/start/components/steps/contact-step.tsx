import { useFormContext, useWatch } from 'react-hook-form';

import { Field, FieldLabel, FieldTitle } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useStartCopy } from '@/features/start/components/start-copy';
import { TurnstileWidget } from '@/features/start/components/turnstile-widget';
import { Wizard } from '@/features/start/components/wizard/wizard';
import { START_HONEYPOT_FIELD, type StartFormValues } from '@/features/start/shared/start-form';
import { type Locale } from '@/i18n/messages';

import { StartFieldError, useStartField } from './start-field';

/**
 * A field people never see: off-screen, out of the tab order and hidden from
 * assistive technology. Bots that fill every input give themselves away.
 */
function HoneypotField() {
  const copy = useStartCopy().contact;
  const { register } = useFormContext<StartFormValues>();

  return (
    <div aria-hidden="true" className="sr-only">
      <label>
        {copy.honeypot}
        <input type="text" tabIndex={-1} autoComplete="off" {...register(START_HONEYPOT_FIELD)} />
      </label>
    </div>
  );
}

/** The editable review of steps 1–4. */
function StartSummary() {
  const copy = useStartCopy();
  const { control } = useFormContext<StartFormValues>();
  const [projectType, business, audience, currentSite, assets, goal] = useWatch({
    control,
    name: ['projectType', 'business', 'audience', 'currentSite', 'assets', 'goal'],
  });
  const { labels } = copy.summary;
  const orEmpty = (value: string | undefined) => value?.trim() || copy.summary.empty;

  const rows = [
    {
      key: 'projectType',
      step: 1,
      value: projectType ? copy.projectType.options[projectType].title : undefined,
    },
    { key: 'business', step: 2, value: business },
    { key: 'audience', step: 2, value: audience },
    { key: 'currentSite', step: 2, value: currentSite },
    {
      key: 'assets',
      step: 3,
      value: assets.map((option) => copy.assets.options[option]).join(', '),
    },
    { key: 'goal', step: 4, value: goal },
  ] as const;

  return (
    <div className="grid gap-2">
      <FieldTitle>{copy.summary.title}</FieldTitle>
      <Wizard.Summary>
        {rows.map((row) => (
          <Wizard.SummaryItem
            key={row.key}
            step={row.step}
            label={labels[row.key]}
            editText={copy.summary.edit}
            editLabel={copy.summary.editLabel.replace('{label}', labels[row.key])}
          >
            {orEmpty(row.value)}
          </Wizard.SummaryItem>
        ))}
      </Wizard.Summary>
    </div>
  );
}

interface ContactStepProps {
  siteKey: string;
  locale: Locale;
  /** Changes after a failed submit, so the widget remounts with a fresh token. */
  verificationKey: number;
  onVerificationToken: (token: string) => void;
}

/** Step 5: name and email, the summary, and the Turnstile check. */
export function ContactStep({
  siteKey,
  locale,
  verificationKey,
  onVerificationToken,
}: ContactStepProps) {
  const copy = useStartCopy().contact;
  const { register } = useFormContext<StartFormValues>();
  const name = useStartField('name');
  const email = useStartField('email');
  const verification = useStartField('turnstileToken');

  return (
    <>
      <Wizard.Heading>{copy.title}</Wizard.Heading>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field data-invalid={name.invalid || undefined}>
          <FieldLabel htmlFor={name.id}>{copy.name}</FieldLabel>
          <Input
            id={name.id}
            autoComplete="name"
            aria-invalid={name.invalid || undefined}
            aria-describedby={name.describedBy(false)}
            {...register('name')}
          />
          <StartFieldError field={name} />
        </Field>
        <Field data-invalid={email.invalid || undefined}>
          <FieldLabel htmlFor={email.id}>{copy.email}</FieldLabel>
          <Input
            id={email.id}
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            aria-invalid={email.invalid || undefined}
            aria-describedby={email.describedBy(false)}
            {...register('email')}
          />
          <StartFieldError field={email} />
        </Field>
      </div>
      <HoneypotField />
      <StartSummary />
      <div className="grid gap-2">
        <TurnstileWidget
          key={verificationKey}
          siteKey={siteKey}
          locale={locale}
          onToken={onVerificationToken}
        />
        <StartFieldError field={verification} />
      </div>
    </>
  );
}
