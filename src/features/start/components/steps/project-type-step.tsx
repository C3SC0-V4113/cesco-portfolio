import { Controller, useFormContext } from 'react-hook-form';

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from '@/components/ui/field';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useStartCopy } from '@/features/start/components/start-copy';
import { Wizard } from '@/features/start/components/wizard/wizard';
import { type StartFormValues } from '@/features/start/shared/start-form';
import { projectTypes } from '@/features/start/shared/start-schema';

import { StartFieldError, useStartField } from './start-field';

/** Step 1: what kind of project, as radio choice cards. */
export function ProjectTypeStep() {
  const copy = useStartCopy().projectType;
  const { control } = useFormContext<StartFormValues>();
  const field = useStartField('projectType');

  return (
    <Controller
      name="projectType"
      control={control}
      render={({ field: { ref, name, value, onChange, onBlur } }) => (
        <FieldSet data-invalid={field.invalid || undefined}>
          <FieldLegend>
            <Wizard.Heading>{copy.title}</Wizard.Heading>
          </FieldLegend>
          <FieldDescription id={field.hintId}>{copy.hint}</FieldDescription>
          <RadioGroup
            name={name}
            value={value ?? null}
            onValueChange={(next) => onChange(next)}
            aria-invalid={field.invalid || undefined}
            aria-describedby={field.describedBy(true)}
            className="grid-cols-[repeat(auto-fit,minmax(--spacing(50),1fr))]"
          >
            {projectTypes.map((type, index) => (
              <FieldLabel key={type} htmlFor={`${field.id}-${type}`}>
                <Field orientation="horizontal">
                  <RadioGroupItem
                    value={type}
                    id={`${field.id}-${type}`}
                    // React Hook Form focuses this ref when the step has no choice.
                    ref={index === 0 ? ref : undefined}
                    onBlur={onBlur}
                    aria-invalid={field.invalid || undefined}
                  />
                  <FieldContent>
                    <FieldTitle>{copy.options[type].title}</FieldTitle>
                    <FieldDescription>{copy.options[type].body}</FieldDescription>
                  </FieldContent>
                </Field>
              </FieldLabel>
            ))}
          </RadioGroup>
          <StartFieldError field={field} />
        </FieldSet>
      )}
    />
  );
}
