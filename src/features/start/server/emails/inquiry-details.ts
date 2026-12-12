import { emailCopy, type SummaryField } from './copy';

import type { DetailRow } from './layout';
import type { StartSubmission } from '@/features/start/shared/start-schema';
import type { Locale } from '@/i18n/messages';

/**
 * The submission as label/value rows in `locale`, in wizard order, labelled for
 * the owner or for the visitor.
 */
export function inquiryDetails(
  submission: StartSubmission,
  locale: Locale,
  reader: 'owner' | 'visitor'
): DetailRow[] {
  const copy = emailCopy[locale];
  const labels: Record<SummaryField, string> =
    reader === 'owner' ? copy.fields : copy.visitor.fields;
  const orEmpty = (value: string | undefined) =>
    value && value.length > 0 ? value : copy.notSpecified;

  return [
    { label: labels.projectType, value: copy.projectTypes[submission.projectType] },
    { label: labels.business, value: submission.business },
    { label: labels.audience, value: orEmpty(submission.audience) },
    { label: labels.currentSite, value: orEmpty(submission.currentSite) },
    {
      label: labels.assets,
      value: orEmpty(submission.assets.map((asset) => copy.assets[asset]).join(', ')),
    },
    { label: labels.notes, value: orEmpty(submission.notes) },
    { label: labels.goal, value: submission.goal },
  ];
}
