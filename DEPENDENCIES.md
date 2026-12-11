# Dependency inventory
Reviewed 2026-12-10 against reconstructed Foundation 05D packages. Versions are pinned in the existing code, not upgraded here.

| Component | Version | License family | Delivery | Purpose |
|---|---|---|---|---|
| Marked | 17.0.5 | MIT | Embedded | Markdown parsing |
| KaTeX | 0.18.2 | MIT | Embedded | Math rendering |
| Latin Modern Math | 1.959 | GFL / LPPL | Embedded | Math font |
| PDF.js | 6.5.438 | Apache-2.0 | Optional CDN | Experimental PDF text extraction |
| Playwright | 1.57.0 | Apache-2.0 (upstream) | Development only | Browser automation |
| pypdf | 7.3.1 | BSD-3-Clause (upstream) | Development only | Inspect synthetic print-test PDFs |
| Python | 3.10+ recommended | Upstream terms | Development only | Build and tests |
| Node.js | 22 recommended | Upstream terms | Development only | JS syntax verification |
| GitHub Actions | checkout v5, setup-python v6, setup-node v5 | Upstream terms | CI only | Automated checks |

See THIRD-PARTY-NOTICES.txt for upstream links and unresolved obligations. Runtime dependencies are not automatically updated; review security and compatibility before changing versions. Build tooling does not require users to install Python or Node. No npm install is necessary for Foundation 01. The source hashes below identify local copies, not proof of upstream equivalence.

- `src/vendor/katex.js` SHA-256 `a71ad9be80401d63e6019dd9471252ea76fe90a8961517180a10e9ada50f7e1b`
- `src/vendor/marked.js` SHA-256 `0db7abc826b5ac76f6ed11951ae34074ba50438ce6ea8d52889203779e5cbbad`

## Release review
See RC4-FOUNDATION-06A.md for open provenance, version-range security and redistribution checks. Playwright browser binaries and transitive dependencies are development downloads, not shipped to Studio users. Do not parse untrusted PDFs with the pinned pypdf test dependency.

## 06A.2 font evidence
Embedded Latin Modern Math OTF matches the installed Debian package byte-for-byte; see licenses/lm-math/PROVENANCE.md. Partial-work distribution and final upstream notice verification remain release gates. pypdf 7.3.1 was subsequently installed and verified locally and in all three CI workflows at commit fd3813f (founder report and workflow screenshot). See https://pypi.org/project/pypdf/7.3.1/ and https://github.com/py-pdf/pypdf/security/advisories .

## 06C.2 KaTeX update
Browser build from supplied npm archive; exact package MIT license embedded in JS. Archive SHA-256: `a71df261a7080b53a4be44ea1b40e8e73e84cdd5d3311239310568e76437c018`. Registry integrity not independently verified. No fonts or CSS added.

## PDF.js upgrade
Optional CDN module and matching worker pinned to 6.5.438. Supplied npm archive SHA-256: `7461aefcd27c4ef0dd76f9ca5760f09466eb6b3f934432670c12132e7b3d6faa`. Archive metadata and module version agree; registry integrity not independently verified. Text-only import, consent required, WebAssembly and XFA disabled. No PDF.js package files bundled in the application.

## 06D font provenance
The supplied CTAN archive matches the embedded OTF byte-for-byte. Partial-distribution notices are now included in the standalone HTML, website and offline archive. See `licenses/lm-math/PROVENANCE.md` for the manifest discrepancy and remaining complete-work availability review.

Foundation 06D.1: The original GUST archive is provided unchanged alongside the application, in the offline package and on the website under third-party/latinmodern-math-1959.zip. Original upstream archive: https://www.gust.org.pl/projects/e-foundry/lm-math/download/latinmodern-math-1959.zip. Both supplied upstream archives omit the manifest-listed presentation PDF and differ from the manifest in Word test filenames. This upstream discrepancy remains documented; no assertion is made that all manifest-listed components are available. The application remains independently maintained.
Original GUST ZIP SHA-256: aaaa060b4ffc091461e875efb9498b9abfa7c7a48f38eb33882868839903a4f8

## December 11, 2026 — Pre-publication vulnerability screening

Direct queries to the Open Source Vulnerabilities (OSV) database returned no known vulnerabilities for the following declared package versions:

| Package | Version | OSV findings |
|---|---|---|
| marked | 17.0.5 | None |
| katex | 0.18.2 | None |
| pdfjs-dist | 6.5.438 | None |
| playwright | 1.57.0 | None |
| pypdf | 7.3.1 | None |

All five queries completed successfully.

GitHub Dependabot reported zero open alerts, but the dependency graph contained no detected dependencies at the time of review. Direct OSV screening was therefore performed independently.

These results represent point-in-time screening of declared package versions, not comprehensive security certification. Upstream artifact integrity, transitive dependencies and future vulnerabilities remain subject to review. The previously documented Latin Modern Math licensing and upstream manifest uncertainty remains applicable.

## December 11, 2026 — Upstream artifact verification

Official npm registry archives for Marked 17.0.5, KaTeX 0.18.2 and PDF.js 6.5.438 were downloaded and successfully verified against their published registry integrity fingerprints.

- Marked: the embedded JavaScript contains the exact upstream `package/lib/marked.umd.js` build.
- KaTeX: the embedded JavaScript contains the exact upstream `package/dist/katex.min.js` build.
- PDF.js: both pinned jsDelivr module and worker files matched their corresponding official npm package files byte-for-byte.
- Previously recorded local JavaScript and package archive SHA-256 fingerprints were confirmed.

These findings supersede the earlier statements regarding unverified npm registry integrity. CDN verification is point-in-time and does not enforce integrity on future downloads.

The Latin Modern Math upstream manifest discrepancy remains documented. The founder has accepted the residual uncertainty, but no formal licensing clearance or maintainer confirmation is claimed.

Native-device testing, comprehensive accessibility assessment and transitive dependency review remain areas for future improvement.
