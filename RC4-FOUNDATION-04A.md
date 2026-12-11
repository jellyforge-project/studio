# Foundation 04A — Document utilities

Private development update. Apply on development after Foundation 03 and the Ubuntu 24.04 runner fix.

## Changes

- Move the existing preprocessing functions into `src/app/document-utils.js` without editing their implementation.
- Move the preceding renderer setup into `src/app/render-setup.js` to preserve exact execution order and bytes.
- Reference all three adjacent source fragments in the existing inline script in `src/studio.template.html`.
- Update the source script count from 10 to 12 in the build tests; add five characterization tests covering tag/line ending normalization, intentional blank lines, list boundaries, original source offsets, fenced code and math.

These are build-time source boundaries, not ES modules. No new runtime dependencies, no changes to application HTML, offline archive, browser tests or CI workflows. The legacy extraction command is for initial RC3.2 extraction only.

## Verify on Windows

From the repository root:

```cmd
python scripts/studio_build.py check
python -m unittest discover -s tests -v
.venv\Scripts\python.exe tests/browser/run_browser.py
```

Expected: 9 build/unit tests and 7 browser tests. In the preparation environment, 9 build/unit tests and 6 inline browser tests passed; persistent recovery was skipped because inline browser testing has no usable storage origin. Run the full local and CI suites before treating the update as verified.

The app continues to display RC3.2 because its generated HTML is unchanged. Keep the repository private; licensing and release reviews remain open.
