# RC4 Foundation 06C.1 — Recovery initialization

At commit 40f4cad, Firefox CI initially failed to find the recovery card after reload; a local Windows run and CI retry passed. Source inspection identified a plausible race: Recent Projects could open before the draft database's asynchronous open completed, leaving a stale unavailable message. This is a concrete defect, but it is not proven to be the sole cause of the historical failure.

The recovery list now waits for the storage open result while showing a loading message. Failed or blocked opens settle the wait and retain the manual backup guidance. Closing the dialog while waiting avoids updating a closed dialog. Existing database names, snapshot format, autosave cadence and assertions remain unchanged. A new browser test intercepts the database success callback on reload, opens recovery while initialization is pending, releases the callback and checks that the saved draft can actually be restored. No new dependencies.

Verification in preparation environment: exact build check passed; 17 unit/build tests passed; inline Chromium 22 passed, 3 origin-dependent tests skipped. Full file-origin Chromium attempted but environment blocked file navigation; full browser matrix, new storage regression and PDF suite require local/CI verification. Do not treat this patch as a fix verified across all engines until then.

Publication remains blocked pending complete font redistribution review, runtime dependency security review, trademark investigation, historical binary privacy review and manual offline/physical-device verification. Keep repository private. Existing website, print tests, pinned requirements and CI files are not modified by this patch.
