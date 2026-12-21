import type { SourceSelection } from './presentation';

export function textareaText(source: string): string {
  return source.replace(/\r\n|\r/g, '\n');
}

export function textareaOffset(source: string, offset: number): number {
  return textareaText(source.slice(0, offset)).length;
}

export function sourceOffset(source: string, offset: number): number {
  let position = 0;
  for (let i = 0; i < offset && position < source.length; i++) {
    if (source[position] === '\r' && source[position + 1] === '\n') position++;
    position++;
  }
  return position;
}

export function matchLineEndings(text: string, source: string): string {
  const ending = source.match(/\r\n|\r|\n/)?.[0] ?? '\n';
  return textareaText(text).replace(/\n/g, ending);
}

export function applyTextareaEdit(source: string, text: string, selection: SourceSelection): {
  source: string;
  selection: SourceSelection;
} {
  const previous = textareaText(source);
  let start = 0;
  while (start < previous.length && start < text.length && previous[start] === text[start]) start++;
  let previousEnd = previous.length;
  let nextEnd = text.length;
  while (previousEnd > start && nextEnd > start && previous[previousEnd - 1] === text[nextEnd - 1]) {
    previousEnd--;
    nextEnd--;
  }
  const result = source.slice(0, sourceOffset(source, start))
    + matchLineEndings(text.slice(start, nextEnd), source)
    + source.slice(sourceOffset(source, previousEnd));
  return {
    source: result,
    selection: {
      start: sourceOffset(result, selection.start),
      end: sourceOffset(result, selection.end),
    },
  };
}

export interface HighlightToken {
  line: number;
  column: number;
  length: number;
  typeId: number;
}

const HIGHLIGHT_CLASS_NAMES: Record<number, string> = {
  1: 'cp-const',
  2: 'cp-operator',
  3: 'cp-bracket',
  4: 'cp-line-continuation',
  5: 'cp-variable',
  6: 'cp-local-variable',
  7: 'cp-function',
  8: 'cp-macro',
  9: 'cp-macro-parameter',
  10: 'cp-units',
  11: 'cp-setting',
  12: 'cp-keyword',
  13: 'cp-control-block',
  14: 'cp-end-keyword',
  15: 'cp-command',
  16: 'cp-include',
  17: 'cp-file-path',
  18: 'cp-data-keyword',
  19: 'cp-comment',
  20: 'cp-html-comment',
  21: 'cp-tag',
  22: 'cp-html-content',
  23: 'cp-javascript',
  24: 'cp-css',
  25: 'cp-svg',
  26: 'cp-input',
  27: 'cp-format',
  28: 'cp-settings-json',
};

function escapeHighlightText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Build sanitized semantic-highlight markup for the Full Code textarea overlay. */
export function highlightSourceHtml(source: string, tokens: readonly HighlightToken[]): string {
  const lines = textareaText(source).split('\n');
  const tokensByLine = new Map<number, HighlightToken[]>();
  for (const token of tokens) {
    if (!Number.isInteger(token.line) || token.line < 0 || token.line >= lines.length) continue;
    if (!Number.isInteger(token.column) || token.column < 0 || token.length <= 0) continue;
    const lineTokens = tokensByLine.get(token.line) ?? [];
    lineTokens.push(token);
    tokensByLine.set(token.line, lineTokens);
  }

  return lines.map((line, lineIndex) => {
    const lineTokens = (tokensByLine.get(lineIndex) ?? []).sort((a, b) => a.column - b.column);
    let position = 0;
    let html = '';
    for (const token of lineTokens) {
      if (token.column < position || token.column >= line.length) continue;
      const start = token.column;
      const end = Math.min(line.length, start + token.length);
      if (end <= start) continue;
      html += escapeHighlightText(line.slice(position, start));
      const className = HIGHLIGHT_CLASS_NAMES[token.typeId];
      const content = escapeHighlightText(line.slice(start, end));
      const heading = token.typeId === 19 && line.trimStart().startsWith('"') ? ' cp-heading' : '';
      html += className
        ? `<span class="${className}${heading}">${content}</span>`
        : content;
      position = end;
    }
    html += escapeHighlightText(line.slice(position));
    return html;
  }).join('\n') + '\n';
}
