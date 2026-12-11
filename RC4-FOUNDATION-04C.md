# Foundation 04C — Pagination source extraction

Apply on development after 04B. Copy these seven files into repository root, replacing matching files. The patch does not include either CI workflow or generated HTML/ZIP. The browser test file includes the previously applied `Recovery_sentinel` correction. If you have made other local browser-test edits, compare before replacing.

This is a lossless build-time extraction, not an independent ES module or new pagination algorithm. The existing preview navigation and shared pagination state accompany the extracted code to preserve byte order. Oversize blocks are retained and flagged, not guaranteed to fit a physical sheet.

Run from repository root:

```cmd
python scripts/studio_build.py check
python -m unittest discover -s tests -v
.venv\Scripts\python.exe tests/browser/run_browser.py
```

Expected: 17 build/unit tests and 11 browser tests. Local package verification: 17 build/unit passed, 10 Chromium inline browser tests passed, one recovery test skipped explicitly due to unavailable persistent storage origin. Actual printing/PDF geometry, broad heading cohesion, math placement at page boundaries, varying paper sizes and cross-browser testing remain open. The contents test checks target IDs and page numbers, not actual PDF link annotations. No application change, runtime dependency or CI runner change. Keep repository private.
