# RC4 — foundation milestone 1

Private development update, based on RC3.2 (commit 8e36119). This is an additive patch, not a replacement repository. The user-facing application remains RC3.2.

1. Confirm GitHub Desktop is on `development`, with no pending changes.
2. Extract the patch outside the repository. Copy its contents (including `.github`, `.gitignore`, `.gitattributes`) into the folder opened by Repository > Show in Explorer. Do not move or replace `.git`.
3. Open a terminal in that repository folder. Python 3.10+ and Node.js 22 recommended. Run `python scripts/studio_build.py build` first: Windows may have converted line endings on initial checkout, so this restores the exact generated HTML and offline archive if needed.
4. Run `python scripts/studio_build.py check` and `python -m unittest discover -s tests -p "test_*.py" -v`.
5. Review changes, commit to development, push. In GitHub Actions check Studio checks. Do not merge or publish publicly yet.

If Python or Node is not installed, the CI workflow can perform checks after push (subject to Actions availability and repository permissions). The application itself still runs without either installed.

Local verification: exact roundtrip; ten JS syntax checks; archive integrity and matching HTML; fixture presence. All four tests passed on Python 3.13 / Node 22.16.0. SHA-256 of unchanged approved HTML: b47c8d56c8c0fb065b4d94e5344bf4aa9664d2d8c84efe000b801a5d9e3aed9e.

Remaining: functional browser regression tests, deeper subsystem separation, complete third-party license audit, security/accessibility and trademark review. Do not treat this milestone as a public release.
