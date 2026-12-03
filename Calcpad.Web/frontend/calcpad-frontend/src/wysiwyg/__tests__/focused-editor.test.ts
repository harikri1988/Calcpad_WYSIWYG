import assert from "node:assert/strict";
import test from "node:test";

import { compensateScrollTop, FocusedEditorController, type EditScheduler } from "../focused-editor";
import type { EvaluationClient, EvaluationResult } from "../protocol";
import { PresentationController } from "../presentation";
import { WorksheetController } from "../worksheet";

class Client implements EvaluationClient {
  public calls: Array<{ source: string; version: number }> = [];
  public async evaluate(source: string, version: number): Promise<EvaluationResult> {
    this.calls.push({ source, version });
    return { documentVersion: version, blocks: [], diagnostics: [] };
  }
}

class Scheduler implements EditScheduler {
  public callback?: () => void;
  public set(callback: () => void): unknown { this.callback = callback; return callback; }
  public clear(handle: unknown): void { if (this.callback === handle) this.callback = undefined; }
  public run(): void { const callback = this.callback; this.callback = undefined; callback?.(); }
}

test("focused editor updates canonical source immediately and debounces evaluation", () => {
  const client = new Client();
  const worksheet = new WorksheetController("a = 1\nb = 2", client, (() => { let i = 0; return () => `l${++i}`; })());
  const presentation = new PresentationController();
  const scheduler = new Scheduler();
  const editor = new FocusedEditorController({ worksheet, presentation, scheduler });
  editor.activate(worksheet.snapshot().lines[0].id, 2);

  editor.applyEditorSource("a = 10\nb = 2", { start: 6, end: 6 });
  assert.equal(worksheet.snapshot().source, "a = 10\nb = 2");
  assert.equal(worksheet.snapshot().evaluating, true);
  assert.equal(client.calls.length, 0);
  assert.equal(editor.snapshot().editingLineId, worksheet.snapshot().lines[0].id);

  scheduler.run();
  assert.equal(client.calls.length, 1);
  assert.equal(client.calls[0].source, "a = 10\nb = 2");
});

test("escape commits, and Arrow-boundary navigation moves the one active editor", () => {
  const worksheet = new WorksheetController("a\nb", { evaluate: async (_source, version) => ({ documentVersion: version, blocks: [], diagnostics: [] }) });
  const presentation = new PresentationController();
  const editor = new FocusedEditorController({ worksheet, presentation, scheduler: new Scheduler() });
  editor.activate(worksheet.snapshot().lines[0].id);

  assert.equal(editor.moveBy(1), worksheet.snapshot().lines[1].id);
  assert.equal(editor.cancel(), worksheet.snapshot().lines[1].id);
  assert.equal(editor.snapshot().editingLineId, undefined);
  assert.equal(presentation.snapshot().activeLineId, worksheet.snapshot().lines[1].id);
  assert.deepEqual(editor.snapshot().selection, { start: 2, end: 2 });
});

test("commit-only editing evaluates once on leaving a changed line", () => {
  const client = new Client();
  const worksheet = new WorksheetController("a\nb", client);
  const scheduler = new Scheduler();
  const editor = new FocusedEditorController({
    worksheet, presentation: new PresentationController(), scheduler, evaluateOnCommit: true,
  });
  editor.activate(worksheet.snapshot().lines[0].id);
  editor.applyEditorSource("aa\nb", { start: 2, end: 2 });
  scheduler.run();
  assert.equal(client.calls.length, 0);
  editor.moveBy(1);
  assert.deepEqual(client.calls.map(call => call.source), ["aa\nb"]);
  editor.commit();
  assert.equal(client.calls.length, 1);
});

test("scroll compensation preserves the viewport anchor when output height changes", () => {
  assert.equal(compensateScrollTop(100, 20, 65), 145);
  assert.equal(compensateScrollTop(10, 50, 20), 0);
});
