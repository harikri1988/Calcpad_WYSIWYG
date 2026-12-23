import assert from "node:assert/strict";
import test from "node:test";

import { mapEngineResponse } from "../evaluation-adapter";
import { isWysiwygResponse } from "../protocol";
import { reconcileLines } from "../reconciler";
import { isVerifiedExpandedAnchor, projectExpandedResponse } from "../expanded-projection";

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

test("validates the frozen WYSIWYG response envelope and sequential expanded lines", () => {
  const response = {
    schemaVersion: 1,
    documentVersion: 4,
    evaluationId: "eval-4",
    html: "<main>4 m</main>",
    expandedLines: [
      {
        number: 1,
        text: "v = 4 m",
        origin: {
          kind: "source",
          primary: { file: null, line: 1, column: 1 },
          callSite: null,
          candidates: [],
          reason: null,
        },
      },
    ],
    completeness: "complete",
    diagnostics: [],
  };

  assert.equal(isWysiwygResponse(response), true);
  assert.equal(isWysiwygResponse({ ...response, expandedLines: [{ ...response.expandedLines[0], number: 2 }] }), false);
  assert.equal(isWysiwygResponse({ ...response, documentVersion: "4" }), false);
});

test("P3 projection keeps expanded identities and rejects unverified anchors", () => {
  const response = {
    schemaVersion: 1,
    documentVersion: 4,
    evaluationId: "eval-4",
    html: '<p data-evaluation-id="eval-4" data-expanded-line="1">4 m</p>',
    expandedLines: [
      { number: 1, text: "v = 4 m", origin: { kind: "source", primary: { file: null, line: 1, column: 1 }, callSite: null, candidates: [], reason: null } },
      { number: 2, text: "w = 5 m", origin: { kind: "source", primary: { file: null, line: 2, column: 1 }, callSite: null, candidates: [], reason: null } },
    ],
    completeness: "complete",
    diagnostics: [],
  };

  const projection = projectExpandedResponse(response);
  assert.ok(projection);
  assert.equal(projection.text, "v = 4 m\nw = 5 m");
  assert.equal(projection.lines.length, 2);
  assert.equal(isVerifiedExpandedAnchor(projection, "eval-4", 2), true);
  assert.equal(isVerifiedExpandedAnchor(projection, "wrong", 2), false);
  assert.equal(isVerifiedExpandedAnchor(projection, "eval-4", 3), false);

  const incomplete = projectExpandedResponse({ ...response, completeness: "incomplete" });
  assert.ok(incomplete);
  assert.equal(incomplete.complete, false);
  assert.deepEqual(incomplete.lines, []);
  assert.equal(isVerifiedExpandedAnchor(incomplete, "eval-4", 1), false);
});
