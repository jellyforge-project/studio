# Studio architecture — RC4 foundation 04C

This is a lossless extraction of RC3.2, not a rewrite. Foundation 04A separates document preprocessing and rendering setup; 04B extracts source mapping and preview HTML composition. Script execution order, global bindings, embedded dependencies, markup, styles and application bytes are unchanged. The displayed app version intentionally remains RC3.2.

## Source map

- `src/studio.template.html`: markup and ordered inline block placeholders.
- `src/vendor/marked.js`, `katex.js`: existing bundled libraries; upstream notices retained. Do not edit during application refactors.
- `src/app/core.js`: state and DOM bindings; render orchestration (`render`), settings, image storage, project import/export, outline and search. These subsystems still share globals.
- `src/app/render-engine.js`: token-level source mapping (`sourceBlocks`) and DOM-backed HTML composition (`renderWithSource`), including list, table and callout offsets and image/text pairing. Shares renderer configuration and document utilities; no new runtime dependency.
- `src/app/document-utils.js`: DOM-independent source preprocessing (`preserveExtraBlankLines`, `normalizeBearLines`, `prepareSource`) and source position mapping.
- `src/app/render-setup.js`: initial DOM helper, escaping, math and Marked renderer setup, sample content.
- `src/app/importers.js`: import review and HTML, DOCX and optional PDF conversion; layout diagnostics.
- `src/app/welcome.js`: header, samples, welcome and about dialog.
- `src/app/toolbar.js`, `visual-toolbar.js`, `visual-edit.js`, `visual-scope.js`, `font-ready.js`: interface enhancements, editing and font readiness.
- `src/styles/`: original inline CSS blocks, in original order; embedded font data remains inline.
- `docs/studio.html`: generated standalone distribution; no runtime build tool required.
- `docs/JellyForge-offline.zip`: offline distribution with current draft notices.

- `src/app/pagination-engine.js`: preview navigation, shared rendered HTML and pagination timer, running footers, contents generation, measured page composition (`paginate`), and scheduling. Nested helpers split lists, tables and callouts and flag oversized content. Existing global bindings and execution order retained.

## Document flow

Markdown editor → source normalization and mapping → Markdown and math rendering → measured DOM pagination → preview and print. Settings changes can trigger re-rendering or pagination. Local image records and recovery drafts use IndexedDB; settings and preferences may use localStorage. Optional PDF import loads a remote dependency after permission. No storage schema changes in this milestone.

## Development

Python 3.10+ and Node.js 22 recommended. From repository root:

```
python scripts/studio_build.py build
python scripts/studio_build.py check
python -m unittest discover -s tests -p "test_*.py" -v
```

Edit `src/` rather than the generated HTML. Build regenerates the HTML and refreshes the offline ZIP's HTML entry. Other archive notices are unchanged. Never run extract over an existing source tree. The tests check reconstruction, JavaScript syntax, archive parity and fixture presence; they are not browser regression tests. Foundation 03 adds browser smoke tests; Foundation 04A adds five preprocessing characterization tests. The four adjacent template markers for render-setup, document-utils, render-engine and core reconstruct the original single inline script exactly; they are build-time source boundaries, not independent ES modules. The legacy extract command is only for initial RC3.2 extraction and does not reconstruct these finer boundaries. Foundation 04B adds eight rendering and token-mapping characterization tests using the actual bundled libraries in Node. DOM composition is exercised indirectly by the existing browser smoke tests. Foundation 04C adds four browser characterization tests for long documents, repeated table headers, contents targets and overflow reporting. The five adjacent template markers reconstruct the same inline script. Next: storage extraction. Keep repository private until licensing and clearance complete.

## Foundation 04D — Recovery storage
`src/app/storage-engine.js` contains the existing draft database initialization, transaction wrapper, snapshot assembly, autosave, recovery list, restore/delete handlers and document-switch wrappers. `core-tail.js` preserves the original following interface setup and autosave timer in execution order. Image-library storage, project import/export, and settings remain in their existing files; this is a source boundary, not an independent module. Database names, schema, project version and runtime bytes are unchanged. Three new browser tests characterize portable layout settings, snapshot image selection and recovery deletion.

## Foundation 04E — Application coordination
`src/app/render-coordinator.js` contains the existing render scheduling, current rendered-source tracking and render orchestration. `src/app/search-controller.js` contains the existing find/replace cache, matching, preview invalidation, replacement undo and print-refresh wiring. The intervening core still owns settings, project/image handling, and interface initialization. These are ordered build-time boundaries, not independent ES modules or a centralized state rewrite. Two browser tests characterize latest-source preview/title synchronization and literal punctuation/case-sensitive search with undo. Existing runtime bytes remain identical.
