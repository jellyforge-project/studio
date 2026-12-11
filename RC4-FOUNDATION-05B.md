# RC4 Foundation 05B — Accessibility baseline

This patch adds screen-only visible keyboard focus, system forced-color focus styling, reduced-motion CSS, named editor and preview landmarks, a named formatting-control group and an explicit editor-width slider label. It retains the approved design and runtime JavaScript. The generated HTML and offline archive are rebuilt; the displayed version remains RC3.2 until integration.

## Verify

From the repository root on development:

```cmd
python scripts/studio_build.py check
python -m unittest discover -s tests -v
.venv\Scripts\python.exe tests/browser/run_browser.py
```

Expected: 17 build/unit tests and 24 browser tests. The authoring environment passed 17 and 22 respectively; two storage-origin tests were explicitly skipped in inline mode. Four new browser tests cover landmark/control names, sample dialog keyboard activation/Escape/focus return, editor focus indicator, and reduced-motion computed styles. No workflow files changed.

## Manual accessibility review still required

- Traverse the complete workspace using Tab, Shift+Tab, Enter, Space and Escape; verify no keyboard traps or clipped focus indicators.
- Test every dialog, not only the sample dialog, including focus return and meaningful names.
- Test NVDA with Firefox/Chromium and VoiceOver with Safari; verify announcements, equations and dynamic document structure.
- Measure contrast across all text, controls, states and themes; check Windows forced colors visually.
- Test zoom/reflow at 200% and 400%, small screens and text enlargement.
- Check explicit JavaScript-driven smooth scrolling under reduced motion (CSS alone may not override it).
- Review keyboard alternatives to pointer-based visual editing and document outline interactions.
- Review printed/PDF accessibility separately. This patch is not a WCAG conformance claim.
