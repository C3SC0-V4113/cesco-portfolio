import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const root = path.resolve(import.meta.dirname, '../../..');
const globalCss = readFileSync(path.join(root, 'src/styles/global.css'), 'utf8');

describe('cn', () => {
  it('keeps a text colour next to a font size', () => {
    expect(cn('text-primary-foreground', 'text-sm')).toBe('text-primary-foreground text-sm');
    expect(cn('text-sm', 'text-lg')).toBe('text-lg');
  });

  it('keeps each button colour with the touch sizes and resolves layout overrides', () => {
    const touch = cn(buttonVariants({ size: 'touch' })).split(' ');
    expect(touch).toEqual(expect.arrayContaining(['text-primary-foreground', 'h-11', 'px-4']));

    const arrowLink = cn(buttonVariants({ variant: 'link', size: 'touch' }), 'px-0').split(' ');
    expect(arrowLink).toEqual(expect.arrayContaining(['text-primary', 'px-0']));
    expect(arrowLink).not.toContain('px-4');
  });

  // The default merger only knows Tailwind's own scales: a custom `--text-*`,
  // `--shadow-*`, `--tracking-*` or `--perspective-*` token would be read as a
  // colour and drop the real colour next to it. If one is ever added, configure
  // the merger (`createCn` from `cn/config`) in src/lib/utils.ts first.
  it('has no custom theme scale the default merger would misread', () => {
    const custom = [
      ...globalCss.matchAll(/--(text|shadow|tracking|perspective|leading)-[a-z0-9-]+:/g),
    ];
    expect(custom.map((match) => match[0])).toEqual([]);
  });
});
