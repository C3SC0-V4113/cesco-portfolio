import { describe, expect, it, vi } from 'vitest';

import {
  submitInquiry,
  toInquiryRow,
  type StartServiceDeps,
} from '@/features/start/server/start-service';

import { createFakeStore } from './doubles';
import { validSubmission } from './fixtures';

import type { EmailMessage, SendEmail } from '@/lib/email';

const id = '7f1c2a4e-0000-4000-8000-000000000001';
const now = new Date('2026-12-12T08:00:00.000Z');

function setup({ owner = true, visitor = true } = {}) {
  const { store, events } = createFakeStore();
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
    expect(events.slice(1, 3).sort()).toEqual(['send:owner', 'send:visitor']);
    expect(events[3]).toBe(`update:${id}:sent:sent`);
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

  it('uses a new id from uuid and the time from now', async () => {
    const { deps, store } = setup();
    const otherId = '7f1c2a4e-0000-4000-8000-000000000002';

    await submitInquiry({ ...deps, uuid: () => otherId }, validSubmission);

    expect(store.insert.mock.calls[0]![0]).toMatchObject({ id: otherId, createdAt: now });
  });
});
