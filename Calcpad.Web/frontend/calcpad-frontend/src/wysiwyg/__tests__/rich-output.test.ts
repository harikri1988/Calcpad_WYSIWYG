import assert from "node:assert/strict";
import test from "node:test";

import {
  createErrorBlock,
  createPrintExportPlan,
  createRichOutputRows,
  linesForSpan,
  resolveOutputSize,
  sanitizeRichBlock,
} from "../rich-output";

const lines = [
  { id: "one", ordinal: 0, text: "plot(", start: 0, end: 5 },
  { id: "two", ordinal: 1, text: "  x", start: 6, end: 9 },
  { id: "three", ordinal: 2, text: ")", start: 10, end: 11 },
  { id: "four", ordinal: 3, text: "# note", start: 12, end: 18 },
];

test("a multi-line rich block renders once and retains continuation rows", () => {
  const block = {
    lineId: "one", html: "<svg/>", status: "ok" as const, kind: "svg" as const,
    sourceSpan: { start: 0, end: 11 }, dimensions: { width: 600, height: 240 },
  };
  const rows = createRichOutputRows(lines, [block]);

  assert.deepEqual(linesForSpan(lines, block.sourceSpan).map((line) => line.id), ["one", "two", "three"]);
  assert.equal(rows[0].block, block);
  assert.equal(rows[1].continuationOf, "one");
  assert.equal(rows[2].continuationOf, "one");
  assert.equal(rows[3].block, undefined);
});

test("rich media scales while wide grids scroll rather than clip", () => {
  assert.deepEqual(resolveOutputSize({ lineId: "one", html: "", status: "ok", kind: "svg", dimensions: { width: 600, height: 240 } }, 300), {
    width: 300, height: 120, overflowX: "visible",
  });
  assert.deepEqual(resolveOutputSize({ lineId: "one", html: "", status: "ok", kind: "grid", dimensions: { width: 600, height: 240 } }, 300), {
    width: 600, height: 240, overflowX: "auto",
  });
});

test("rich output has explicit sanitization, error, and export boundaries", () => {
  const raw = { lineId: "four", html: "<script>x</script><em>note</em>", status: "ok" as const, kind: "markdown" as const };
  const safe = sanitizeRichBlock(raw, { sanitize: (html) => html.replace("<script>x</script>", "") });
  assert.equal(safe.html, "<em>note</em>");

  const error = createErrorBlock("four", [{ lineId: "four", start: 12, end: 13, severity: "error" as const, message: "Bad note" }]);
  assert.deepEqual(error, {
    role: "alert", lineId: "four", message: "Bad note",
    diagnostics: [{ lineId: "four", start: 12, end: 13, severity: "error", message: "Bad note" }],
  });

  const plan = createPrintExportPlan(lines, [safe, { ...raw, lineId: "one", status: "pending" }]);
  assert.deepEqual(plan, [{
    lineId: "four", sourceSpan: { start: 12, end: 18 }, html: "<em>note</em>", kind: "markdown",
    accessibleLabel: undefined, breakInside: "avoid",
  }]);
});
