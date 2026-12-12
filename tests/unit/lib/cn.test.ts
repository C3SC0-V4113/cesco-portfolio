import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { buttonVariants } from '@/components/ui/button';
import { cn, fontSizeTokens, themeTokens } from '@/lib/utils';

const root = path.resolve(import.meta.dirname, '../../..');
const globalCss = readFileSync(path.join(root, 'src/styles/global.css'), 'utf8');

/** `--<scale>-<name>:` declarations, skipping modifiers such as `--text-meta--line-height`. */
function themeScale(scale: string): string[] {
  const pattern = new RegExp(`--${scale}-([a-z0-9-]+?):`, 'g');
  const names = [...globalCss.matchAll(pattern)]
    .map((match) => match[1])
    .filter((name) => !name.includes('--'));
  return [...new Set(names)].sort();
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && /\.(astro|tsx?)$/.test(entry.name))
    .map((entry) => path.join(entry.parentPath, entry.name));
}

describe('cn', () => {
  it('keeps the text colour next to a custom font-size token', () => {
    expect(cn('text-primary-foreground', 'text-control')).toBe(
      'text-primary-foreground text-control'
    );
    expect(cn('text-accent-text text-label', 'text-muted-foreground')).toBe(
      'text-label text-muted-foreground'
    );
  });

  it('resolves a custom font-size token against the default scale', () => {
    expect(cn('text-sm', 'text-control')).toBe('text-control');
    expect(cn('text-display-hero', 'text-lg')).toBe('text-lg');
  });

  it('treats the custom shadow, tracking and perspective tokens as their own scales', () => {
    expect(cn('shadow-sm', 'shadow-surface')).toBe('shadow-surface');
    expect(cn('shadow-surface', 'shadow-black/10')).toBe('shadow-surface shadow-black/10');
    expect(cn('tracking-tight', 'tracking-display')).toBe('tracking-display');
    expect(cn('perspective-near', 'perspective-mark')).toBe('perspective-mark');
  });

  it('knows every custom token declared in global.css', () => {
    expect([...fontSizeTokens].sort()).toEqual(themeScale('text'));
    for (const [scale, tokens] of Object.entries(themeTokens)) {
      expect({ scale, tokens: [...tokens].sort() }).toEqual({ scale, tokens: themeScale(scale) });
    }
  });

  it('keeps each button variant colour with the control-sized sizes', () => {
    const merged = (variant: 'primary' | 'link-arrow' | 'on-accent', size: 'touch' | 'inline') =>
      cn(buttonVariants({ variant, size })).split(' ');

    expect(merged('primary', 'touch')).toEqual(
      expect.arrayContaining(['text-primary-foreground', 'text-control'])
    );
    expect(merged('primary', 'touch')).not.toContain('text-sm');
    expect(merged('link-arrow', 'inline')).toEqual(
      expect.arrayContaining(['text-accent-text', 'text-control'])
    );
    expect(merged('on-accent', 'touch')).toContain('text-on-primary-foreground');
  });

  it('is the only class merger the source imports', () => {
    const offenders = sourceFiles(path.join(root, 'src'))
      .filter((file) => !file.endsWith(path.join('lib', 'utils.ts')))
      .filter((file) => /from ['"]cn['"]/.test(readFileSync(file, 'utf8')))
      .map((file) => path.relative(root, file));

    expect(offenders).toEqual([]);
  });
});
