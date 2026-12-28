import { escapeHtml, escapeMultiline } from './escape-html';

/**
 * Email clients drop stylesheets and many do not support oklch() or CSS
 * custom properties, so these templates use inline styles with hex colours.
 * Each hex is the sRGB conversion of a light-theme token in
 * `src/styles/global.css`; when a token changes, convert it again here.
 */
const COLORS = {
  /** --muted: oklch(0.953 0.005 270), the page behind the card */
  muted: '#eeeff3',
  /** --card: oklch(0.988 0.005 270) */
  card: '#fafbff',
  /** --foreground: oklch(0.21 0.01 270) */
  foreground: '#16181d',
  /** --muted-foreground: oklch(0.478 0.005 270) */
  mutedForeground: '#5c5d60',
} as const;

/**
 * Sizes follow the site scale: 14px is text-sm, 16px text-base, 20px text-xl,
 * 24px the spacing step 6 and 14px the card radius (`--radius` * 1.4). Geist is
 * not available in mail clients, so the stack falls back to system fonts.
 */
const STYLES = {
  body: `margin:0;padding:24px;background:${COLORS.muted};font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif;color:${COLORS.foreground};`,
  card: `max-width:576px;margin:0 auto;padding:24px;background:${COLORS.card};border-radius:14px;`,
  heading: 'margin:0 0 12px;font-size:20px;line-height:1.4;font-weight:600;',
  paragraph: 'margin:0 0 16px;font-size:16px;line-height:1.5;',
  muted: `margin:16px 0 0;font-size:14px;line-height:1.43;color:${COLORS.mutedForeground};`,
  term: `margin:16px 0 4px;font-size:14px;line-height:1.43;color:${COLORS.mutedForeground};`,
  detail: 'margin:0;font-size:16px;line-height:1.5;',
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
