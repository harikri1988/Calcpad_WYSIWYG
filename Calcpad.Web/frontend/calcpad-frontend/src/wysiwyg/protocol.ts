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
  /** P2/P3 expanded-line identity; never infer this from DOM order. */
  evaluationId?: string;
  expandedLine?: number;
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
  wysiwygResponse?: WysiwygResponse;
}

/** Canonical source plus the current deterministic line projection. */
export interface WorksheetProjection {
  source: string;
  lines: readonly SourceLine[];
  result?: EvaluationResult;
}

export type SourceLocation = {
  file: string | null;
  line: number;
  column: number | null;
  fileRevision?: string | null;
};

export type OriginKind = "source" | "macro" | "ambiguous" | "unavailable";

export type ExpandedOrigin = {
  kind: OriginKind;
  primary: SourceLocation | null;
  callSite: SourceLocation | null;
  candidates: readonly SourceLocation[];
  reason: string | null;
};

export interface ExpandedLine {
  number: number;
  text: string;
  origin: ExpandedOrigin;
}

export type EvaluationCompleteness = "complete" | "incomplete";

export interface WysiwygDiagnostic {
  message: string;
  severity: DiagnosticSeverity;
  expandedLine: number | null;
  location: SourceLocation | null;
}

export interface WysiwygRequest {
  content: string;
  sourceFilePath: string | null;
  documentVersion: number;
  includeLineAnchors: true;
  inlineLocalImages: true;
}

export interface WysiwygResponse {
  schemaVersion: 1;
  documentVersion: number;
  evaluationId: string;
  html: string;
  expandedLines: readonly ExpandedLine[];
  completeness: EvaluationCompleteness;
  diagnostics: readonly WysiwygDiagnostic[];
}

export interface SourceTabSelection {
  start: number;
  end: number;
}

export interface SourceTab {
  id: string;
  path: string | null;
  title: string;
  source: string;
  savedSource: string;
  fileRevision: string | null;
  selection: SourceTabSelection;
}

export interface OpenSource {
  path: string;
}

export interface OpenSourceResult {
  path: string;
  content: string;
  fileRevision: string;
}

export interface SaveSource {
  path: string;
  content: string;
  expectedRevision: string;
}

export interface SaveSourceResult {
  path: string;
  fileRevision: string;
}

export type SourceNavigationAction = "primary" | "callSite";

export interface ExpandedLineFrameMessage {
  evaluationId: string;
  expandedLine: number;
  action: SourceNavigationAction | "candidate";
  candidateIndex?: number;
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isLocation(value: unknown): value is SourceLocation {
  if (!isRecord(value)) return false;
  return (value.file === null || typeof value.file === "string")
    && Number.isInteger(value.line)
    && (value.line as number) >= 1
    && (value.fileRevision === undefined || value.fileRevision === null || typeof value.fileRevision === "string")
    && (value.column === null || (
      Number.isInteger(value.column)
      && (value.column as number) >= 1
    ));
}

function isOrigin(value: unknown): value is ExpandedOrigin {
  if (!isRecord(value)) return false;
  if (!["source", "macro", "ambiguous", "unavailable"].includes(String(value.kind))) return false;
  if (!(value.primary === null || isLocation(value.primary))) return false;
  if (!(value.callSite === null || isLocation(value.callSite))) return false;
  if (!Array.isArray(value.candidates) || !value.candidates.every(isLocation)) return false;
  return value.reason === null || typeof value.reason === "string";
}

/**
 * Validates the public P0 WYSIWYG response boundary. Consumers must call this
 * before retaining or projecting a response; it never guesses or coerces fields.
 */
export function isWysiwygResponse(value: unknown): value is WysiwygResponse {
  if (!isRecord(value)) return false;
  if (value.schemaVersion !== 1
    || !Number.isInteger(value.documentVersion)
    || typeof value.evaluationId !== "string"
    || value.evaluationId.length === 0
    || typeof value.html !== "string"
    || !Array.isArray(value.expandedLines)
    || !["complete", "incomplete"].includes(String(value.completeness))
    || !Array.isArray(value.diagnostics)) return false;

  const expandedLines = value.expandedLines as readonly unknown[];
  for (let index = 0; index < expandedLines.length; index += 1) {
    const line = expandedLines[index];
    if (!isRecord(line)
      || line.number !== index + 1
      || typeof line.text !== "string"
      || !isOrigin(line.origin)) return false;
  }

  return value.diagnostics.every((diagnostic) => {
    if (!isRecord(diagnostic)) return false;
    return typeof diagnostic.message === "string"
      && ["error", "warning"].includes(String(diagnostic.severity))
      && (diagnostic.expandedLine === null
        || (Number.isInteger(diagnostic.expandedLine)
          && (diagnostic.expandedLine as number) >= 1
          && (diagnostic.expandedLine as number) <= expandedLines.length))
      && (diagnostic.location === null || isLocation(diagnostic.location));
  });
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
