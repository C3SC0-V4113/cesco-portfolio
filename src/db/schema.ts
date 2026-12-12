import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import type { AssetOption, ProjectType } from '@/features/start/shared/start-schema';
import type { Locale } from '@/i18n/messages';

/**
 * `skipped`: deliberately not sent, because the same address already sent
 * several inquiries within the hour (see `start-service.ts`).
 */
export const deliveryStatuses = ['pending', 'sent', 'failed', 'skipped'] as const;
export type DeliveryStatus = (typeof deliveryStatuses)[number];

/**
 * One row per Start form submission. The row is written before any email is
 * sent, so a Resend outage never loses an inquiry: `email_status` (the owner
 * notification) and `confirmation_status` (the visitor's copy) record what
 * happened afterwards.
 */
export const inquiries = sqliteTable(
  'inquiries',
  {
    id: text('id').primaryKey(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    locale: text('locale').$type<Locale>().notNull(),
    projectType: text('project_type').$type<ProjectType>().notNull(),
    business: text('business').notNull(),
    audience: text('audience'),
    currentSite: text('current_site'),
    assets: text('assets', { mode: 'json' }).$type<AssetOption[]>().notNull(),
    notes: text('notes'),
    goal: text('goal').notNull(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    emailStatus: text('email_status', { enum: deliveryStatuses }).notNull().default('pending'),
    confirmationStatus: text('confirmation_status', { enum: deliveryStatuses })
      .notNull()
      .default('pending'),
  },
  (table) => [index('inquiries_created_at_idx').on(table.createdAt)]
);

export type Inquiry = typeof inquiries.$inferSelect;
export type NewInquiry = typeof inquiries.$inferInsert;
