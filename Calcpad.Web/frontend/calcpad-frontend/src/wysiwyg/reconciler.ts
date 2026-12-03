import {
  type LineId,
  type SourceLine,
  projectPhysicalLines,
} from "./protocol";

export type LineIdFactory = () => LineId;

let nextLineId = 0;

/** Default browser-independent ID factory; hosts may supply a persistent one. */
export function createLineId(): LineId {
  nextLineId += 1;
  return `line-${nextLineId}`;
}

function countByText(lines: readonly Pick<SourceLine, "text">[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const line of lines) counts.set(line.text, (counts.get(line.text) ?? 0) + 1);
  return counts;
}

/**
 * Reprojects source and retains a line identity only where the match is
 * unambiguous. Unique unchanged text retains its ID even when moved. Repeated
 * text only retains an ID at the same ordinal, avoiding a guess after reorder.
 */
export function reconcileLines(
  previous: readonly SourceLine[],
  source: string,
  makeId: LineIdFactory = createLineId,
): SourceLine[] {
  const next = projectPhysicalLines(source);
  const previousCounts = countByText(previous);
  const nextCounts = countByText(next);
  const uniquePrevious = new Map<string, SourceLine>();

  for (const line of previous) {
    if (previousCounts.get(line.text) === 1 && nextCounts.get(line.text) === 1) {
      uniquePrevious.set(line.text, line);
    }
  }

  const used = new Set<LineId>();
  return next.map((line) => {
    const uniqueMatch = uniquePrevious.get(line.text);
    const ordinalMatch = previous[line.ordinal];
    const retained = uniqueMatch
      ?? (ordinalMatch?.text === line.text && !used.has(ordinalMatch.id)
        ? ordinalMatch
        : undefined);
    const id = retained?.id ?? makeId();
    used.add(id);
    return { ...line, id };
  });
}
