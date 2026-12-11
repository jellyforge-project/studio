# Foundation 03 — Functional browser testing

This additive update leaves RC3.2 runtime code, generated HTML, the offline archive, and the existing `check.yml` workflow unchanged. It adds a separate Chromium workflow, a pinned Python Playwright development dependency and seven browser smoke tests. The original four build tests remain independent of Playwright.

## Install locally (Windows Command Prompt, repository root)

```cmd
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements-browser.txt
.venv\Scripts\python.exe -m playwright install chromium
.venv\Scripts\python.exe tests/browser/run_browser.py
```

Playwright and its Chromium download need internet and disk space; install only on an authorized computer. The virtual environment is already excluded by the existing `.gitignore`. If your Python version does not support the pinned dependency, use a supported Python 3.12 environment (CI uses 3.12). Do not change the user's application or global Python environment just for these tests. Alternatively, run the existing build checks locally and use the private GitHub workflow for browser testing.

## Test scope

Each test opens the actual standalone `docs/studio.html` in a fresh isolated browser context. HTTP and HTTPS requests are blocked, dialogs are accepted by the test harness, and downloaded files and storage are temporary. Tests use synthetic documents or existing test fixtures, not personal documents.

- Welcome screen and sample selection.
- STEM fixture: KaTeX math, table, two callouts, no KaTeX error elements.
- Manual page break: two distinct content sheets, sentinel text placement.
- Markdown import review, open, Markdown export and project JSON export.
- Visual edit: change a paragraph, retain neighboring text, undo.
- Find and replace all, then undo.
- IndexedDB recovery: wait for local save, reload, restore draft, verify source and preview.

Uncaught page errors fail a test. Tests are smoke checks, not proof of exhaustive reliability. No application network access is required for these scenarios. The optional PDF CDN import is intentionally not exercised.

## Verification at package creation

The four original build tests passed. Six functional tests passed using installed Chromium and Playwright 1.57.0, with `--inline --executable /usr/bin/chromium` because the packaging environment blocks file and localhost navigation. The seventh (storage recovery) was explicitly skipped because inline HTML has no usable storage origin. The full file-origin run remains unverified, and may expose defects or environment-specific limitations. Do not use `--inline` to claim storage coverage. The default CI run has no inline fallback and does not skip that test.

## CI and privacy

The new `Studio browser checks` workflow runs independently alongside the existing `Studio checks` workflow on pushes and pull requests. The workflow installs browser dependencies on GitHub-hosted Ubuntu and runs the full file-origin suite. It requests read-only repository permissions. No production files or personal documents are uploaded as test artifacts. GitHub Actions usage may count toward the private repository's included minutes.

## Still pending

Actual print/PDF layout, automatic long-document overflow, linked TOC traversal, project reimport, image library, Word/HTML/PDF conversion, cross-browser/mobile testing, accessibility, security and comprehensive licensing clearance. Do not publish or merge solely because these smoke tests pass. Keep the repository private.
