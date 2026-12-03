# WYSIWYG rollout and support playbook

## Release checklist

- Keep `wysiwygWorksheet.enabled` false until P0 fixture, accessibility, CSP, and browser-matrix checks pass.
- Start with a stable cohort key and a small `rolloutPercent`; expand only after evaluation failures and interaction latency remain within the release SLOs.
- Verify that telemetry contains only event metadata: never source text, HTML, diagnostics, document IDs, or cohort keys.
- Exercise the remote kill switch during the release rehearsal. A disabled flag must immediately select the legacy source-all experience for newly opened worksheets.
- Retain the legacy editor and its evaluation path for the full rollout window.

## Migration behavior

The feature is off by default. When it is enabled for a cohort, existing workspaces remain in source-all mode unless the user has already saved a WYSIWYG preference. New workspaces use `focused-rendered` unless the host supplies another release default. Disabling the flag always falls back to source-all without changing canonical source or deleting the saved preference.

## Support response

1. Disable `wysiwygWorksheet` for the affected cohort (or globally) if output is incorrect, inaccessible, or unsafe.
2. Ask the user to reopen the worksheet; confirm it is in source-all mode and that the canonical source is intact.
3. Capture the application version, browser version, feature-flag decision, and sanitized diagnostic category. Do not request worksheet content unless the normal support policy authorizes it.
4. File the issue with the fixture/reproduction path, then keep the feature disabled for that cohort until the P0 regression and rollback test pass.
