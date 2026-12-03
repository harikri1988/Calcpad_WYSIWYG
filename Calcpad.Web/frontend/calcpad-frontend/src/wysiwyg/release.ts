import type { DisplayMode } from "./protocol";
import type { PresentationStorage } from "./presentation";

/**
 * Phase 5 boundary for host-provided remote configuration. A host may refresh
 * this value at any time; `enabled: false` is the remote kill switch.
 */
export interface WysiwygReleaseConfig {
  enabled: boolean;
  /** Gradual rollout percentage. Omit it for a fully enabled flag. */
  rolloutPercent?: number;
  /** A stable, non-content identifier supplied by the signed-in host. */
  cohortKey?: string;
}

export interface ReleaseContext {
  /** Existing workspaces retain the code-first view until they opt in. */
  isExistingWorkspace: boolean;
  cohortKey?: string;
}

export interface WysiwygAvailability {
  enabled: boolean;
  reason: "enabled" | "flag-disabled" | "outside-rollout";
}

export type WysiwygTelemetryName =
  | "opened"
  | "mode-changed"
  | "evaluation-completed"
  | "evaluation-failed"
  | "disabled-remotely";

/** Deliberately excludes source, rendered HTML, diagnostic text, and user IDs. */
export interface WysiwygTelemetryEvent {
  feature: "wysiwyg-worksheet";
  name: WysiwygTelemetryName;
  documentVersion?: number;
  durationMs?: number;
  mode?: DisplayMode;
}

export interface WysiwygTelemetry {
  record(event: WysiwygTelemetryEvent): void;
}

export const WYSIWYG_MODE_STORAGE_KEY = "calcpad.wysiwyg.display-mode";

function stableBucket(value: string): number {
  // FNV-1a provides a deterministic, dependency-free cohort bucket.
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) % 100;
}

function validPercent(value: number | undefined): value is number {
  return value !== undefined && Number.isFinite(value) && value >= 0 && value <= 100;
}

/**
 * Evaluates a remote flag safely. Invalid rollout values fail closed, so a
 * malformed remote response cannot accidentally expose the feature.
 */
export function resolveWysiwygAvailability(
  config: WysiwygReleaseConfig | undefined,
  context: Pick<ReleaseContext, "cohortKey"> = {},
): WysiwygAvailability {
  if (!config?.enabled) return { enabled: false, reason: "flag-disabled" };
  if (config.rolloutPercent === undefined) return { enabled: true, reason: "enabled" };
  if (!validPercent(config.rolloutPercent)) return { enabled: false, reason: "flag-disabled" };
  if (config.rolloutPercent === 100) return { enabled: true, reason: "enabled" };
  const key = context.cohortKey ?? config.cohortKey;
  if (!key || config.rolloutPercent === 0 || stableBucket(key) >= config.rolloutPercent) {
    return { enabled: false, reason: "outside-rollout" };
  }
  return { enabled: true, reason: "enabled" };
}

function isDisplayMode(value: string | null): value is DisplayMode {
  return value === "focused-rendered" || value === "default" || value === "source-all" || value === "report";
}

/**
 * Migrates conservatively: a persisted user choice wins; existing workspaces
 * otherwise retain source-all, while newly created workspaces use the rollout
 * default. This function does not write storage or trigger evaluation.
 */
export function resolveInitialDisplayMode(
  availability: WysiwygAvailability,
  context: ReleaseContext,
  storage?: PresentationStorage,
  storageKey = WYSIWYG_MODE_STORAGE_KEY,
  defaultMode: DisplayMode = "default",
): DisplayMode {
  if (!availability.enabled) return "source-all";
  const persisted = storage?.getItem(storageKey) ?? null;
  if (isDisplayMode(persisted)) return persisted;
  if (context.isExistingWorkspace) return "source-all";
  return defaultMode;
}

/** Creates a telemetry-safe event and rejects non-finite durations. */
export function createWysiwygTelemetryEvent(
  name: WysiwygTelemetryName,
  details: Omit<WysiwygTelemetryEvent, "feature" | "name"> = {},
): WysiwygTelemetryEvent {
  const event: WysiwygTelemetryEvent = { feature: "wysiwyg-worksheet", name };
  if (details.mode !== undefined) event.mode = details.mode;
  if (details.documentVersion !== undefined && Number.isInteger(details.documentVersion) && details.documentVersion >= 0) {
    event.documentVersion = details.documentVersion;
  }
  if (details.durationMs !== undefined && Number.isFinite(details.durationMs) && details.durationMs >= 0) {
    event.durationMs = details.durationMs;
  }
  return event;
}

/** Emits a kill-switch event exactly when a previously enabled feature is disabled. */
export class WysiwygReleaseController {
  private availability: WysiwygAvailability;

  public constructor(
    config: WysiwygReleaseConfig | undefined,
    private readonly context: ReleaseContext,
    private readonly telemetry?: WysiwygTelemetry,
  ) {
    this.availability = resolveWysiwygAvailability(config, context);
  }

  public snapshot(): Readonly<WysiwygAvailability> { return this.availability; }

  public update(config: WysiwygReleaseConfig | undefined): Readonly<WysiwygAvailability> {
    const next = resolveWysiwygAvailability(config, this.context);
    if (this.availability.enabled && !next.enabled) {
      this.telemetry?.record(createWysiwygTelemetryEvent("disabled-remotely"));
    }
    this.availability = next;
    return this.availability;
  }
}
