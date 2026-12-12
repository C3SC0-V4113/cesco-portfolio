export interface EmailMessage {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  /** Where replies go, e.g. the visitor's address on the owner notification. */
  replyTo?: string;
}

export interface EmailConfig {
  apiKey: string | undefined;
  /** Sender, e.g. `Francisco Valle <hola@cescovalle.com>`, on a domain verified in Resend. */
  from: string | undefined;
  /** Injected in tests; defaults to the global `fetch`. */
  fetch?: typeof fetch;
  timeoutMs?: number;
}

export type SendEmail = (message: EmailMessage) => Promise<boolean>;

const RESEND_ENDPOINT = 'https://api.resend.com/emails';
const DEFAULT_TIMEOUT_MS = 5000;

/**
 * Minimal Resend wrapper: one `fetch` POST, no SDK. It never throws and resolves
 * to whether Resend accepted the message, so a slow or failing Resend can only
 * mark an email as failed, never break the request that triggered it.
 * `AbortSignal.timeout` caps the wait.
 */
export async function sendEmail(config: EmailConfig, message: EmailMessage): Promise<boolean> {
  if (!config.apiKey || !config.from) {
    console.error('Email not sent: RESEND_API_KEY or EMAIL_FROM is not configured.');
    return false;
  }

  const request = config.fetch ?? fetch;

  try {
    const response = await request(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: config.from,
        to: message.to,
        subject: message.subject,
        html: message.html,
        text: message.text,
        reply_to: message.replyTo,
      }),
      signal: AbortSignal.timeout(config.timeoutMs ?? DEFAULT_TIMEOUT_MS),
    });

    if (!response.ok) {
      console.error(`Resend rejected the email with status ${response.status}.`);
    }
    return response.ok;
  } catch (error) {
    console.error('Failed to send email via Resend.', error);
    return false;
  }
}

/** Binds the configuration once, for callers that only need to send. */
export function createEmailSender(config: EmailConfig): SendEmail {
  return (message) => sendEmail(config, message);
}
