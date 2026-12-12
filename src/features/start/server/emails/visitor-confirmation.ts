import { emailCopy } from './copy';
import { inquiryDetails } from './inquiry-details';
import { renderHtml, renderText, type EmailBody } from './layout';

import type { RenderedEmail } from './types';
import type { StartSubmission } from '@/features/start/shared/start-schema';

/** The copy sent to the visitor, in the locale they used on the site. */
export function visitorConfirmationEmail(submission: StartSubmission): RenderedEmail {
  const copy = emailCopy[submission.locale];
  const body: EmailBody = {
    lang: submission.locale,
    title: copy.visitor.subject,
    paragraphs: [
      copy.visitor.greeting(submission.name),
      copy.visitor.body,
      copy.visitor.summaryHeading,
    ],
    details: inquiryDetails(submission, submission.locale, 'visitor'),
    footer: [copy.visitor.noReplyHint, copy.visitor.signature],
  };

  return {
    subject: copy.visitor.subject,
    html: renderHtml(body),
    text: renderText(body),
  };
}
