import { emailCopy } from './copy';

import type { DetailRow } from './layout';
import type { StartSubmission } from '@/features/start/shared/start-schema';
import type { Locale } from '@/i18n/messages';

/** The asset labels in `locale`, or "not specified" when none was checked. */
export function assetLabels(submission: StartSubmission, locale: Locale): string {
  const copy = emailCopy[locale];
  const labels = submission.assets.map((asset) => copy.assets[asset]).join(', ');
  return labels.length > 0 ? labels : copy.notSpecified;
}

/** The whole submission as label/value rows for the owner, in wizard order. */
export function inquiryDetails(submission: StartSubmission, locale: Locale): DetailRow[] {
  const copy = emailCopy[locale];
  const labels = copy.fields;
  const orEmpty = (value: string | undefined) =>
    value && value.length > 0 ? value : copy.notSpecified;

  return [
    { label: labels.projectType, value: copy.projectTypes[submission.projectType] },
    { label: labels.business, value: submission.business },
    { label: labels.audience, value: orEmpty(submission.audience) },
    { label: labels.currentSite, value: orEmpty(submission.currentSite) },
    { label: labels.assets, value: assetLabels(submission, locale) },
    { label: labels.notes, value: orEmpty(submission.notes) },
    { label: labels.goal, value: submission.goal },
  ];
}
