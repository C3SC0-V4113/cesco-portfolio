import { emailCopy } from './copy';
import { assetLabels } from './inquiry-details';
import { renderHtml, renderText, type EmailBody } from './layout';

import type { RenderedEmail } from './types';
import type { StartSubmission } from '@/features/start/shared/start-schema';

export interface VisitorConfirmationInput {
  id: string;
  submission: StartSubmission;
}

/**
 * The confirmation sent to the visitor, in the locale they used on the site.
 *
 * It goes to whatever address was typed into the form, so it must be useless
 * as a spam relay: no name, no free text and no URL from the submission, only
 * a fixed thank-you, labels from the wizard's fixed lists and the reference id.
 */
export function visitorConfirmationEmail({
  id,
  submission,
}: VisitorConfirmationInput): RenderedEmail {
  const copy = emailCopy[submission.locale];
  const body: EmailBody = {
    lang: submission.locale,
    title: copy.visitor.subject,
    paragraphs: [copy.visitor.greeting, copy.visitor.body, copy.visitor.summaryHeading],
    details: [
      {
        label: copy.visitor.fields.projectType,
        value: copy.projectTypes[submission.projectType],
      },
      { label: copy.visitor.fields.assets, value: assetLabels(submission, submission.locale) },
      { label: copy.visitor.fields.id, value: id },
    ],
    footer: [copy.visitor.noReplyHint, copy.visitor.signature],
  };

  return {
    subject: copy.visitor.subject,
    html: renderHtml(body),
    text: renderText(body),
  };
}
