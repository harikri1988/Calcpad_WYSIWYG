import assert from "node:assert/strict";
import test from "node:test";

import type { WorksheetState } from "../worksheet";
import { createRenderedLines, PresentationController, visibleLineRange } from "../presentation";

const lines = [
  { id: "one", ordinal: 0, text: "a = 1", start: 0, end: 5 },
  { id: "two", ordinal: 1, text: "b = a + 1", start: 6, end: 15 },
];

function worksheet(overrides: Partial<WorksheetState> = {}): WorksheetState {
  return { source: "a = 1\nb = a + 1", lines, documentVersion: 0, evaluating: false, ...overrides };
}

test("show-code toggle only changes persisted presentation state", () => {
  const values = new Map<string, string>();
  const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) };
  const presentation = new PresentationController({ storage });
  presentation.activateLine("two");
  presentation.setSelection({ start: 8, end: 8 });

  presentation.setShowCodeEverywhere(true);
  const sourceView = presentation.viewport(worksheet());
  presentation.setShowCodeEverywhere(false);
  const renderedView = presentation.viewport(worksheet());

  assert.equal(sourceView.kind, "source-all");
  assert.equal(sourceView.source, "a = 1\nb = a + 1");
  assert.equal(renderedView.kind, "focused-rendered");
  assert.equal(renderedView.activeLineId, "two");
  assert.deepEqual(renderedView.selection, { start: 8, end: 8 });
  assert.equal(values.get("calcpad.wysiwyg.display-mode"), "focused-rendered");
});

test("rendered rows expose skeleton, diagnostic error, and empty states", () => {
  assert.equal(createRenderedLines(worksheet({ evaluating: true }))[0].state, "pending");
  const errored = createRenderedLines(worksheet({ result: {
    documentVersion: 0,
    blocks: [],
    diagnostics: [{ lineId: "two", start: 6, end: 7, severity: "error", message: "bad expression" }],
  } }));
  assert.equal(errored[0].state, "empty");
  assert.equal(errored[1].state, "error");
});

test("viewport window limits rendered rows with overscan", () => {
  assert.deepEqual(visibleLineRange(100, 100, 50, 10, 2), { start: 8, end: 17 });
});
