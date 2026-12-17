JellyForge Field Notes update — local testing only

Based on the supplied JellyForge-working-files.zip working tree.
Back up your current files before extracting. Extract into the repository root, merging folders. Only the eight listed code/test files are replaced. No commit or push.
Run python scripts/studio_build.py build, then python scripts/studio_build.py check. The existing offline ZIP was not supplied; the build script can refresh its embedded Studio HTML locally.
Start python -m http.server 8765 and open http://localhost:8765/docs/studio-lab.html in an incognito window. Complete the Lab guide, open the notebook and test Field Notes.
The notebook tour version is bumped independently to replay the revised tour once. Existing notebook storage keys, missions, hints, rewards and saved data format are unchanged. Explicit detection OFF is preserved. Live detection remains connected to the existing Lab parent implementation.
The notebook feedback button and mission feedback links open the existing Tally form in an on-demand dialog. No document contents are attached. External form availability depends on the network; separate-tab fallback is available.
Verification: JavaScript syntax and source/build consistency passed. Isolated Chromium test at 380px passed all six spotlight targets, tabs, collection and feedback modal. Full localhost navigation blocked by test environment, so parent-frame integration, actual detection, live feedback submission and offline ZIP remain unverified. The supplied parent detector implements seven automatic flags while the existing reward catalog reserves fifteen; this pre-existing discrepancy was not expanded in this layout update.
