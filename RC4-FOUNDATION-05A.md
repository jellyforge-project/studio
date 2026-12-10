# Foundation 05A — Security and privacy regression checks

This update changes tests and documentation only. It preserves the generated application, source, offline archive and both CI workflows (including the maintainer's Ubuntu 24.04 pin).

## Checks

- Markdown raw HTML, event handlers, remote images, SVG data URLs and script links remain inert; permitted HTTPS links retain noopener/noreferrer.
- HTML import discards script/frame content and remote image URLs without executing code or fetching assets.
- Canceling optional PDF conversion preserves current notes and makes no external request.
- Core STEM rendering and project export attempt no HTTP(S) requests.

Browser tests record intercepted HTTP(S) requests before aborting them. The assertions cover observed requests in isolated Chromium sessions, not a general network or security guarantee. No actual external sites are contacted.

## Threat model and remaining work

Untrusted input includes Markdown, HTML, DOCX, PDF, project JSON, image files and local recovery records. Existing controls include HTML escaping, image format allowlists, inert HTML conversion and KaTeX trust disabled. External links intentionally navigate on user interaction; optional PDF.js CDN loading requires confirmation. Browser storage is origin-scoped, not application-encrypted; clearing browser data can remove drafts. Save portable backups.

Remaining release gates: full dependency/advisory and font provenance review; malformed/oversized archive and project validation (including decompression limits); PDF.js isolation and network behavior after consent; additional URL and sanitizer edge cases; browser storage failure and concurrent editing; private vulnerability reporting channel; independent review. No security certification is claimed.

## Run

From repository root:

```
python scripts/studio_build.py check
python -m unittest discover -s tests -v
.venv\Scripts\python.exe tests/browser/run_browser.py
```

Expected: 17 build/unit tests and 20 browser tests in a normal browser environment. The restricted inline mode skips two storage-origin tests. Commit on development after review, then confirm both CI jobs pass.
