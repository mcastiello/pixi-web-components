const keywords = [
  'import',
  'export',
  'from',
  'const',
  'let',
  'function',
  'return',
  'new',
  'if',
  'else',
  'true',
  'false',
  'null',
  'undefined',
  'await',
];

const tokenPattern = new RegExp(
  [
    /(?<comment>\/\/.*|<!--.*?-->|\/\*.*?\*\/)/.source,
    /(?<string>"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/.source,
    /\b(?<number>0x[\da-f]+|\d+(?:\.\d+)?)\b/.source,
    String.raw`\b(?<keyword>${keywords.join('|')})\b`,
  ].join('|'),
  'gi',
);

enum TokenClass {
  Comment = 'token-comment',
  String = 'token-string',
  Number = 'token-number',
  Keyword = 'token-keyword',
}

/** Resolves the CSS class for a syntax token based on the group that matched. */
function getTokenClass(token: RegExpMatchArray): TokenClass {
  if (token.groups?.comment) {
    return TokenClass.Comment;
  }
  if (token.groups?.string) {
    return TokenClass.String;
  }
  if (token.groups?.number) {
    return TokenClass.Number;
  }
  return TokenClass.Keyword;
}

/** Creates a visual line number excluded from the accessible code text. */
function createLineNumber(lineNumber: number): HTMLElement {
  const number = document.createElement('span');
  number.className = 'line-number';
  number.setAttribute('aria-hidden', 'true');
  number.textContent = String(lineNumber);
  return number;
}

/** Creates one row of syntax-highlighted code, preserving its original spacing. */
function createCodeLine(line: string, lineNumber: number): HTMLElement {
  const row = document.createElement('span');
  row.className = 'code-line';
  row.append(createLineNumber(lineNumber));

  let offset = 0;
  for (const match of line.matchAll(tokenPattern)) {
    // Insert the unstyled text between tokens so spaces and punctuation stay intact.
    row.append(line.slice(offset, match.index));
    const token = document.createElement('span');
    token.className = getTokenClass(match);
    token.textContent = match[0];
    row.append(token);
    offset = match.index + match[0].length;
  }
  row.append(line.slice(offset));
  return row;
}

/** Renders plain source text as numbered, syntax-highlighted lines. */
export function highlightCode(target: HTMLElement, source: string): void {
  const fragment = document.createDocumentFragment();
  for (const [index, line] of source.trim().split('\n').entries()) {
    fragment.append(createCodeLine(line, index + 1), '\n');
  }
  target.replaceChildren(fragment);
}
