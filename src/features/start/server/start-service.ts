import { ownerNotificationEmail } from './emails/owner-notification';
import { visitorConfirmationEmail } from './emails/visitor-confirmation';

import type { InquiryStore } from './inquiry-store';
import type { DeliveryStatus, NewInquiry } from '@/db/schema';
import type { StartSubmission } from '@/features/start/shared/start-schema';
import type { Locale } from '@/i18n/messages';
import type { SendEmail } from '@/lib/email';

export interface StartServiceDeps {
  store: InquiryStore;
  sendEmail: SendEmail;
  /** `INQUIRY_TO`: where the owner notification goes. */
  inquiryTo: string | undefined;
  now: () => Date;
  uuid: () => string;
  /** The language of the owner notification. */
  ownerLocale?: Locale;
}

function emptyToNull(value: string | undefined): string | null {
  return value && value.length > 0 ? value : null;
}

export function toInquiryRow(id: string, createdAt: Date, submission: StartSubmission): NewInquiry {
  return {
    id,
    createdAt,
    locale: submission.locale,
    projectType: submission.projectType,
    business: submission.business,
    audience: emptyToNull(submission.audience),
    currentSite: emptyToNull(submission.currentSite),
    assets: submission.assets,
    notes: emptyToNull(submission.notes),
    goal: submission.goal,
    name: submission.name,
    email: submission.email,
    emailStatus: 'pending',
    confirmationStatus: 'pending',
  };
}

function toStatus(sent: boolean): DeliveryStatus {
  return sent ? 'sent' : 'failed';
}

/**
 * Stores a Start inquiry, then emails the owner and the visitor.
 *
 * The row is written first: if it fails, this throws and nothing is sent. Once
 * it exists the inquiry is safe, so email problems only change its statuses
 * (`sent` or `failed`) and never make the submission fail.
 */
export async function submitInquiry(
  deps: StartServiceDeps,
  submission: StartSubmission
): Promise<{ id: string }> {
  const id = deps.uuid();

  await deps.store.insert(toInquiryRow(id, deps.now(), submission));

  const notifyOwner = async () => {
    if (!deps.inquiryTo) {
      console.error(`Owner notification for inquiry ${id} not sent: INQUIRY_TO is not configured.`);
      return false;
    }
    return deps.sendEmail({
      to: deps.inquiryTo,
      replyTo: submission.email,
      ...ownerNotificationEmail({ id, submission, locale: deps.ownerLocale ?? 'es' }),
    });
  };

  const confirmToVisitor = () =>
    deps.sendEmail({
      to: submission.email,
      replyTo: deps.inquiryTo,
      ...visitorConfirmationEmail({ id, submission }),
    });

  const [ownerSent, visitorSent] = await Promise.all([notifyOwner(), confirmToVisitor()]);

  try {
    await deps.store.updateStatuses(id, {
      emailStatus: toStatus(ownerSent),
      confirmationStatus: toStatus(visitorSent),
    });
  } catch (error) {
    // The inquiry is stored; only its delivery statuses stay `pending`.
    console.error(`Could not record the email statuses of inquiry ${id}.`, error);
  }

  return { id };
}
