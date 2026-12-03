import type {
  Diagnostic,
  DisplayMode,
  LineId,
  RenderBlock,
  SourceLine,
} from "./protocol";
import type { WorksheetState } from "./worksheet";
import { linesForSpan } from "./rich-output";

/** Browser storage is deliberately a tiny seam so non-browser hosts can opt in. */
export interface PresentationStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface SourceSelection {
  start: number;
  end: number;
}

export interface PresentationState {
  /** `source-all` exposes source everywhere; it never changes canonical source. */
  mode: DisplayMode;
  activeLineId?: LineId;
  selection?: SourceSelection;
}

export interface PresentationOptions {
  storage?: PresentationStorage;
  storageKey?: string;
  initialMode?: DisplayMode;
}

export type RenderedLineState = "rendered" | "pending" | "error" | "empty";

/** A sanitized host-ready row. `html` must already have passed the host sanitizer. */
export interface RenderedLine {
  line: SourceLine;
  block?: RenderBlock;
  /** First source line of a multi-line block that covers this row. */
  continuationOf?: LineId;
  diagnostics: readonly Diagnostic[];
  state: RenderedLineState;
}

export interface SourceAllViewport {
  kind: "source-all";
  source: string;
  activeLineId?: LineId;
  selection?: SourceSelection;
}

export interface RenderedViewport {
  kind: "focused-rendered";
  rows: readonly RenderedLine[];
  activeLineId?: LineId;
  selection?: SourceSelection;
}

export type Viewport = SourceAllViewport | RenderedViewport;

const DEFAULT_STORAGE_KEY = "calcpad.wysiwyg.display-mode";

function isDisplayMode(value: string | null): value is DisplayMode {
  return value === "focused-rendered" || value === "default" || value === "source-all" || value === "report";
}

function isValidSelection(selection: SourceSelection): boolean {
  return Number.isInteger(selection.start)
    && Number.isInteger(selection.end)
    && selection.start >= 0
    && selection.end >= selection.start;
}

/**
 * UI state owned by the host shell. It intentionally has no reference to the
 * evaluator, so mode changes cannot issue evaluation requests or alter source.
 */
export class PresentationController {
  private readonly storage?: PresentationStorage;
  private readonly storageKey: string;
  private state: PresentationState;

  public constructor(options: PresentationOptions = {}) {
    this.storage = options.storage;
    this.storageKey = options.storageKey ?? DEFAULT_STORAGE_KEY;
    const storedMode = this.storage?.getItem(this.storageKey) ?? null;
    this.state = {
      mode: isDisplayMode(storedMode) ? storedMode : (options.initialMode ?? "default"),
    };
  }

  public snapshot(): Readonly<PresentationState> {
    return this.state;
  }

  /** Persist only the presentation preference; source and selection are retained in memory. */
  public setMode(mode: DisplayMode): void {
    if (mode === this.state.mode) return;
    this.state = { ...this.state, mode };
    this.storage?.setItem(this.storageKey, mode);
  }

  public setShowCodeEverywhere(enabled: boolean): void {
    this.setMode(enabled ? "source-all" : "focused-rendered");
  }

  public activateLine(lineId: LineId | undefined): void {
    this.state = { ...this.state, activeLineId: lineId };
  }

  /** Stores source offsets so a host editor can restore its cursor across toggles. */
  public setSelection(selection: SourceSelection | undefined): void {
    if (selection !== undefined && !isValidSelection(selection)) {
      throw new RangeError("Selection offsets must be non-negative integers with end >= start.");
    }
    this.state = { ...this.state, selection };
  }

  /** Restore a surviving active line, otherwise fall back to the first source line. */
  public reconcileLines(lines: readonly SourceLine[]): void {
    if (lines.length === 0 || this.state.activeLineId === undefined) return;
    if (lines.some((line) => line.id === this.state.activeLineId)) return;
    this.state = { ...this.state, activeLineId: lines[0].id };
  }

  public viewport(worksheet: Pick<WorksheetState, "source" | "lines" | "result" | "evaluating">): Viewport {
    this.reconcileLines(worksheet.lines);
    if (this.state.mode === "source-all") {
      return {
        kind: "source-all",
        source: worksheet.source,
        activeLineId: this.state.activeLineId,
        selection: this.state.selection,
      };
    }

    return {
      kind: "focused-rendered",
      rows: createRenderedLines(worksheet),
      activeLineId: this.state.activeLineId,
      selection: this.state.selection,
    };
  }
}

/** Build one stable rendered row per projected line, including skeleton/error states. */
export function createRenderedLines(
  worksheet: Pick<WorksheetState, "lines" | "result" | "evaluating">,
): readonly RenderedLine[] {
  const blocks = new Map<LineId, RenderBlock>();
  const continuations = new Map<LineId, LineId>();
  for (const block of worksheet.result?.blocks ?? []) {
    const anchor = worksheet.lines.find((line) => line.id === block.lineId);
    if (anchor === undefined || blocks.has(block.lineId)) continue;
    const span = block.sourceSpan ?? { start: anchor.start, end: anchor.end };
    const coveredLines = linesForSpan(worksheet.lines, span);
    // Refuse a malformed span rather than displaying the same output twice or
    // attaching it to a nearby line that the evaluator did not own.
    if (coveredLines.length === 0 || coveredLines[0].id !== anchor.id) continue;
    blocks.set(block.lineId, block);
    for (const continuation of coveredLines.slice(1)) continuations.set(continuation.id, anchor.id);
  }

  const diagnostics = new Map<LineId, Diagnostic[]>();
  for (const diagnostic of worksheet.result?.diagnostics ?? []) {
    if (diagnostic.lineId === undefined) continue;
    const lineDiagnostics = diagnostics.get(diagnostic.lineId) ?? [];
    lineDiagnostics.push(diagnostic);
    diagnostics.set(diagnostic.lineId, lineDiagnostics);
  }

  return worksheet.lines.map((line) => {
    const block = blocks.get(line.id);
    const lineDiagnostics = diagnostics.get(line.id) ?? [];
    const state: RenderedLineState = worksheet.evaluating || block?.status === "pending"
      ? "pending"
      : block?.status === "error" || lineDiagnostics.some((item) => item.severity === "error")
        ? "error"
        : block === undefined
          ? "empty"
          : "rendered";
    return {
      line,
      block,
      continuationOf: continuations.get(line.id),
      diagnostics: lineDiagnostics,
      state,
    };
  });
}

/** Inclusive/exclusive virtual window for a fixed-height estimate. */
export function visibleLineRange(
  lineCount: number,
  scrollTop: number,
  viewportHeight: number,
  estimatedRowHeight: number,
  overscan = 3,
): { start: number; end: number } {
  if (lineCount <= 0) return { start: 0, end: 0 };
  if (viewportHeight < 0 || estimatedRowHeight <= 0) {
    throw new RangeError("viewportHeight must be non-negative and estimatedRowHeight must be positive.");
  }
  const firstVisible = Math.floor(Math.max(0, scrollTop) / estimatedRowHeight);
  const visibleCount = Math.ceil(viewportHeight / estimatedRowHeight);
  return {
    start: Math.max(0, firstVisible - overscan),
    end: Math.min(lineCount, firstVisible + visibleCount + overscan),
  };
}
