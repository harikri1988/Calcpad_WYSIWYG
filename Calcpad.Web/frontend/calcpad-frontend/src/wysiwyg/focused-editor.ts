import type { LineId, SourceLine } from "./protocol";
import { type PresentationController, type SourceSelection } from "./presentation";
import { type WorksheetController } from "./worksheet";

/** Minimal timer seam for browser, desktop, and test hosts. */
export interface EditScheduler {
  set(callback: () => void, delayMs: number): unknown;
  clear(handle: unknown): void;
}

export interface FocusedEditorOptions {
  worksheet: WorksheetController;
  presentation: PresentationController;
  scheduler?: EditScheduler;
  debounceMs?: number;
  evaluateOnCommit?: boolean;
}

export interface ActiveLineEditorState {
  /** The row currently replaced by the host's Monaco/textarea binding. */
  editingLineId?: LineId;
  /** Selection in canonical source offsets, suitable for restoring Monaco. */
  selection?: SourceSelection;
}

const browserScheduler: EditScheduler = {
  set: (callback, delayMs) => setTimeout(callback, delayMs),
  clear: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
};

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(Math.max(value, minimum), maximum);
}

function sourceLineAt(lines: readonly SourceLine[], offset: number): SourceLine | undefined {
  if (lines.length === 0) return undefined;
  const clampedOffset = clamp(offset, 0, lines[lines.length - 1].end);
  return lines.find((line) => clampedOffset >= line.start && clampedOffset <= line.end)
    ?? lines[lines.length - 1];
}

/**
 * Framework-independent state behind ActiveLineEditor. A host supplies exactly
 * one editor instance and forwards its full source-model changes here. Native
 * Enter, IME, paste, undo, and redo stay in that one canonical source model.
 */
export class FocusedEditorController {
  private readonly worksheet: WorksheetController;
  private readonly presentation: PresentationController;
  private readonly scheduler: EditScheduler;
  private readonly debounceMs: number;
  private readonly evaluateOnCommit: boolean;
  private timer?: unknown;
  private pendingEvaluation = false;
  private state: ActiveLineEditorState = {};

  public constructor(options: FocusedEditorOptions) {
    this.worksheet = options.worksheet;
    this.presentation = options.presentation;
    this.scheduler = options.scheduler ?? browserScheduler;
    this.debounceMs = options.debounceMs ?? 200;
    this.evaluateOnCommit = options.evaluateOnCommit ?? false;
    if (this.debounceMs < 0) throw new RangeError("debounceMs must be non-negative.");
  }

  public snapshot(): Readonly<ActiveLineEditorState> { return this.state; }

  /** Replace just one rendered row with the editor, placing its caret nearby. */
  public activate(lineId: LineId, requestedOffset?: number): void {
    const line = this.worksheet.snapshot().lines.find((item) => item.id === lineId);
    if (line === undefined) return;
    const offset = clamp(requestedOffset ?? line.start, line.start, line.end);
    const selection = { start: offset, end: offset };
    this.presentation.activateLine(lineId);
    this.presentation.setSelection(selection);
    this.state = { editingLineId: lineId, selection };
  }

  /** Source changes are immediate; evaluation is coalesced for rapid typing. */
  public applyEditorSource(source: string, selection: SourceSelection): void {
    const normalized = this.normalizeSelection(source, selection);
    this.worksheet.replaceSource(source, { evaluate: false });
    const selectedLine = sourceLineAt(this.worksheet.snapshot().lines, normalized.end);
    this.presentation.activateLine(selectedLine?.id);
    this.presentation.setSelection(normalized);
    this.state = { editingLineId: selectedLine?.id, selection: normalized };
    this.pendingEvaluation = true;
    if (!this.evaluateOnCommit) this.scheduleEvaluation();
  }

  /** Commit and return focus to the selected rendered-row container. */
  public commit(): LineId | undefined {
    this.flushEvaluation();
    const lineId = this.state.editingLineId;
    this.state = { selection: this.state.selection };
    return lineId;
  }

  /** Escape has commit semantics; already-applied source text is never discarded. */
  public cancel(): LineId | undefined { return this.commit(); }

  /** Move editing focus to an adjacent projected line at an Arrow boundary. */
  public moveBy(delta: -1 | 1): LineId | undefined {
    const lines = this.worksheet.snapshot().lines;
    const index = lines.findIndex((line) => line.id === this.state.editingLineId);
    const next = lines[index + delta];
    if (next === undefined) return undefined;
    this.flushEvaluation();
    this.activate(next.id, delta < 0 ? next.end : next.start);
    return next.id;
  }

  public dispose(): void {
    if (this.timer !== undefined) this.scheduler.clear(this.timer);
    this.timer = undefined;
  }

  private scheduleEvaluation(): void {
    if (this.timer !== undefined) this.scheduler.clear(this.timer);
    this.timer = this.scheduler.set(() => {
      this.timer = undefined;
      this.pendingEvaluation = false;
      this.worksheet.evaluate();
    }, this.debounceMs);
  }

  private flushEvaluation(): void {
    if (this.timer !== undefined) this.scheduler.clear(this.timer);
    this.timer = undefined;
    if (!this.pendingEvaluation) return;
    this.pendingEvaluation = false;
    this.worksheet.evaluate();
  }

  private normalizeSelection(source: string, selection: SourceSelection): SourceSelection {
    if (!Number.isInteger(selection.start) || !Number.isInteger(selection.end)) {
      throw new RangeError("Selection offsets must be integers.");
    }
    const start = clamp(selection.start, 0, source.length);
    return { start, end: clamp(selection.end, start, source.length) };
  }
}

/** Scroll compensation for a row whose rendered height changed during evaluation. */
export function compensateScrollTop(scrollTop: number, heightBefore: number, heightAfter: number): number {
  return Math.max(0, scrollTop + heightAfter - heightBefore);
}
