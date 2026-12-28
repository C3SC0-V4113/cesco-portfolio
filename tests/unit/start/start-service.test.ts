import { describe, expect, it, vi } from 'vitest';

import {
  EMAIL_THROTTLE_LIMIT,
  EMAIL_THROTTLE_WINDOW_MS,
  submitInquiry,
  toInquiryRow,
  type StartServiceDeps,
} from '@/features/start/server/start-service';

import { createFakeStore } from './doubles';
import { validSubmission } from './fixtures';

import type { EmailMessage, SendEmail } from '@/lib/email';

const id = '7f1c2a4e-0000-4000-8000-000000000001';
const now = new Date('2026-12-12T08:00:00.000Z');

function setup({ owner = true, visitor = true, recent = 1 } = {}) {
  const { store, events } = createFakeStore([], recent);
  const sendEmail = vi.fn<SendEmail>(async (message: EmailMessage) => {
    const isOwner = message.to === 'owner@example.com';
    events.push(`send:${isOwner ? 'owner' : 'visitor'}`);
    return isOwner ? owner : visitor;
  });
  const deps: StartServiceDeps = {
    store,
    sendEmail,
    inquiryTo: 'owner@example.com',
    now: () => now,
    uuid: () => id,
  };
  return { deps, store, sendEmail, events };
}

describe('toInquiryRow', () => {
  it('stores empty optional fields as null and both statuses as pending', () => {
    const row = toInquiryRow(id, now, {
      ...validSubmission,
      audience: '',
      currentSite: '',
      notes: undefined,
    });

    expect(row).toMatchObject({
      id,
      createdAt: now,
      audience: null,
      currentSite: null,
      notes: null,
      assets: ['brand', 'domain'],
      emailStatus: 'pending',
      confirmationStatus: 'pending',
    });
  });
});

describe('submitInquiry', () => {
  it('writes the row before sending any email, then records both as sent', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { deps, events, store } = setup();

    await expect(submitInquiry(deps, validSubmission)).resolves.toEqual({ id });

    expect(events[0]).toBe(`insert:${id}`);
    expect(events[1]).toBe(`count:${validSubmission.email}`);
    expect(events.slice(2, 4).sort()).toEqual(['send:owner', 'send:visitor']);
    expect(events[4]).toBe(`update:${id}:sent:sent`);
    expect(store.insert).toHaveBeenCalledWith(toInquiryRow(id, now, validSubmission));
  });

  it('sends the owner every field with the visitor as reply-to, and the visitor their copy', async () => {
    const { deps, sendEmail } = setup();

    await submitInquiry(deps, validSubmission);

    const messages = sendEmail.mock.calls.map(([message]) => message);
    const owner = messages.find((message) => message.to === 'owner@example.com');
    const visitor = messages.find((message) => message.to === validSubmission.email);
    expect(owner?.replyTo).toBe(validSubmission.email);
    expect(owner?.text).toContain(id);
    expect(visitor?.replyTo).toBe('owner@example.com');
    expect(visitor?.subject).toBe('Recibí tu proyecto');
  });

  it('keeps the row and marks the failed email when Resend fails', async () => {
    const { deps, events } = setup({ owner: false });

    await expect(submitInquiry(deps, validSubmission)).resolves.toEqual({ id });

    expect(events).toContain(`insert:${id}`);
    expect(events.at(-1)).toBe(`update:${id}:failed:sent`);
  });

  it('records both as failed when every email fails', async () => {
    const { deps, events } = setup({ owner: false, visitor: false });

    await submitInquiry(deps, validSubmission);

    expect(events.at(-1)).toBe(`update:${id}:failed:failed`);
  });

  it('marks the owner email failed without sending when INQUIRY_TO is missing', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { deps, events, sendEmail } = setup();

    await submitInquiry({ ...deps, inquiryTo: undefined }, validSubmission);

    expect(sendEmail).toHaveBeenCalledOnce();
    expect(events.at(-1)).toBe(`update:${id}:failed:sent`);
  });

  it('throws and sends nothing when the row cannot be written', async () => {
    const { deps, sendEmail, store } = setup();
    store.insert.mockRejectedValueOnce(new Error('D1_ERROR'));

    await expect(submitInquiry(deps, validSubmission)).rejects.toThrow('D1_ERROR');

    expect(sendEmail).not.toHaveBeenCalled();
    expect(store.updateStatuses).not.toHaveBeenCalled();
  });

  it('still succeeds when the statuses cannot be updated', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { deps, store } = setup();
    store.updateStatuses.mockRejectedValueOnce(new Error('D1_ERROR'));

    await expect(submitInquiry(deps, validSubmission)).resolves.toEqual({ id });

    expect(error).toHaveBeenCalled();
  });

  it('counts the address over the last hour, including the new row', async () => {
    const { deps, store } = setup();

    await submitInquiry(deps, validSubmission);

    expect(store.countByEmailSince).toHaveBeenCalledWith(
      validSubmission.email,
      new Date(now.getTime() - EMAIL_THROTTLE_WINDOW_MS)
    );
  });

  it('still sends when the address has 3 inquiries in the hour, this one included', async () => {
    const { deps, events, sendEmail } = setup({ recent: EMAIL_THROTTLE_LIMIT });

    await submitInquiry(deps, validSubmission);

    expect(sendEmail).toHaveBeenCalledTimes(2);
    expect(events.at(-1)).toBe(`update:${id}:sent:sent`);
  });

  it('stores the row but skips both emails once the address already sent 3 within the hour', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { deps, events, sendEmail, store } = setup({ recent: EMAIL_THROTTLE_LIMIT + 1 });

    await expect(submitInquiry(deps, validSubmission)).resolves.toEqual({ id });

    expect(store.insert).toHaveBeenCalledOnce();
    expect(sendEmail).not.toHaveBeenCalled();
    expect(events.at(-1)).toBe(`update:${id}:skipped:skipped`);
  });

  it('notifies only the owner when the recent count cannot be read', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { deps, events, sendEmail, store } = setup();
    store.countByEmailSince.mockRejectedValueOnce(new Error('D1_ERROR'));

    await submitInquiry(deps, validSubmission);

    expect(sendEmail).toHaveBeenCalledOnce();
    expect(sendEmail.mock.calls[0]![0].to).toBe('owner@example.com');
    expect(events.at(-1)).toBe(`update:${id}:sent:skipped`);
  });

  it('uses a new id from uuid and the time from now', async () => {
    const { deps, store } = setup();
    const otherId = '7f1c2a4e-0000-4000-8000-000000000002';

    await submitInquiry({ ...deps, uuid: () => otherId }, validSubmission);

    expect(store.insert.mock.calls[0]![0]).toMatchObject({ id: otherId, createdAt: now });
  });
});
