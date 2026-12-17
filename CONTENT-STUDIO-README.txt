JellyForge Content Studio (private local tool)
Extract into repository root. Open tools/content-studio.html directly in your browser. Choose content/missions.json. Edit, export, then replace the original content/missions.json with the downloaded file (keep a backup). Run python scripts/studio_build.py build and python scripts/studio_build.py check. Refresh JellyLab.
The editor protects IDs and order; it does not add or delete objectives. No network access or automatic file writes. The preview is illustrative. Keep tools outside docs/ so they are not part of the Pages site. Do not publish private working files.
Optional profile fix: run python tools/fix_notebook_profile.py from repository root, then refresh. The script appends a CSS rule and creates a backup. Do not commit the .bak file.
