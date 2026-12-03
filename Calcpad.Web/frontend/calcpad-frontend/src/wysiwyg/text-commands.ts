/** Pure text-editing commands shared by the rendered-line editor and the source textarea. */

export type TextCommand = "greek" | "bold" | "italic";

export interface TextEdit {
  text: string;
  start: number;
  end: number;
}

// Latin keys and their Greek equivalents, as documented for Calcpad's Ctrl+G.
const LATIN = "abgdezhqvikl" + "mnxoprstufcywj" + "ABGDEZHQVIKL" + "MNXOPRSTUFCYWJ";
const GREEK = "αβγδεζηθϑικλ" + "μνξοπρστυφχψωø" + "ΑΒΓΔΕΖΗΘ∡ΙΚΛ" + "ΜΝΞΟΠΡΣΤΥΦΧΨΩØ";

const toGreek = new Map([...LATIN].map((letter, index) => [letter, GREEK[index]]));
const toLatin = new Map([...LATIN].map((letter, index) => [GREEK[index], letter]));

function swapGreek(edit: TextEdit): TextEdit | undefined {
  // Without a selection the command applies to the letter before the caret.
  const from = edit.start === edit.end ? edit.start - 1 : edit.start;
  if (from < 0) return undefined;
  const original = edit.text.slice(from, edit.end);
  const converted = [...original].map(char => toGreek.get(char) ?? toLatin.get(char) ?? char).join("");
  if (converted === original) return undefined;
  return { text: edit.text.slice(0, from) + converted + edit.text.slice(edit.end), start: edit.start, end: edit.end };
}

function toggleTag(edit: TextEdit, tag: string): TextEdit {
  const open = `<${tag}>`;
  const close = `</${tag}>`;
  const selected = edit.text.slice(edit.start, edit.end);
  const before = edit.text.slice(0, edit.start);
  const after = edit.text.slice(edit.end);
  if (before.endsWith(open) && after.startsWith(close)) {
    return { text: before.slice(0, -open.length) + selected + after.slice(close.length),
      start: edit.start - open.length, end: edit.end - open.length };
  }
  if (selected.startsWith(open) && selected.endsWith(close) && selected.length >= open.length + close.length) {
    const inner = selected.slice(open.length, -close.length);
    return { text: before + inner + after, start: edit.start, end: edit.start + inner.length };
  }
  return { text: before + open + selected + close + after,
    start: edit.start + open.length, end: edit.end + open.length };
}

/** Returns the edited text and selection, or undefined when the command changes nothing. */
export function runTextCommand(command: TextCommand, edit: TextEdit): TextEdit | undefined {
  if (command === "greek") return swapGreek(edit);
  if (command === "bold") return toggleTag(edit, "strong");
  if (command === "italic") return toggleTag(edit, "em");
  return undefined;
}
