# RC4 Foundation 05C — Cross-browser verification

This patch changes the browser test runner and its CI workflow, not Studio's application or its offline archive. The existing 24 browser scenarios are executed independently on Chromium, Firefox and WebKit. The 17 build/unit tests remain in the separate Studio checks workflow.

## Install and verify (Windows)

Copy the patch contents into the repository root on `development`, replacing matching files. The browser workflow deliberately retains Ubuntu 24.04 and the existing Python and action versions. The Playwright dependency pin is unchanged.

```cmd
python scripts/studio_build.py check
python -m unittest discover -s tests -v
.venv\Scripts\python.exe -m playwright install firefox webkit
.venv\Scripts\python.exe tests/browser/run_browser.py --browser chromium
.venv\Scripts\python.exe tests/browser/run_browser.py --browser firefox
.venv\Scripts\python.exe tests/browser/run_browser.py --browser webkit
```

Each browser run should execute 24 tests. The default remains Chromium for backwards compatibility. Do not use `--inline` for normal local or CI verification; it explicitly skips the two origin-dependent storage tests. If a browser cannot launch or a test fails, retain its logs and investigate before declaring compatibility. The matrix uses fail-fast: false so other engines finish even if one fails. Downloads require internet and disk space; tests use the existing isolated contexts and external-request blocking.

## Verification before packaging

- Build check passed; 17 build/unit tests passed.
- Chromium inline: 22 passed, two origin-dependent tests skipped.
- Firefox and WebKit binaries unavailable in the packaging environment; their execution is not verified here.
- Matrix target: 17 + 3 × 24 = 89 executions, 41 distinct tests. This is a target, not a passed-test count.

WebKit automation is not a substitute for Safari on actual macOS/iOS/iPadOS hardware. File-origin storage, downloads, printing, accessibility and layout may differ across browsers. Retain the application as private pending remaining release reviews. CI matrix jobs may increase Actions minute usage.
