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

/**
 * Emails are skipped once the same address has sent this many inquiries within
 * `EMAIL_THROTTLE_WINDOW_MS`, so the form cannot be used to flood an inbox
 * (the visitor's or the owner's). The rows are still stored.
 */
export const EMAIL_THROTTLE_LIMIT = 3;
export const EMAIL_THROTTLE_WINDOW_MS = 60 * 60 * 1000;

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
 * (`sent`, `failed` or `skipped` when the address is throttled) and never make
 * the submission fail.
 */
export async function submitInquiry(
  deps: StartServiceDeps,
  submission: StartSubmission
): Promise<{ id: string }> {
  const id = deps.uuid();
  const createdAt = deps.now();

  await deps.store.insert(toInquiryRow(id, createdAt, submission));

  const delivery = await deliveryPlan(deps, submission, createdAt, id);

  const notifyOwner = async (): Promise<DeliveryStatus> => {
    if (!delivery.owner) return 'skipped';
    if (!deps.inquiryTo) {
      console.error(`Owner notification for inquiry ${id} not sent: INQUIRY_TO is not configured.`);
      return 'failed';
    }
    const sent = await deps.sendEmail({
      to: deps.inquiryTo,
      replyTo: submission.email,
      ...ownerNotificationEmail({ id, submission, locale: deps.ownerLocale ?? 'es' }),
    });
    return toStatus(sent);
  };

  const confirmToVisitor = async (): Promise<DeliveryStatus> => {
    if (!delivery.visitor) return 'skipped';
    const sent = await deps.sendEmail({
      to: submission.email,
      replyTo: deps.inquiryTo,
      ...visitorConfirmationEmail({ id, submission }),
    });
    return toStatus(sent);
  };

  const [emailStatus, confirmationStatus] = await Promise.all([notifyOwner(), confirmToVisitor()]);

  try {
    await deps.store.updateStatuses(id, { emailStatus, confirmationStatus });
  } catch (error) {
    // The inquiry is stored; only its delivery statuses stay `pending`.
    console.error(`Could not record the email statuses of inquiry ${id}.`, error);
  }

  return { id };
}

/**
 * Which emails to send. The count includes the row just written. If it cannot
 * be read, the owner is still notified (that inbox is ours) but the visitor
 * confirmation is skipped, failing closed on the address we do not control.
 */
async function deliveryPlan(
  deps: StartServiceDeps,
  submission: StartSubmission,
  createdAt: Date,
  id: string
): Promise<{ owner: boolean; visitor: boolean }> {
  try {
    const since = new Date(createdAt.getTime() - EMAIL_THROTTLE_WINDOW_MS);
    const recent = await deps.store.countByEmailSince(submission.email, since);
    const throttled = recent > EMAIL_THROTTLE_LIMIT;
    if (throttled) {
      console.warn(
        `Emails for inquiry ${id} skipped: ${recent} inquiries from the address within the hour.`
      );
    }
    return { owner: !throttled, visitor: !throttled };
  } catch (error) {
    console.error(
      `Could not count recent inquiries for ${id}; skipping the visitor confirmation.`,
      error
    );
    return { owner: true, visitor: false };
  }
}
