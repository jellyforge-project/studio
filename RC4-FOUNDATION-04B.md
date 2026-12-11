# Foundation 04B — Rendering engine

Private development update. Apply after 04A on development. Copy the contents into the repository root and replace the matching files. Do not delete existing files.

## Changes

- Move `sourceBlocks` and `renderWithSource` from the beginning of `src/app/core.js` into `src/app/render-engine.js` verbatim.
- Insert its marker immediately before the remaining core block in the template. The generated HTML remains byte-for-byte identical; the app still displays RC3.2.
- Increase expected JavaScript source file count from 12 to 13. Add eight rendering characterization tests exercising actual bundled Marked and KaTeX, including token offsets for headings/lists/tables/callouts, inline and display math, invalid math, layout markers and existing unsafe-content handling.
- Update architecture documentation. These are build-time boundaries, not independent ES modules. Heading anchor generation and TOC linking remain in pagination; they are not changed or newly tested here.

No new dependencies, no edits to existing browser tests, CI workflows, generated HTML, offline archive or license files. Your recovery test correction and Ubuntu runner pin are preserved.

## Verification

```cmd
python scripts/studio_build.py check
python -m unittest discover -s tests -v
.venv\Scripts\python.exe tests/browser/run_browser.py
```

Expected: 17 build/unit tests and 7 browser tests (24 total). Preparation results: 17 passed and 6 browser tests passed in inline Chromium; recovery skipped due to unavailable storage origin. Full local and CI verification remains pending. The unsafe-content checks cover specific examples, not a security audit. Keep private until compliance and release reviews are complete.
