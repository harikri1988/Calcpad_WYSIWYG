import assert from "node:assert/strict";
import test from "node:test";

import {
  createWysiwygTelemetryEvent,
  resolveInitialDisplayMode,
  resolveWysiwygAvailability,
  WysiwygReleaseController,
} from "../release";

test("the feature flag is fail-closed and supports deterministic gradual rollout", () => {
  assert.deepEqual(resolveWysiwygAvailability(undefined), { enabled: false, reason: "flag-disabled" });
  assert.deepEqual(resolveWysiwygAvailability({ enabled: true, rolloutPercent: 0 }, { cohortKey: "any" }), {
    enabled: false, reason: "outside-rollout",
  });
  assert.deepEqual(resolveWysiwygAvailability({ enabled: true, rolloutPercent: 100 }), { enabled: true, reason: "enabled" });
  assert.deepEqual(resolveWysiwygAvailability({ enabled: true, rolloutPercent: 101 }, { cohortKey: "any" }), {
    enabled: false, reason: "flag-disabled",
  });
  assert.deepEqual(
    resolveWysiwygAvailability({ enabled: true, rolloutPercent: 37 }, { cohortKey: "stable-workspace" }),
    resolveWysiwygAvailability({ enabled: true, rolloutPercent: 37 }, { cohortKey: "stable-workspace" }),
  );
});

test("migration preserves old workspaces and always honours a saved choice", () => {
  const enabled = { enabled: true, reason: "enabled" } as const;
  assert.equal(resolveInitialDisplayMode(enabled, { isExistingWorkspace: true }), "source-all");
  assert.equal(resolveInitialDisplayMode(enabled, { isExistingWorkspace: false }), "focused-rendered");
  const storage = { getItem: () => "focused-rendered", setItem: () => undefined };
  assert.equal(resolveInitialDisplayMode(enabled, { isExistingWorkspace: true }, storage), "focused-rendered");
  assert.equal(resolveInitialDisplayMode({ enabled: false, reason: "flag-disabled" }, { isExistingWorkspace: false }, storage), "source-all");
});

test("telemetry is content-free and a remote disable is observable once", () => {
  assert.deepEqual(createWysiwygTelemetryEvent("evaluation-completed", { documentVersion: 2, durationMs: 18, mode: "focused-rendered" }), {
    feature: "wysiwyg-worksheet", name: "evaluation-completed", documentVersion: 2, durationMs: 18, mode: "focused-rendered",
  });
  assert.deepEqual(createWysiwygTelemetryEvent("evaluation-failed", { documentVersion: -1, durationMs: Number.NaN }), {
    feature: "wysiwyg-worksheet", name: "evaluation-failed",
  });

  const events: string[] = [];
  const controller = new WysiwygReleaseController({ enabled: true }, { isExistingWorkspace: false }, {
    record: (event) => events.push(event.name),
  });
  controller.update({ enabled: false });
  controller.update({ enabled: false });
  assert.deepEqual(events, ["disabled-remotely"]);
});
