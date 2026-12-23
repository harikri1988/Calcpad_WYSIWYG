import assert from "node:assert/strict";
import test from "node:test";

import {
  SourceTabStore,
  canInlineEdit,
  resolveExpandedNavigation,
  sourceOffsetForLine,
} from "../source-tabs";
import type { ExpandedLineFrameMessage, WysiwygResponse } from "../protocol";

test("source tabs preserve independent unsaved buffers and reopen existing paths", () => {
  const tabs = new SourceTabStore();
  tabs.openRoot("root = 1", "C:\\work\\root.cpd", "root.cpd");
  const include = tabs.openLoaded({
    path: "C:\\work\\nested.cpd",
    content: "a\r\nb\r\nc",
    fileRevision: "rev-1",
  });

  tabs.updateSource(include.id, "draft");
  assert.equal(tabs.isDirty(include.id), true);
  assert.equal(tabs.openLoaded({
    path: "C:\\work\\nested.cpd",
    content: "on-disk",
    fileRevision: "rev-2",
  }).id, include.id);
  assert.equal(tabs.getActive()?.source, "draft");
});

test("reopening the root preserves its unsaved buffer", () => {
  const tabs = new SourceTabStore();
  const root = tabs.openRoot("original", "C:\\work\\root.cpd", "root.cpd", "rev-1");
  tabs.updateSource(root.id, "unsaved root");
  tabs.openRoot("unsaved root", "C:\\work\\root.cpd", "root.cpd", "rev-1");
  assert.equal(tabs.getActive()?.source, "unsaved root");
  assert.equal(tabs.isDirty(root.id), true);
});

test("reload replaces a buffer with the server revision and marks it clean", () => {
  const tabs = new SourceTabStore();
  const tab = tabs.openLoaded({
    path: "C:\\work\\nested.cpd",
    content: "disk",
    fileRevision: "rev-1",
  });

  tabs.updateSource(tab.id, "unsaved draft");
  assert.equal(tabs.isDirty(tab.id), true);
  tabs.reload(tab.id, "external disk", "rev-2");
  assert.equal(tabs.isDirty(tab.id), false);
  assert.equal(tabs.getActive()?.source, "external disk");
  assert.equal(tabs.getActive()?.fileRevision, "rev-2");
  tabs.setRevision(tab.id, "rev-3");
  assert.equal(tabs.getActive()?.fileRevision, "rev-3");
});

test("saving a snapshot preserves edits made while the save is pending", () => {
  const tabs = new SourceTabStore();
  const tab = tabs.openLoaded({ path: "C:\\work\\part.cpd", content: "old", fileRevision: "1" });
  tabs.updateSource(tab.id, "saving");
  tabs.updateSource(tab.id, "newer edit");
  tabs.markSaved(tab.id, "saving", "2");
  assert.equal(tabs.getActive()?.source, "newer edit");
  assert.equal(tabs.getActive()?.savedSource, "saving");
  assert.equal(tabs.isDirty(tab.id), true);
});

test("physical selections use UTF-16 line offsets", () => {
  assert.equal(sourceOffsetForLine("a\r\nb", 2), 3);
  assert.equal(sourceOffsetForLine("a\rb", 2), 2);
  const tabs = new SourceTabStore();
  const tab = tabs.openLoaded({ path: "C:\\work\\nested.cpd", content: "a\r\nb", fileRevision: "1" });
  tabs.setSelection(tab.id, 2, 2);
  assert.deepEqual(tabs.getActive()?.selection, { start: 3, end: 4 });
});

test("navigation resolves only the current complete evaluation", () => {
  const response: WysiwygResponse = {
    schemaVersion: 1,
    documentVersion: 3,
    evaluationId: "eval-1",
    html: "",
    completeness: "complete",
    diagnostics: [],
    expandedLines: [{
      number: 7,
      text: "x",
      origin: {
        kind: "macro",
        primary: { file: "C:\\work\\macros.cpd", line: 4, column: 1 },
        callSite: { file: "C:\\work\\root.cpd", line: 12, column: null },
        candidates: [],
        reason: null,
      },
    }],
  };
  const message: ExpandedLineFrameMessage = {
    evaluationId: "eval-1",
    expandedLine: 7,
    action: "primary",
  };
  assert.equal(resolveExpandedNavigation(response, "eval-1", message)?.location.line, 4);
  assert.equal(resolveExpandedNavigation(response, "eval-old", message), null);
  assert.equal(resolveExpandedNavigation({ ...response, completeness: "incomplete" }, "eval-1", message), null);
});

test("inline edit is allowed only for a source origin in the matching tab", () => {
  const tabs = new SourceTabStore();
  const root = tabs.openRoot("x", "C:\\work\\root.cpd", "root.cpd");
  assert.equal(canInlineEdit(root, "C:\\work\\root.cpd", {
    kind: "source",
    primary: { file: "C:\\work\\root.cpd", line: 1, column: 1 },
    callSite: null,
    candidates: [],
    reason: null,
  }), true);
  assert.equal(canInlineEdit(root, "C:\\work\\root.cpd", {
    kind: "macro",
    primary: { file: "C:\\work\\macros.cpd", line: 1, column: 1 },
    callSite: null,
    candidates: [],
    reason: null,
  }), false);
});
