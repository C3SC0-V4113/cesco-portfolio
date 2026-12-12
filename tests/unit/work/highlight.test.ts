import { describe, expect, it } from 'vitest';

import { highlight } from '@/features/work/shared/highlight';

describe('highlight', () => {
  it('marks comments, keywords and strings and keeps the text intact', () => {
    const code = "// note\nif (mode === 'local') return x;";
    const tokens = highlight(code);

    expect(tokens.map((token) => token.text).join('')).toBe(code);
    expect(tokens).toEqual([
      { kind: 'comment', text: '// note' },
      { kind: 'plain', text: '\n' },
      { kind: 'keyword', text: 'if' },
      { kind: 'plain', text: ' (mode === ' },
      { kind: 'string', text: "'local'" },
      { kind: 'plain', text: ') ' },
      { kind: 'keyword', text: 'return' },
      { kind: 'plain', text: ' x;' },
    ]);
  });

  it('keeps block comments whole and does not colour keywords inside them', () => {
    const tokens = highlight('/**\n * return if\n */\nexport const a = 1;');

    expect(tokens[0]).toEqual({ kind: 'comment', text: '/**\n * return if\n */' });
    expect(tokens.filter((token) => token.kind === 'keyword').map((token) => token.text)).toEqual([
      'export',
      'const',
    ]);
  });

  it('does not treat keywords inside identifiers as keywords', () => {
    expect(highlight('format iffy')).toEqual([{ kind: 'plain', text: 'format iffy' }]);
  });
});
