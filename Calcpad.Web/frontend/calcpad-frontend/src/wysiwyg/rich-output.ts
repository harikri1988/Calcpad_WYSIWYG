import type {
  Diagnostic,
  LineId,
  RenderBlock,
  RenderBlockKind,
  SourceLine,
  SourceSpan,
} from "./protocol";

/** A host sanitizer seam. Rich HTML is never considered safe by this module. */
export interface RichOutputSanitizer {
  sanitize(html: string, kind: RenderBlockKind): string;
}

export interface RichOutputRow {
  line: SourceLine;
  /** Present only on the first line owned by an output block. */
  block?: RenderBlock;
  /** The starting line ID of a block that owns this continuation row. */
  continuationOf?: LineId;
  diagnostics: readonly Diagnostic[];
}

export interface OutputSize {
  width: number;
  height?: number;
  /** Media that should use its own scroll container instead of clipping. */
  overflowX: "visible" | "auto";
}

export interface OutputSizingOptions {
  maxHeight?: number;
  /** Reserve a little horizontal room for focus rings and vertical scrollbars. */
  horizontalGutter?: number;
}

export interface ErrorBlock {
  role: "alert";
  lineId: LineId;
  message: string;
  diagnostics: readonly Diagnostic[];
}

export interface PrintExportItem {
  lineId: LineId;
  sourceSpan: SourceSpan;
  html: string;
  kind: RenderBlockKind;
  accessibleLabel?: string;
  /** Keep a semantic output unit together when the print engine permits it. */
  breakInside: "avoid";
}

function validSpan(span: SourceSpan): boolean {
  return Number.isInteger(span.start) && Number.isInteger(span.end)
    && span.start >= 0 && span.end >= span.start;
}

/**
 * Returns every physical line touched by a span. A zero-width span belongs to
 * the line containing its caret position. Invalid or unmapped spans return no
 * lines instead of being guessed onto a nearby output row.
 */
export function linesForSpan(lines: readonly SourceLine[], span: SourceSpan): readonly SourceLine[] {
  if (!validSpan(span)) return [];
  if (span.start === span.end) {
    return lines.filter((line) => span.start >= line.start && span.start <= line.end).slice(0, 1);
  }
  return lines.filter((line) => span.start < line.end && span.end > line.start);
}

function blockSpan(block: RenderBlock, line: SourceLine): SourceSpan {
  return block.sourceSpan ?? { start: line.start, end: line.end };
}

/**
 * Projects rich, possibly multi-line output into stable source rows. The block
 * is rendered exactly once at its first source line; covered continuation rows
 * remain addressable for editing and diagnostics without duplicating a plot or
 * markdown fragment.
 */
export function createRichOutputRows(
  lines: readonly SourceLine[],
  blocks: readonly RenderBlock[],
  diagnostics: readonly Diagnostic[] = [],
): readonly RichOutputRow[] {
  const byStart = new Map<LineId, RenderBlock>();
  const continuations = new Map<LineId, LineId>();
  for (const block of blocks) {
    const anchor = lines.find((line) => line.id === block.lineId);
    if (!anchor || byStart.has(anchor.id)) continue;
    const owned = linesForSpan(lines, blockSpan(block, anchor));
    if (owned.length === 0 || owned[0].id !== anchor.id) continue;
    byStart.set(anchor.id, block);
    for (const line of owned.slice(1)) continuations.set(line.id, anchor.id);
  }

  const diagnosticsByLine = new Map<LineId, Diagnostic[]>();
  for (const diagnostic of diagnostics) {
    if (!diagnostic.lineId) continue;
    const entries = diagnosticsByLine.get(diagnostic.lineId) ?? [];
    entries.push(diagnostic);
    diagnosticsByLine.set(diagnostic.lineId, entries);
  }
  return lines.map((line) => ({
    line,
    block: byStart.get(line.id),
    continuationOf: continuations.get(line.id),
    diagnostics: diagnosticsByLine.get(line.id) ?? [],
  }));
}

/**
 * Derives non-clipping host dimensions. SVG and plots scale down to their
 * container; wide grids preserve their readable intrinsic width in a
 * horizontally scrollable region. Dimensions are advisory, never DOM writes.
 */
export function resolveOutputSize(
  block: RenderBlock,
  containerWidth: number,
  options: OutputSizingOptions = {},
): OutputSize {
  if (!Number.isFinite(containerWidth) || containerWidth <= 0) {
    throw new RangeError("containerWidth must be a positive finite number.");
  }
  const gutter = options.horizontalGutter ?? 0;
  const available = Math.max(1, containerWidth - gutter);
  const intrinsicWidth = block.dimensions?.width;
  const intrinsicHeight = block.dimensions?.height ?? block.heightHint;
  const kind = block.kind ?? "value";
  const media = kind === "plot" || kind === "svg";
  const grid = kind === "grid";
  const width = media ? available : (grid && intrinsicWidth && intrinsicWidth > available ? intrinsicWidth : available);
  const scaledHeight = media && intrinsicWidth && intrinsicHeight
    ? intrinsicHeight * (width / intrinsicWidth)
    : intrinsicHeight;
  const maxHeight = options.maxHeight;
  return {
    width,
    height: maxHeight !== undefined && scaledHeight !== undefined ? Math.min(scaledHeight, maxHeight) : scaledHeight,
    overflowX: grid && intrinsicWidth !== undefined && intrinsicWidth > available ? "auto" : "visible",
  };
}

/** Sanitizes a renderer block at the host's existing trust boundary. */
export function sanitizeRichBlock(block: RenderBlock, sanitizer: RichOutputSanitizer): RenderBlock {
  return { ...block, html: sanitizer.sanitize(block.html, block.kind ?? "value") };
}

/** Creates an explicit, assistive-technology-friendly error presentation. */
export function createErrorBlock(lineId: LineId, diagnostics: readonly Diagnostic[]): ErrorBlock | undefined {
  const relevant = diagnostics.filter((diagnostic) => diagnostic.lineId === lineId && diagnostic.severity === "error");
  if (relevant.length === 0) return undefined;
  return { role: "alert", lineId, diagnostics: relevant, message: relevant.map((item) => item.message).join(" ") };
}

/**
 * Produces a semantic print/export payload. Hosts can apply `break-inside:
 * avoid` and pass the already-sanitized HTML to their print/PDF boundary.
 * Pending output is excluded so exports never masquerade as final results.
 */
export function createPrintExportPlan(
  lines: readonly SourceLine[],
  blocks: readonly RenderBlock[],
): readonly PrintExportItem[] {
  const lineById = new Map(lines.map((line) => [line.id, line]));
  return blocks.flatMap((block) => {
    const line = lineById.get(block.lineId);
    if (!line || block.status === "pending") return [];
    const span = blockSpan(block, line);
    if (linesForSpan(lines, span)[0]?.id !== line.id) return [];
    return [{
      lineId: line.id,
      sourceSpan: span,
      html: block.html,
      kind: block.kind ?? "value",
      accessibleLabel: block.accessibleLabel,
      breakInside: "avoid" as const,
    }];
  });
}
