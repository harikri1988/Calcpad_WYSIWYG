import type { SourceLine } from "./protocol";

export interface TableBlock {
  start: number;
  end: number;
}

const cellPattern = /(<t[dh]\b[^>]*>)([\s\S]*?)(?=<\/t[dh]\s*>)/gi;

/** Find outermost HTML tables written across comment lines, e.g. `'<table>` ... `'</table>`. */
export function tableBlocks(lines: readonly SourceLine[]): TableBlock[] {
  const blocks: TableBlock[] = [];
  let start = -1;
  let depth = 0;
  lines.forEach((line, index) => {
    if (start < 0 && !/^\s*'\s*<table\b/i.test(line.text)) return;
    const text = line.text.replace(/^\s*'/, "");
    depth += (text.match(/<table\b/gi) ?? []).length - (text.match(/<\/table\s*>/gi) ?? []).length;
    if (start < 0) start = index;
    if (depth <= 0) {
      if (depth === 0) blocks.push({ start, end: index });
      start = -1;
      depth = 0;
    }
  });
  return blocks;
}

/** Source text of each cell that opens and closes on this line, or undefined if the cells cannot be located reliably. */
export function cellSources(text: string): Array<{ start: number; end: number }> | undefined {
  const cells = [...text.matchAll(cellPattern)].map(match => ({
    start: match.index + match[1].length,
    end: match.index + match[1].length + match[2].length,
  }));
  const opened = (text.match(/<t[dh]\b/gi) ?? []).length;
  return cells.length > 0 && cells.length === opened ? cells : undefined;
}
