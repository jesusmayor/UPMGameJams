# UPM Game Jams

Static website (GitHub Pages) that showcases video game projects from students of the
*Game Development & AI* course, organized by year.

Live site: `https://jesusmayor.github.io/UPMGameJams/`

## Structure

```
site/                     static site source (HTML/CSS/JS)
  index.html              gallery: year tabs, scrollable game cards, detail modal
  submit.html             form that generates a pre-filled GitHub issue
  assets/                 css + js
games/                    one folder per game, the source of truth
  <year>/<slug>/
    meta.json             title, author, description, youtube, download, images[]
    assets/               images referenced by meta.json
scripts/
  build_manifest.js       scans games/ and generates data.js for the site
  import_issue.js         local-only (gitignored): issue -> games/<year>/<slug>/
.github/workflows/
  pages.yml               builds the site and deploys it to GitHub Pages
```

## How submissions work

Students never touch the repository directly.

1. A student fills the form at `submit.html` and presses **Create GitHub Issue**.
2. They drag & drop their media (slides as images or screenshots) into the issue
   body and submit it. The issue is just the inbox.
3. You import it locally with `node scripts/import_issue.js <issue-number>`
   (untracked tool, kept out of the repo via `.gitignore`): it downloads the
   images from the issue and writes `games/<year>/<slug>/meta.json` + `assets/`.
4. Review the folder, tweak `meta.json` if needed, commit and push to publish.

To reject a submission, just close the issue.

## Editing games by hand

Every game is a folder with a `meta.json` you can edit directly:

```json
{
  "title": "Neon Runner",
  "author": "Ana Perez",
  "description": "A fast 2D platformer made with Godot.",
  "youtube": "https://www.youtube.com/watch?v=xxxx",
  "download": "https://itch.io/xxx",
  "git": "https://github.com/xxx/my-game",
  "images": ["assets/neon-runner-1.png"],
  "date": "2026-12-25",
  "issue": 12
}
```

Edit, add or remove game folders under `games/<year>/` and push to `main`; the site
rebuilds automatically. Images must live in the game's `assets/` folder and be
referenced relative to it.

## Adding a new year

Create the folder `games/<year>/` (e.g. `games/2027/`). The year tab appears
automatically once it contains at least one game.

## One-time setup

Enable GitHub Pages for this repository with **Source: GitHub Actions**
(Settings → Pages). After that, every push to `main` deploys automatically.

## Credits

The pixel-art world background (`site/assets/js/world.js` and the art in
`site/assets/art/`) is ported from
[gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills),
licensed under Apache-2.0.

## Local preview

```powershell
node scripts/build_manifest.js deploy
python -m http.server -d deploy 8000
```

Then open `http://localhost:8000`.