# PDF.js upgrade (private RC4)

Founder approved upgrading PDF.js while preserving Latin Modern Math. The optional remote PDF.js module and worker are pinned to 6.5.438. The importer still asks before network access; no PDF file is intentionally uploaded. Parsing remains local and text-only. Explicitly disable WASM and XFA, check module version, and destroy the loading task even when parsing fails. The prior isEvalSupported flag is retained defensively but is not documented by this version and must not be relied on. No change to the bundled math font.

The supplied package is used in developer-only browser tests via intercepted CDN requests. These tests exercise a two-page synthetic PDF and an invalid PDF; no real student documents or live CDN are needed during the browser test. A download-failure test and existing consent-cancellation test cover failure paths. This does not guarantee fidelity of equations, scans, complex fonts, or tables.

Remaining publication gates: complete font redistribution review, remaining runtime advisory and trademark reviews, historical binary privacy review. Physical print and iPad checks deferred by founder.

Verification in the authoring environment: 17 build/unit tests passed; 22 existing Chromium tests passed, 3 origin-dependent tests skipped; 3 new PDF importer tests passed in inline Chromium with actual package modules. Firefox, WebKit, ordinary file-origin tests, print tests and CI are pending. CI downloads the pinned archive and checks its SHA-256 against the supplied archive before running the new tests across all engines. Live CDN behavior is not tested by the intercepted tests. No package fonts or binaries are added to the repository.
