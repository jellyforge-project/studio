# Foundation 04D — Recovery storage extraction

Apply on development after 04C. Copy the eight files in this update into the repository root, replacing matching files. The browser test retains the Recovery_sentinel correction. Neither workflow is included; retain your Ubuntu pin and action upgrades.

Run:

```cmd
python scripts/studio_build.py check
python -m unittest discover -s tests -v
.venv\Scripts\python.exe tests/browser/run_browser.py
```

Expected: 17 build/unit and 14 browser tests. Local verification: exact HTML reconstruction, all 17 build/unit checks and 12 inline browser checks passed. Two origin-dependent cases (restore and deletion) explicitly skipped in inline mode; normal file navigation was blocked by environment policy, so verify them locally and in CI. Snapshot image selection test uses synthetic in-memory records, not real image persistence. Portable project test verifies text and font-size settings. Deletion uses only an isolated test context. No storage migration or runtime change. Image persistence, quotas, concurrency and browser restart durability remain open. Keep portable backups and repository private.
