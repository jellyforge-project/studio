# JellyForge Studio

**Tools for the independently curious.**

A free, local-first academic document composition workspace created by Lillian Bearden Swedlow, originally developed as Print Studio. Create, import, organize and format notes for print without an account or a generative AI service.

![JellyForge mark](docs/assets/brand/avatar.png)

## Private development status
RC3.2 is the approved visual baseline; RC4 is an engineering milestone on `development`. Not ready for public distribution. Core Markdown and math rendering, pagination, visual editing, local recovery and supported imports run in the browser. Experimental PDF text import may request a CDN dependency. Save portable project backups; browser storage is not encrypted by Studio.

## Run the application
Open `docs/studio.html` directly in a browser. Open `docs/index.html` for the companion site. No installation or developer tools are required to use Studio.

## Develop locally
Install Python 3.10+ and Node.js (22 recommended). From the repository root:

```sh
python scripts/studio_build.py build
python scripts/studio_build.py check
python -m unittest discover -s tests -p "test_*.py" -v
```

Edit `src/` rather than generated HTML. The build preserves ordered inline source blocks and creates the standalone distribution. See [architecture](ARCHITECTURE.md), [contributing](CONTRIBUTING.md), [dependencies](DEPENDENCIES.md) and [release checklist](RELEASE-CHECKLIST.md). Local and GitHub CI checks passed Foundation 01; these are build checks, not full browser tests.

## License and attribution
Original software and developer documentation: MIT, within the scope in [LICENSE-SCOPE.md](LICENSE-SCOPE.md). Third-party components retain their own terms. See [notices](THIRD-PARTY-NOTICES.txt) and [brand policy](BRAND-USAGE.md). Original jellyfish artwork by the founder; RC3.2 icon refinement and application coding involved AI assistance under human direction and testing. Public release remains gated by legal, security, accessibility and browser review.
