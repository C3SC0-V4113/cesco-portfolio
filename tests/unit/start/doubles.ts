import { vi } from 'vitest';

import type { InquiryStore } from '@/features/start/server/inquiry-store';

export interface RecordedStatement {
  sql: string;
  params: unknown[];
}

/**
 * A D1 double that records the SQL Drizzle runs. Statements resolve with an
 * empty result (or `rows` for selects, which Drizzle reads with `raw()`), or
 * reject when `fail` matches their SQL.
 */
export function createFakeD1(fail?: RegExp, rows: unknown[][] = []) {
  const statements: RecordedStatement[] = [];

  const prepare = (sql: string) => {
    let params: unknown[] = [];
    const record = async <T>(result: T) => {
      statements.push({ sql, params });
      if (fail?.test(sql)) throw new Error('D1_ERROR: database is unavailable');
      return result;
    };
    const statement = {
      bind(...values: unknown[]) {
        params = values;
        return statement;
      },
      run: () => record({ success: true, meta: {}, results: [] }),
      all: () => record({ success: true, meta: {}, results: [] }),
      raw: () => record(rows),
      first: () => record(null),
    };
    return statement;
  };

  return { d1: { prepare } as unknown as D1Database, statements };
}

/**
 * An in-memory `InquiryStore` that logs every call into `events`.
 * `countByEmailSince` reports `recent` rows (the new one included).
 */
export function createFakeStore(events: string[] = [], recent = 1) {
  const store = {
    insert: vi.fn<InquiryStore['insert']>(async (row) => {
      events.push(`insert:${row.id}`);
    }),
    updateStatuses: vi.fn<InquiryStore['updateStatuses']>(async (id, statuses) => {
      events.push(`update:${id}:${statuses.emailStatus}:${statuses.confirmationStatus}`);
    }),
    countByEmailSince: vi.fn<InquiryStore['countByEmailSince']>(async (email) => {
      events.push(`count:${email}`);
      return recent;
    }),
  } satisfies InquiryStore;
  return { store, events };
}
