import { describe, expect, it, vi } from 'vitest';

import { createEmailSender, sendEmail, type EmailMessage } from '@/lib/email';

const message: EmailMessage = {
  to: 'owner@example.com',
  subject: 'Hello',
  html: '<p>Hello</p>',
  text: 'Hello',
  replyTo: 'visitor@example.com',
};

const config = { apiKey: 're_test', from: 'Site <hola@example.com>' };

describe('sendEmail', () => {
  it('posts the message to Resend and resolves true when it is accepted', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}', { status: 200 }));

    await expect(sendEmail({ ...config, fetch: fetchMock }, message)).resolves.toBe(true);

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://api.resend.com/emails');
    expect(init?.method).toBe('POST');
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer re_test');
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    expect(JSON.parse(String(init?.body))).toEqual({
      from: config.from,
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
      reply_to: message.replyTo,
    });
  });

  it('resolves false when Resend rejects the message', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}', { status: 422 }));

    await expect(sendEmail({ ...config, fetch: fetchMock }, message)).resolves.toBe(false);
  });

  it('resolves false instead of throwing on a network error or timeout', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockRejectedValue(new DOMException('The operation timed out.', 'TimeoutError'));

    await expect(sendEmail({ ...config, fetch: fetchMock }, message)).resolves.toBe(false);
  });

  it('does not call Resend without an API key or sender', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const fetchMock = vi.fn<typeof fetch>();

    await expect(
      sendEmail({ apiKey: undefined, from: config.from, fetch: fetchMock }, message)
    ).resolves.toBe(false);
    await expect(
      sendEmail({ apiKey: config.apiKey, from: '', fetch: fetchMock }, message)
    ).resolves.toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('createEmailSender', () => {
  it('binds the configuration', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}', { status: 200 }));
    const send = createEmailSender({ ...config, fetch: fetchMock });

    await expect(send(message)).resolves.toBe(true);
    expect(fetchMock).toHaveBeenCalledOnce();
  });
});
