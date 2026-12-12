import { escapeHtml, escapeMultiline } from './escape-html';

/**
 * Inline styles are deliberate here and only here: email clients drop
 * stylesheets, so the site's Tailwind rules do not apply to these templates.
 */
const STYLES = {
  body: 'margin:0;padding:24px;background:#f6f6f4;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif;color:#1a1a19;',
  card: 'max-width:560px;margin:0 auto;padding:28px;background:#ffffff;border:1px solid #e4e4e0;border-radius:12px;',
  heading: 'margin:0 0 12px;font-size:20px;line-height:1.3;font-weight:600;',
  paragraph: 'margin:0 0 16px;font-size:15px;line-height:1.6;',
  muted: 'margin:16px 0 0;font-size:13px;line-height:1.5;color:#5e5e59;',
  term: 'margin:16px 0 4px;font-size:13px;line-height:1.4;color:#5e5e59;',
  detail: 'margin:0;font-size:15px;line-height:1.6;',
} as const;

export interface DetailRow {
  label: string;
  value: string;
}

/** The parts of an email body. Every string is plain text and gets escaped. */
export interface EmailBody {
  lang: string;
  title: string;
  heading?: string;
  paragraphs: string[];
  details: DetailRow[];
  footer: string[];
}

export function renderHtml(body: EmailBody): string {
  const heading = body.heading
    ? `<h1 style="${STYLES.heading}">${escapeHtml(body.heading)}</h1>`
    : '';
  const paragraphs = body.paragraphs
    .map((paragraph) => `<p style="${STYLES.paragraph}">${escapeMultiline(paragraph)}</p>`)
    .join('');
  const details = body.details.length
    ? `<dl style="margin:0;">${body.details
        .map(
          (row) =>
            `<dt style="${STYLES.term}">${escapeHtml(row.label)}</dt><dd style="${STYLES.detail}">${escapeMultiline(row.value)}</dd>`
        )
        .join('')}</dl>`
    : '';
  const footer = body.footer
    .map((line) => `<p style="${STYLES.muted}">${escapeMultiline(line)}</p>`)
    .join('');

  return `<!doctype html><html lang="${escapeHtml(body.lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(body.title)}</title></head><body style="${STYLES.body}"><div style="${STYLES.card}">${heading}${paragraphs}${details}${footer}</div></body></html>`;
}

export function renderText(body: EmailBody): string {
  const blocks = [
    body.heading,
    ...body.paragraphs,
    body.details.map((row) => `${row.label}:\n${row.value}`).join('\n\n'),
    ...body.footer,
  ];

  return `${blocks.filter((block) => block && block.length > 0).join('\n\n')}\n`;
}
