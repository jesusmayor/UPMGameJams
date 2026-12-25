# AGENTS.md

- After finishing any change, always commit and push to `main` (standing instruction from the repo owner).
- Site source lives in `site/`; game data in `games/<year>/<slug>/meta.json`; rebuild preview with `node scripts/build_manifest.js deploy`.
- Deploy to GitHub Pages runs via `.github/workflows/pages.yml` on push to `main`.