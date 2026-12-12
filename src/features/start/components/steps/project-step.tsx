import { useFormContext } from 'react-hook-form';

import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useStartCopy } from '@/features/start/components/start-copy';
import { Wizard } from '@/features/start/components/wizard/wizard';
import { type StartFormValues } from '@/features/start/shared/start-form';

import { OptionalMark, StartFieldError, useStartField } from './start-field';

/** Step 2: what the business does, who will use it and the current site. */
export function ProjectStep() {
  const copy = useStartCopy().project;
  const { register } = useFormContext<StartFormValues>();
  const business = useStartField('business');
  const audience = useStartField('audience');
  const currentSite = useStartField('currentSite');

  return (
    <>
      <Wizard.Heading>{copy.title}</Wizard.Heading>
      <FieldGroup>
        <Field data-invalid={business.invalid || undefined}>
          <FieldLabel htmlFor={business.id}>{copy.business}</FieldLabel>
          <Textarea
            id={business.id}
            rows={3}
            aria-invalid={business.invalid || undefined}
            aria-describedby={business.describedBy(false)}
            {...register('business')}
          />
          <StartFieldError field={business} />
        </Field>
        <Field data-invalid={audience.invalid || undefined}>
          <FieldLabel htmlFor={audience.id}>{copy.audience}</FieldLabel>
          <Input
            id={audience.id}
            aria-invalid={audience.invalid || undefined}
            aria-describedby={audience.describedBy(true)}
            {...register('audience')}
          />
          <FieldDescription id={audience.hintId}>{copy.audienceHint}</FieldDescription>
          <StartFieldError field={audience} />
        </Field>
        <Field data-invalid={currentSite.invalid || undefined}>
          <FieldLabel htmlFor={currentSite.id}>
            {copy.currentSite} <OptionalMark />
          </FieldLabel>
          <Input
            id={currentSite.id}
            type="url"
            inputMode="url"
            autoComplete="url"
            placeholder={copy.currentSitePlaceholder}
            aria-invalid={currentSite.invalid || undefined}
            aria-describedby={currentSite.describedBy(false)}
            {...register('currentSite')}
          />
          <StartFieldError field={currentSite} />
        </Field>
      </FieldGroup>
    </>
  );
}
