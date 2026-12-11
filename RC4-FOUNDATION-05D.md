# Foundation 05D — PDF output verification

Adds six Chromium PDF regression tests, one of which covers five paper sizes. No application or existing workflow changes. PDF files are generated in memory using the actual print CSS and inspected with pypdf. Tests cover dimensions (within 2 PDF points), manual page breaks, absence of an editor toolbar label, long-document page count and unique text markers, split-table row markers and repeated headers, mathematical text extraction, and internal link annotations. The paper-size and manual-break tests explicitly disable the default table of contents.

## Local commands (Windows)

```cmd
.venv\Scripts\python.exe -m pip install -r requirements-print.txt
python scripts/studio_build.py check
python -m unittest discover -s tests -v
.venv\Scripts\python.exe tests/browser/run_print.py
```

Run the existing browser suites when appropriate. The separate Studio print checks workflow uses Ubuntu 24.04 and Chromium; the existing three-engine matrix remains intact. The new pypdf dependency is developer-only and must be included in the development dependency inventory at release review. No runtime dependency is added.

## Verification and limits

All six PDF tests and all 17 build/unit tests passed in the authoring environment using system Chromium with inline HTML. Normal file-origin execution and GitHub's pinned Playwright browser remain to be verified. PDF link assertions inspect annotation types and presence, not exact destination coordinates. Math checks verify selected extractable characters, not visual placement or accessible reading order. Table and long-document checks verify unique markers, not every glyph or pixel. Existing archive parity check confirms the bundled HTML matches the generated application; it does not verify every feature under a real offline file origin. Native print dialogs, actual printers, margins and scaling across devices, Safari/Firefox PDF generation, visual clipping, and tagged PDF accessibility require further manual review. Use synthetic notes, matching paper dimensions, 100% scaling, no browser margins or headers/footers, and check print preview before printing. Keep public release on hold pending remaining licensing/security/accessibility reviews.
