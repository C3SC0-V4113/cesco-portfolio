import { describe, expect, it } from 'vitest';

import { escapeHtml } from '@/features/start/server/emails/escape-html';
import { ownerNotificationEmail } from '@/features/start/server/emails/owner-notification';
import { visitorConfirmationEmail } from '@/features/start/server/emails/visitor-confirmation';

import { validSubmission } from './fixtures';

import type { StartSubmission } from '@/features/start/shared/start-schema';

const id = '7f1c2a4e-0000-4000-8000-000000000001';

const hostile: StartSubmission = {
  ...validSubmission,
  name: '<script>alert("x")</script>',
  business: "Tom & Jerry's <b>bakery</b>\nSecond line",
  notes: '"><img src=x onerror=alert(1)>',
};

describe('escapeHtml', () => {
  it('escapes the five HTML-significant characters', () => {
    expect(escapeHtml(`<a href="x">Tom & 'Jerry'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;Tom &amp; &#39;Jerry&#39;&lt;/a&gt;'
    );
  });
});

describe('ownerNotificationEmail', () => {
  it('lists every field and the reference id', () => {
    const email = ownerNotificationEmail({ id, submission: validSubmission, locale: 'es' });

    expect(email.subject).toBe('Nueva solicitud de Ana López: Algo nuevo');
    for (const value of [
      validSubmission.name,
      validSubmission.email,
      validSubmission.business,
      validSubmission.audience,
      validSubmission.currentSite,
      'Logo y colores, Dominio',
      validSubmission.notes,
      validSubmission.goal,
      'Español',
      id,
    ]) {
      expect(email.text).toContain(value);
      expect(email.html).toContain(escapeHtml(value));
    }
  });

  it('escapes the visitor input in the HTML and keeps it raw in the text', () => {
    const email = ownerNotificationEmail({ id, submission: hostile, locale: 'es' });

    expect(email.html).not.toContain('<script>');
    expect(email.html).not.toContain('<img');
    expect(email.html).not.toContain('<b>');
    expect(email.html).toContain('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
    expect(email.html).toContain('Tom &amp; Jerry&#39;s &lt;b&gt;bakery&lt;/b&gt;<br>Second line');
    expect(email.text).toContain('<script>alert("x")</script>');
  });

  it('shows "not specified" for empty optional fields', () => {
    const email = ownerNotificationEmail({
      id,
      submission: {
        ...validSubmission,
        audience: '',
        currentSite: undefined,
        assets: [],
        notes: '',
      },
      locale: 'en',
    });

    expect(email.text.match(/Not specified/g)).toHaveLength(4);
  });

  it('renders in English', () => {
    const email = ownerNotificationEmail({ id, submission: validSubmission, locale: 'en' });

    expect(email.subject).toBe('New inquiry from Ana López: Something new');
    expect(email.html).toContain('<html lang="en">');
  });
});

describe('visitorConfirmationEmail', () => {
  it('writes to the visitor in Spanish', () => {
    const email = visitorConfirmationEmail(validSubmission);

    expect(email.subject).toBe('Recibí tu proyecto');
    expect(email.html).toContain('<html lang="es">');
    expect(email.text).toMatchSnapshot();
  });

  it('writes to the visitor in English', () => {
    const email = visitorConfirmationEmail({ ...validSubmission, locale: 'en' });

    expect(email.subject).toBe('I got your project');
    expect(email.html).toContain('<html lang="en">');
    expect(email.text).toMatchSnapshot();
  });

  it('escapes the visitor input in the HTML', () => {
    const email = visitorConfirmationEmail(hostile);

    expect(email.html).not.toContain('<script>');
    expect(email.html).not.toContain('<img');
    expect(email.html).toContain('Hola, &lt;script&gt;');
  });

  it('does not include the email address or the reference id', () => {
    const email = visitorConfirmationEmail(validSubmission);

    expect(email.text).not.toContain(validSubmission.email);
    expect(email.text).not.toContain(id);
  });
});
