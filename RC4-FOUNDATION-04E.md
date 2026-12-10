# Foundation 04E — Application coordination

Apply this patch to the development branch after 04D (verified user commit 3284dc7). Copy extracted contents into the repository root, replacing matching files. Do not replace your existing workflows. No new dependencies.

From the repository root on Windows:

```cmd
python scripts/studio_build.py check
python -m unittest discover -s tests -v
.venv\Scripts\python.exe tests/browser/run_browser.py
```

Expected: exact reconstruction, 17 build/unit tests and 16 browser tests. In the preparation environment, 17 build/unit tests and 14 inline Chromium tests passed; two persistent-origin tests were skipped. Full origin-dependent verification remains necessary on Windows and CI. Commit only after reviewing results. Suggested summary: Extract application coordination and search controller.

The generated HTML and offline archive are unchanged. The architecture milestone establishes source boundaries; shared globals and DOM coupling remain. Security, accessibility, actual print output, cross-browser tests and final licensing/clearance remain release blockers or review items.
