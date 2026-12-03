import {
  type EvaluationClient,
  type EvaluationResult,
  type SourceLine,
  type WorksheetProjection,
  isCurrentEvaluation,
} from "./protocol";
import { type LineIdFactory, reconcileLines } from "./reconciler";

export interface WorksheetState extends WorksheetProjection {
  /** Increments once per canonical-source change, beginning at zero. */
  documentVersion: number;
  /** A fresh edit is evaluating; no prior result is exposed as current. */
  evaluating: boolean;
}

export type WorksheetListener = (state: Readonly<WorksheetState>) => void;

export interface ReplaceSourceOptions {
  /** Set false while a host coalesces keystrokes before evaluating. */
  evaluate?: boolean;
}

/**
 * Owns canonical source, projection reconciliation, and evaluation lifecycle.
 * It is intentionally UI-agnostic: Vue/Monaco bind through `subscribe` and
 * call `replaceSource` on a source edit.
 */
export class WorksheetController {
  private readonly listeners = new Set<WorksheetListener>();
  private abortController?: AbortController;
  private state: WorksheetState;

  public constructor(
    initialSource: string,
    private readonly client: EvaluationClient,
    makeLineId?: LineIdFactory,
  ) {
    this.state = {
      source: initialSource,
      lines: reconcileLines([], initialSource, makeLineId),
      documentVersion: 0,
      evaluating: false,
    };
    this.makeLineId = makeLineId;
  }

  private readonly makeLineId?: LineIdFactory;

  public snapshot(): Readonly<WorksheetState> {
    return this.state;
  }

  public subscribe(listener: WorksheetListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  /** Replace source, invalidate displayed output, and begin an evaluation. */
  public replaceSource(source: string, options: ReplaceSourceOptions = {}): void {
    if (source === this.state.source) return;

    this.abortController?.abort();
    const lines = reconcileLines(this.state.lines, source, this.makeLineId);
    this.state = {
      source,
      lines,
      documentVersion: this.state.documentVersion + 1,
      evaluating: true,
      // Deliberately omit result: a previous evaluation must never masquerade
      // as current output after source changes.
    };
    this.emit();
    if (options.evaluate !== false) this.evaluateCurrent();
  }

  /** Evaluate initial source or retry the current source without a text change. */
  public evaluate(): void {
    this.abortController?.abort();
    this.state = { ...this.state, evaluating: true, result: undefined };
    this.emit();
    this.evaluateCurrent();
  }

  public dispose(): void {
    this.abortController?.abort();
    this.listeners.clear();
  }

  private evaluateCurrent(): void {
    const abortController = new AbortController();
    this.abortController = abortController;
    const { source, documentVersion } = this.state;

    void this.client.evaluate(source, documentVersion, abortController.signal)
      .then((result) => this.accept(result, abortController))
      .catch((error: unknown) => {
        if (!abortController.signal.aborted) this.fail(error, abortController);
      });
  }

  private accept(result: EvaluationResult, request: AbortController): void {
    if (request !== this.abortController || request.signal.aborted) return;
    if (!isCurrentEvaluation(this.state.documentVersion, result)) return;
    this.state = { ...this.state, result, evaluating: false };
    this.emit();
  }

  private fail(_error: unknown, request: AbortController): void {
    if (request !== this.abortController || request.signal.aborted) return;
    this.state = { ...this.state, evaluating: false };
    this.emit();
  }

  private emit(): void {
    for (const listener of this.listeners) listener(this.state);
  }
}

/** Keeps this import visible in generated declarations. */
export type { SourceLine };
