JellyForge Finishing Touches — local candidate
Back up your working files first. Extract this patch into the repository root.
Run python scripts/studio_build.py build, then python scripts/studio_build.py check.
The build refreshes the existing offline ZIP if present, preserving its other entries.
Run python tools/polish_release_review.py to inspect the offline ZIP and untracked files.
No files are deleted by the review script. Do not stage all files blindly; tools, backups and local archives must remain private unless intentionally approved.
Test both themes, rename and recover a document, autosave off/on, each export, import, reference, editor expansion, full mission progress, and actual Tally submission. Disable the Tally redirect in its own settings before testing. Do not push until verified.
