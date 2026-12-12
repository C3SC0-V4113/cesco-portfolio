import { emailCopy } from './copy';
import { inquiryDetails } from './inquiry-details';
import { renderHtml, renderText, type EmailBody } from './layout';

import type { RenderedEmail } from './types';
import type { StartSubmission } from '@/features/start/shared/start-schema';
import type { Locale } from '@/i18n/messages';

export interface OwnerNotificationInput {
  id: string;
  submission: StartSubmission;
  /** The owner's language; the visitor's locale is listed as a field. */
  locale: Locale;
}

/** The notification sent to `INQUIRY_TO` with every field of the inquiry. */
export function ownerNotificationEmail({
  id,
  submission,
  locale,
}: OwnerNotificationInput): RenderedEmail {
  const copy = emailCopy[locale];
  const body: EmailBody = {
    lang: locale,
    title: copy.owner.heading,
    heading: copy.owner.heading,
    paragraphs: [copy.owner.intro],
    details: [
      { label: copy.fields.name, value: submission.name },
      { label: copy.fields.email, value: submission.email },
      ...inquiryDetails(submission, locale, 'owner'),
      { label: copy.fields.locale, value: copy.localeNames[submission.locale] },
      { label: copy.fields.id, value: id },
    ],
    footer: [copy.owner.replyHint],
  };

  return {
    subject: copy.owner.subject(submission.name, copy.projectTypes[submission.projectType]),
    html: renderHtml(body),
    text: renderText(body),
  };
}
