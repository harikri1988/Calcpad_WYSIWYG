import assert from "node:assert/strict";
import test from "node:test";

import { mapEngineResponse } from "../evaluation-adapter";
import { reconcileLines } from "../reconciler";

test("maps engine fragments and diagnostics to their source line IDs", () => {
  const lines = reconcileLines([], "a = 1\nb = a + 2", (() => {
    let i = 0;
    return () => `line-${++i}`;
  })());
  const result = mapEngineResponse({
    documentVersion: 3,
    fragments: [
      { start: 0, end: 5, html: "<span>1</span>", status: "ok" },
      { start: 6, end: 15, html: "<span>3</span>", status: "ok" },
      { start: 99, end: 99, html: "<span>ignored</span>", status: "ok" },
    ],
    diagnostics: [
      { start: 10, end: 11, severity: "error", message: "bad symbol" },
    ],
  }, lines);

  assert.equal(result.documentVersion, 3);
  assert.deepEqual(result.blocks.map((block) => block.lineId), [lines[0].id, lines[1].id]);
  assert.equal(result.diagnostics[0].lineId, lines[1].id);
});
