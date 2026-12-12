/**
 * A tiny highlighter for the short TypeScript excerpts in case studies. The
 * design only colours comments and keywords, so a regex tokenizer is enough
 * and keeps a syntax highlighter (and its theme colours) out of the bundle.
 */

export type TokenKind = 'comment' | 'keyword' | 'string' | 'plain';

export interface Token {
  kind: TokenKind;
  text: string;
}

const KEYWORDS = new Set([
  'as',
  'async',
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'default',
  'else',
  'export',
  'extends',
  'false',
  'for',
  'from',
  'function',
  'if',
  'import',
  'interface',
  'let',
  'new',
  'null',
  'of',
  'return',
  'switch',
  'throw',
  'true',
  'try',
  'type',
  'undefined',
  'while',
]);

// Block comments, line comments, strings, then words. Everything between
// matches is plain text.
const TOKEN =
  /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|([A-Za-z_$][\w$]*)/g;

export function highlight(code: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;

  function push(kind: TokenKind, text: string): void {
    const previous = tokens.at(-1);
    if (previous && previous.kind === kind) {
      previous.text += text;
    } else {
      tokens.push({ kind, text });
    }
  }

  for (const match of code.matchAll(TOKEN)) {
    const [text, comment, string, word] = match;
    if (match.index > last) push('plain', code.slice(last, match.index));
    if (comment) push('comment', text);
    else if (string) push('string', text);
    else push(word && KEYWORDS.has(word) ? 'keyword' : 'plain', text);
    last = match.index + text.length;
  }
  if (last < code.length) push('plain', code.slice(last));

  return tokens;
}
