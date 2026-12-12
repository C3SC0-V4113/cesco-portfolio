import { useFormContext } from 'react-hook-form';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { useStartCopy } from '@/features/start/components/start-copy';
import { Wizard } from '@/features/start/components/wizard/wizard';
import { type StartFormValues } from '@/features/start/shared/start-form';

import { StartFieldError, useStartField } from './start-field';

/** Step 4: what should change if the project goes well. */
export function GoalStep() {
  const copy = useStartCopy().goal;
  const { register } = useFormContext<StartFormValues>();
  const goal = useStartField('goal');

  return (
    <>
      <Wizard.Heading>{copy.title}</Wizard.Heading>
      <Field data-invalid={goal.invalid || undefined}>
        <FieldLabel htmlFor={goal.id}>{copy.goal}</FieldLabel>
        <Textarea
          id={goal.id}
          rows={4}
          aria-invalid={goal.invalid || undefined}
          aria-describedby={goal.describedBy(true)}
          {...register('goal')}
        />
        <FieldDescription id={goal.hintId}>{copy.hint}</FieldDescription>
        <StartFieldError field={goal} />
      </Field>
    </>
  );
}
