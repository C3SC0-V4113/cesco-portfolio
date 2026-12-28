import { Controller, useFormContext } from 'react-hook-form';

import { Checkbox } from '@/components/ui/checkbox';
import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { useStartCopy } from '@/features/start/components/start-copy';
import { Wizard } from '@/features/start/components/wizard/wizard';
import { type StartFormValues } from '@/features/start/shared/start-form';
import { assetOptions, type AssetOption } from '@/features/start/shared/start-schema';

import { OptionalMark, StartFieldError, useStartField } from './start-field';

/**
 * "Nada todavía" excludes the other options: checking it clears them, and
 * checking any other option clears it.
 */
export function toggleAsset(
  current: readonly AssetOption[],
  option: AssetOption,
  checked: boolean
): AssetOption[] {
  if (!checked) return current.filter((value) => value !== option);
  if (option === 'nothing') return ['nothing'];
  return [...current.filter((value) => value !== 'nothing' && value !== option), option];
}

/** Step 3: what the visitor already has, as checkbox choice cards, and notes. */
export function AssetsStep() {
  const copy = useStartCopy().assets;
  const { control, register } = useFormContext<StartFormValues>();
  const assets = useStartField('assets');
  const notes = useStartField('notes');

  return (
    <>
      <FieldSet
        data-invalid={assets.invalid || undefined}
        aria-describedby={assets.describedBy(true)}
      >
        <FieldLegend>
          <Wizard.Heading>{copy.title}</Wizard.Heading>
        </FieldLegend>
        <FieldDescription id={assets.hintId}>{copy.hint}</FieldDescription>
        <Controller
          name="assets"
          control={control}
          render={({ field: { ref, value, onChange, onBlur, name } }) => {
            const selected = new Set(value);
            return (
              <div className="grid grid-cols-[repeat(auto-fit,minmax(--spacing(45),1fr))] gap-2.5">
                {assetOptions.map((option, index) => (
                  <FieldLabel key={option} htmlFor={`${assets.id}-${option}`}>
                    <Field orientation="horizontal">
                      <Checkbox
                        id={`${assets.id}-${option}`}
                        name={name}
                        value={option}
                        ref={index === 0 ? ref : undefined}
                        checked={selected.has(option)}
                        onCheckedChange={(checked) => onChange(toggleAsset(value, option, checked))}
                        onBlur={onBlur}
                      />
                      <FieldTitle>{copy.options[option]}</FieldTitle>
                    </Field>
                  </FieldLabel>
                ))}
              </div>
            );
          }}
        />
        <StartFieldError field={assets} />
      </FieldSet>
      <Field data-invalid={notes.invalid || undefined}>
        <FieldLabel htmlFor={notes.id}>
          {copy.notes} <OptionalMark />
        </FieldLabel>
        <Textarea
          id={notes.id}
          rows={3}
          aria-invalid={notes.invalid || undefined}
          aria-describedby={notes.describedBy(false)}
          {...register('notes')}
        />
        <StartFieldError field={notes} />
      </Field>
    </>
  );
}
