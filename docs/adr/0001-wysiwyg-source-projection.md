# ADR 0001: Keep one canonical worksheet source and project rendered output

**Status:** Accepted (Phase 0 contract freeze)  
**Date:** 2026-12-03

## Context

The WYSIWYG worksheet must add focused, rendered editing without reimplementing
the Calcpad language, evaluator, units, output renderer, or document format.
The browser needs a reliable relationship between source, diagnostics, and
rendered output while rapid edits may produce out-of-order responses.

## Decision

Use one plain-text canonical source document. WYSIWYG is a projection of that
source, never a second editable document.

The frozen browser-facing protocol is in
`Calcpad.Web/frontend/calcpad-frontend/src/wysiwyg/protocol.ts`:

- Source ranges are zero-based, UTF-16, half-open character offsets.
- Each projected physical source line has an opaque `LineId`; HTML is never an
  identity.
- A result is applied only when its `documentVersion` equals the current source
  version. A new edit aborts the previous evaluation request.
- The evaluator adapter must return blocks, diagnostics, and the echoed version.
- Parser-provided spans are preferred. Physical-line projection is the temporary
  deterministic fallback; multi-line constructs are feature-gated until spans
  exist.
- Rendered output remains an untrusted boundary and receives the existing
  Calcpad sanitizer/CSP policy before DOM insertion.

## Existing render request trace to preserve

1. The host source editor changes the canonical text and increments the local
   document version.
2. The WYSIWYG `EvaluationClient` adapter calls the existing evaluation/render
   endpoint using that source plus the version, forwarding an `AbortSignal`.
3. The existing Calcpad engine parses, evaluates, and renders; the API adapter
   associates returned fragments/diagnostics with source spans and echoes the
   version.
4. The client discards aborted, failed, or version-mismatched responses. Only a
   matching response updates the projection.
5. The host's existing sanitized-render path inserts the resulting fragments.

This is an adapter around the existing call path, not a new evaluator endpoint.
The concrete endpoint/controller names must be recorded beside its adapter when
the upstream Calcpad revision is pinned.

## Consequences

Mode changes cannot alter source text or create undo entries. The same shared
frontend contract can be used by web, desktop, and VS Code hosts. Rich,
multi-line output remains intentionally unavailable in WYSIWYG until its source
span mapping satisfies this contract.
