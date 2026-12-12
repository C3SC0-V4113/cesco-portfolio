import { eq } from 'drizzle-orm';

import { inquiries } from '@/db/schema';

import type { Db } from '@/db';
import type { DeliveryStatus, NewInquiry } from '@/db/schema';

export interface DeliveryStatuses {
  emailStatus: DeliveryStatus;
  confirmationStatus: DeliveryStatus;
}

/** The persistence the Start service needs, so tests can swap D1 for a double. */
export interface InquiryStore {
  insert(row: NewInquiry): Promise<void>;
  updateStatuses(id: string, statuses: DeliveryStatuses): Promise<void>;
}

export function createInquiryStore(db: Db): InquiryStore {
  return {
    async insert(row) {
      await db.insert(inquiries).values(row);
    },
    async updateStatuses(id, statuses) {
      await db.update(inquiries).set(statuses).where(eq(inquiries.id, id));
    },
  };
}
