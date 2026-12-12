import { describe, expect, it } from 'vitest';

import { getDb } from '@/db';
import { createInquiryStore } from '@/features/start/server/inquiry-store';
import { toInquiryRow } from '@/features/start/server/start-service';

import { createFakeD1 } from './doubles';
import { validSubmission } from './fixtures';

const id = '7f1c2a4e-0000-4000-8000-000000000001';
const createdAt = new Date('2026-12-12T08:00:00.000Z');

describe('createInquiryStore', () => {
  it('inserts the row into inquiries with JSON assets and a millisecond timestamp', async () => {
    const { d1, statements } = createFakeD1();
    const store = createInquiryStore(getDb(d1));

    await store.insert(toInquiryRow(id, createdAt, validSubmission));

    expect(statements).toHaveLength(1);
    const [statement] = statements;
    expect(statement!.sql).toMatch(/^insert into "inquiries"/);
    expect(statement!.params).toContain(id);
    expect(statement!.params).toContain(createdAt.getTime());
    expect(statement!.params).toContain(JSON.stringify(['brand', 'domain']));
    expect(statement!.params).toContain('pending');
  });

  it('updates both delivery statuses of one inquiry', async () => {
    const { d1, statements } = createFakeD1();
    const store = createInquiryStore(getDb(d1));

    await store.updateStatuses(id, { emailStatus: 'sent', confirmationStatus: 'failed' });

    expect(statements[0]!.sql).toMatch(
      /^update "inquiries" set "email_status" = \?, "confirmation_status" = \? where "inquiries"."id" = \?/
    );
    expect(statements[0]!.params).toEqual(['sent', 'failed', id]);
  });

  it('propagates a D1 failure', async () => {
    const { d1 } = createFakeD1(/insert/);
    const store = createInquiryStore(getDb(d1));

    await expect(store.insert(toInquiryRow(id, createdAt, validSubmission))).rejects.toThrow();
  });
});
