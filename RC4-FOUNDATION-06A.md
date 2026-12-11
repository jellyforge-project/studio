# RC4 Foundation 06A — release compliance review
Review date: 2026-12-10. Status: private review; public release remains blocked.

## Findings
- MIT is the selected license for original software and developer documentation. Preserve LICENSE, LICENSE-SCOPE.md and upstream notices. Do not imply the MIT grant covers brand art, third-party components or all sample content.
- CTAN confirms Latin Modern Math 1.959 uses GFL. Exact embedded binary provenance and any conversion remain unresolved. Obtain official upstream package and compare font tables; preserve applicable full notices and satisfy LPPL/GFL distribution terms before publishing. Do not assume a CSS alias is a font modification or that the legacy Debian packaging notice covers the actual binary.
- Existing sample texts in welcome.js are short academic, study, fictional research and Markdown examples; no obvious long quotations in those four texts. Founder must confirm provenance of samples, fixtures, screenshots and artwork, including whether any Canva element was traced or retained. Do not assign CC BY until confirmed.
- GitHub Pages logs visitor IP addresses for security. The draft privacy page now discloses this planned hosting behavior. Verify again when actually deployed.
- pypdf 5.9.0 has later security fixes; it is a development-only dependency, used for synthetic PDFs, not the browser PDF importer. Do not use this pinned version to parse untrusted PDFs. Review and upgrade separately with regression tests. See https://github.com/py-pdf/pypdf/security/advisories and https://github.com/py-pdf/pypdf/security/advisories/GHSA-v247-6f48-mgcj . Full version-range and transitive audit remains pending for every dependency.
- Name review: exact-match no-result screenshots are useful but do not establish clearance. Additional leads include UK company records 11692937 and 07730451, GitHub Jellyforge-Dev/Questorr and Google Play developer contact jellyforge@dynamicnextinteractive.com. Investigate dates, status, goods/services, geography and actual use; these are leads, not findings of infringement. See https://www.uspto.gov/trademarks/search/comprehensive-clearance-search-similar-trademarks .

## Founder decisions before public release
- Approve or revise BRAND-USAGE.md (currently proposed); confirm independent artwork provenance.
- Confirm rights to sample texts, fixtures, screenshots and brand kit; choose whether original examples should be CC BY 4.0 or another license.
- Approve name after similar-mark and common-law review; consider professional advice.
- Approve publication of repository history, including commit author identity and email. Check for secrets, private notes, and third-party materials in every branch and historical commit, not just current files.

## Install and verify
This documentation-only patch must be applied on development. It does not replace any workflows, tests, font files, application HTML or offline archive. Run the existing build, unit, browser and print checks. Do not publish yet. The release gate remains open until all blockers in RELEASE-CHECKLIST.md have been resolved or explicitly documented and accepted where appropriate; licensing obligations cannot be waived by project approval.
