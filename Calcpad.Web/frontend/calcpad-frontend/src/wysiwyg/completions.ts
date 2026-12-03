/** Caret marker used by snippet inserts; every marker becomes a tab stop. */
export const STOP = '\u00a7';

export interface CompletionItem {
  /** Leading word matched against what the user types. */
  label: string;
  insert: string;
  /** Text shown in the list; defaults to the insert text without stops. */
  display?: string;
  detail: string;
  line?: number;
  user?: boolean;
}

export interface SnippetInfo {
  insert: string;
  label?: string | null;
  description?: string | null;
  category?: string | null;
  parameters?: Array<{ name: string; isOptional?: boolean }> | null;
}

// Snippet categories that are not typed as code words.
const skippedCategories = /^(Symbols|CSS|SVG|Markdown|HTML|Format Strings|Metadata|Operators)/;
const leadingWord = /^[#$]?[\p{L}_][\p{L}\p{N}_]*/u;

/** Turns descriptive words in directive templates (`#if condition`) into tab stops. */
function withStops(insert: string): string {
  if (insert.includes(STOP) || !insert.startsWith('#')) return insert;
  return insert
    .replace(/^#for i = 1 : n/, () => `#for ${STOP} = ${STOP} : ${STOP}`)
    .replace(/\b(?:name|param)\$/g, () => `${STOP}$`)
    .replace(/\b(?:expression|condition|count|filename|spec|path)\b/g, () => STOP);
}

export function snippetCompletions(snippets: readonly SnippetInfo[]): CompletionItem[] {
  const templated = new Set<string>();
  for (const snippet of snippets) {
    const word = leadingWord.exec(snippet.insert)?.[0];
    if (word && snippet.insert !== word) templated.add(word);
  }
  const items: CompletionItem[] = [];
  const seen = new Set<string>();
  for (const snippet of snippets) {
    const word = leadingWord.exec(snippet.insert)?.[0];
    if (!word || skippedCategories.test(snippet.category ?? '') || seen.has(snippet.insert)) continue;
    // A bare directive is redundant once full templates for it exist.
    if (snippet.insert === word && word.startsWith('#') && templated.has(word)) continue;
    seen.add(snippet.insert);
    const parameters = snippet.parameters?.map(parameter => parameter.name) ?? [];
    const display = snippet.label
      || (parameters.length && /^\p{L}/u.test(word) ? `${word}(${parameters.join('; ')})` : undefined);
    items.push({
      label: word,
      insert: withStops(snippet.insert),
      display,
      detail: snippet.description || snippet.category || '',
    });
  }
  return items;
}

/** Quoted text is not code, so completion is off when an odd number of quotes precede the caret. */
export function insideText(lineBefore: string): boolean {
  return (lineBefore.match(/['"]/g) || []).length % 2 === 1;
}

/** Path of `target` relative to the folder `from`, in Calcpad's `.\folder\file` style. */
export function relativePath(from: string, target: string): string {
  const split = (value: string) => value.split(/[\\/]+/).filter(Boolean);
  const base = split(from);
  const path = split(target);
  let common = 0;
  while (common < base.length && common < path.length && base[common].toLowerCase() === path[common].toLowerCase()) common++;
  if (common === 0) return target;
  const up = base.slice(common).map(() => '..');
  return (up.length ? up : ['.']).concat(path.slice(common)).join('\\');
}
