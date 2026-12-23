import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

import { reconcileLines } from "../reconciler";
import { projectPhysicalLines } from "../protocol";

function ids() {
  let index = 0;
  return () => `test-${++index}`;
}

test("preserves unique line IDs through insert, delete, and reorder", () => {
  const makeId = ids();
  const original = reconcileLines([], "a = 1\nb = 2\nc = a + b", makeId);
  const inserted = reconcileLines(original, "note\na = 1\nb = 2\nc = a + b", makeId);
  const deleted = reconcileLines(inserted, "note\na = 1\nc = a + b", makeId);
  const reordered = reconcileLines(deleted, "c = a + b\nnote\na = 1", makeId);

  assert.equal(inserted[1].id, original[0].id);
  assert.equal(inserted[3].id, original[2].id);
  assert.equal(deleted[2].id, original[2].id);
  assert.equal(reordered[0].id, original[2].id);
  assert.equal(reordered[2].id, original[0].id);
});

test("only retains repeated-line IDs when their ordinal is unchanged", () => {
  const makeId = ids();
  const original = reconcileLines([], "same\nkeep\nsame", makeId);
  const reordered = reconcileLines(original, "same\nsame\nkeep", makeId);

  assert.equal(reordered[0].id, original[0].id);
  assert.notEqual(reordered[1].id, original[2].id);
  assert.equal(reordered[2].id, original[1].id);
});

test("uses UTF-16 half-open offsets and excludes CR from CRLF lines", () => {
  const lines = reconcileLines([], "a\r\nb", ids());
  assert.deepEqual(
    lines.map(({ ordinal, start, end, text }) => ({ ordinal, start, end, text })),
    [
      { ordinal: 0, start: 0, end: 1, text: "a" },
      { ordinal: 1, start: 3, end: 4, text: "b" },
    ],
  );
});

test("matches shared Phase 0 fixtures exactly", () => {
  const fixtureDirectory = resolve(process.cwd(), "../../../Calcpad.Tests/WysiwygFixtures");
  const fixtureNames = [
    "basic-units.fixture.json",
    "rich-output.fixture.json",
    "mixed-origin-macro.fixture.json",
  ];

  for (const fixtureName of fixtureNames) {
    const fixture = JSON.parse(readFileSync(resolve(fixtureDirectory, fixtureName), "utf8"));
    const actual = projectPhysicalLines(fixture.source).map(({ ordinal, start, end, text }) => ({
      ordinal,
      start,
      end,
      text,
    }));
    assert.deepEqual(actual, fixture.expectedProjection, fixtureName);
  }
});
