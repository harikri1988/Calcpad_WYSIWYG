import assert from "node:assert/strict";
import test from "node:test";
import { controlBlocks } from "../control-blocks";
import { reconcileLines } from "../reconciler";

test("groups nested conditionals and loops, including inactive branches", () => {
  const source = "#if x\n#for i = 1 : 2\nx = i\n#loop\n#else\nx = 0\n#end if\nend";
  assert.deepEqual(controlBlocks(reconcileLines([], source)), [{ start: 0, end: 6 }]);
});

test("groups unfinished blocks and ignores directives in literal modes", () => {
  const source = "#html\n#if not a directive\n#end html\n#while x\nx = 1";
  assert.deepEqual(controlBlocks(reconcileLines([], source)), [{ start: 3, end: 4 }]);
});
