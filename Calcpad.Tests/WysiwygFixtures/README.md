# WYSIWYG fixture curation

These Phase 0 fixtures define the minimum adapter parity gate:

1. Run each source through the legacy render request path and the new adapter.
2. Confirm the adapter echoes the supplied document version.
3. Compare calculation values and semantically equivalent sanitized output.
4. Confirm `expectedProjection` exactly matches the Phase 0 physical-line
   fallback, including zero-based half-open offsets.

`basic-units.fixture.json` is the initial exit-gate fixture. `rich-output.fixture.json`
is intentionally curated for later span/sanitization work; it must not enable
unsupported multi-line/rich constructs before their mapping contract is present.
`mixed-origin-macro.fixture.json` freezes expanded numbering and mixed-origin
expectations for macros. It deliberately supplies candidates instead of
inventing a single primary location.
