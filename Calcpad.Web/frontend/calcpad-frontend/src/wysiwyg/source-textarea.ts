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
