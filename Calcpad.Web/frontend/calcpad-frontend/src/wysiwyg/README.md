# WYSIWYG Phase 0 contracts

`protocol.ts` is the frozen, framework-independent boundary for the source
projection and existing Calcpad evaluation/render path.

- The source document is canonical; rendered HTML is only a sanitized view.
- Character offsets are zero-based, UTF-16, and half-open (`[start, end)`).
- An `EvaluationResult` may be applied only if its `documentVersion` equals the
  current source version. Superseded requests must be aborted.
- Until parser spans are exposed, use `projectPhysicalLines` and keep multi-line
  constructs behind a feature flag.

The host UI owns sanitization at its existing render boundary. It must not put
the `html` field into a raw DOM insertion API without that policy.

## Phase 1 foundation

- `reconciler.ts` deterministically projects physical lines and preserves IDs
  through unambiguous inserts, deletes, and reorders.
- `worksheet.ts` owns the canonical source, monotonically increasing document
  version, active abort controller, and current evaluation result.
- `evaluation-adapter.ts` maps existing evaluator source-span responses to
  projection line IDs through a transport seam; it never guesses an owner for
  an unmapped render fragment.
- A source edit immediately clears current output, aborts superseded work, and
  applies only a non-aborted response whose version equals the current version.

After installing the frontend package's development dependencies, run
`npm run test:wysiwyg` from `Calcpad.Web/frontend/calcpad-frontend`.

## Phase 2 presentation shell

`presentation.ts` is the framework-light counterpart to the host UI shell:

- `PresentationController` owns the persisted show-code-everywhere preference,
  selected line, and source selection. Changing mode never touches canonical
  source or the evaluator.
- `createRenderedLines` gives a host one stable row per projected line with
  `pending` skeleton, mapped error, empty, or rendered state. Render-block HTML
  remains host-sanitized before DOM insertion.
- `visibleLineRange` supplies a small virtualized-viewport window. A Vue host
  should render that range, use block height hints when available, and retain
  the active row as its focus anchor.

## Phase 3 focused editing

- `focused-editor.ts` provides the framework-light behavior for one mounted
  `ActiveLineEditor`. Hosts forward their shared Monaco/textarea model through
  `applyEditorSource`; source changes take effect immediately and evaluation is
  debounced (200 ms by default).
- `activate`, `moveBy`, and `commit`/`cancel` implement rendered-row click,
  Arrow-boundary navigation, and Escape focus return without creating a second
  source model. Native Enter, paste, IME, undo, and redo remain owned by the
  host editor's single canonical document model.
- Hosts can set `evaluateOnCommit` to defer evaluation until the user leaves
  the edited line. `control-blocks.ts` groups nested conditional and loop
  directives so the browser host can edit the full source block together.
- `compensateScrollTop` lets the viewport preserve its visual anchor when an
  evaluation changes a rendered row's height.

The local `CalcpadCE` checkout now has an experimental browser host at
`CalcpadCE/Calcpad.Web/frontend/calcpad-web/wysiwyg.html`. Its limitations and
launch instructions are documented in `docs/local-testing.md`.

## Phase 4 engineering richness

`rich-output.ts` adds the host-neutral pieces needed for complex evaluator
output. Renderer fragments can carry a source span, semantic kind, intrinsic
dimensions, and a text equivalent. `createRichOutputRows` renders a multi-line
fragment once at its first source line while retaining continuation rows for
editing and diagnostics. `resolveOutputSize` avoids clipping plots/SVGs and
uses horizontal scrolling for over-wide grids. `sanitizeRichBlock` is an
explicit host-sanitizer seam; it does not grant raw HTML any trust. Finally,
`createErrorBlock` and `createPrintExportPlan` provide accessible errors and a
pending-output-free semantic export plan.

## Phase 5 hardening and rollout

`release.ts` provides a fail-closed remote feature-flag boundary, deterministic
percentage rollout, a conservative migration default, content-free telemetry,
and an observable remote kill switch. The host supplies authenticated remote
configuration and must switch any mounted worksheet to the legacy source-all
surface when `WysiwygReleaseController` becomes disabled. The operational
release checklist and support/rollback playbook live in
`docs/wysiwyg-rollout.md`.
