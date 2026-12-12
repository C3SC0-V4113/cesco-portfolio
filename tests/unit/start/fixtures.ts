import type { StartSubmission } from '@/features/start/shared/start-schema';

export const validSubmission = {
  projectType: 'new',
  business: 'A small bakery in San Salvador that sells online.',
  audience: 'Neighbours who order cakes for birthdays.',
  currentSite: 'https://example.com/',
  assets: ['brand', 'domain'],
  notes: 'I already pay for hosting.',
  goal: 'Take orders without answering every message by hand.',
  name: 'Ana López',
  email: 'ana@example.com',
  locale: 'es',
  turnstileToken: 'XXXX.DUMMY.TOKEN.XXXX',
  referenceCode: '',
} satisfies StartSubmission;
