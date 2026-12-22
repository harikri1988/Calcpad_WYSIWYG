/**
 * Phase 0 protocol: the stable boundary between the source projection, the
 * evaluator adapter, and host-specific WYSIWYG UI.
 *
 * This file deliberately has no Vue, Monaco, or transport dependencies.
 */

/** Stable opaque identity for a projected physical source line. */
export type LineId = string;

export type DisplayMode = "focused-rendered" | "default" | "source-all" | "report";

/** A half-open character range in the canonical UTF-16 source document. */
export interface SourceSpan {
  /** Inclusive offset. */
  start: number;
  /** Exclusive offset. */
  end: number;
}

/**
 * A physical source line. `start` and `end` use the same half-open convention
 * as SourceSpan. `end` excludes the line terminator.
 */
export interface SourceLine extends SourceSpan {
  id: LineId;
  ordinal: number;
  text: string;
}

export type RenderStatus = "ok" | "error" | "pending";

/** The semantic class supplied by the renderer for rich WYSIWYG output. */
export type RenderBlockKind =
  | "value"
  | "comment"
  | "markdown"
  | "plot"
  | "grid"
  | "svg"
  | "error";

/** Renderer-provided intrinsic dimensions, in CSS pixels when present. */
export interface RenderDimensions {
  width?: number;
  height?: number;
}

/** An ancestor shared by output blocks in the evaluated HTML document. */
export interface RenderContainer {
  id: string;
  name: string;
  namespace: string;
  attributes: Array<{ name: string; namespace: string | null; value: string }>;
}

/** Sanitized output belonging to a source line. HTML is never an identity. */
export interface RenderBlock {
  lineId: LineId;
  html: string;
  /** Text directly inside a shared container, rather than an HTML element. */
  text?: string;
  containers?: readonly RenderContainer[];
  heightHint?: number;
  status: RenderStatus;
  /** Full source ownership, including multi-line constructs. */
  sourceSpan?: SourceSpan;
  /** Semantic metadata; hosts must still sanitize `html` before insertion. */
  kind?: RenderBlockKind;
  dimensions?: RenderDimensions;
  /** Short text equivalent for non-textual output such as plots. */
  accessibleLabel?: string;
}

export type DiagnosticSeverity = "error" | "warning";

/** A parser/evaluator diagnostic with optional projected-line ownership. */
export interface Diagnostic extends SourceSpan {
  lineId?: LineId;
  severity: DiagnosticSeverity;
  message: string;
}

/** Result from an evaluation request for exactly one document version. */
export interface EvaluationResult {
  documentVersion: number;
  blocks: readonly RenderBlock[];
  diagnostics: readonly Diagnostic[];
}

/** Canonical source plus the current deterministic line projection. */
export interface WorksheetProjection {
  source: string;
  lines: readonly SourceLine[];
  result?: EvaluationResult;
}

/**
 * Adapter to the existing Calcpad request path. An implementation must honour
 * AbortSignal where the underlying transport permits it and must echo the
 * supplied documentVersion in its resolved result.
 */
export interface EvaluationClient {
  evaluate(
    source: string,
    documentVersion: number,
    signal: AbortSignal,
  ): Promise<EvaluationResult>;
}

/** True only when a response is safe to project into the current document. */
export function isCurrentEvaluation(
  currentDocumentVersion: number,
  result: EvaluationResult,
): boolean {
  return result.documentVersion === currentDocumentVersion;
}

/**
 * Turns a physical source document into deterministic lines for the Phase 0
 * fallback. Empty documents project to one editable empty line. Multi-line
 * language constructs remain feature-gated until parser spans are available.
 */
export function projectPhysicalLines(source: string): Omit<SourceLine, "id">[] {
  const lines: Omit<SourceLine, "id">[] = [];
  let start = 0;
  let ordinal = 0;

  for (let index = 0; index <= source.length; index += 1) {
    const atEnd = index === source.length;
    const isNewline = !atEnd && source[index] === "\n";
    if (!atEnd && !isNewline) continue;

    const end = index > start && source[index - 1] === "\r" ? index - 1 : index;
    lines.push({ ordinal, text: source.slice(start, end), start, end });
    ordinal += 1;
    start = index + 1;
  }

  return lines;
}
