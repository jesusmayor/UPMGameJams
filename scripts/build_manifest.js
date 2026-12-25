#!/usr/bin/env node
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const GAMES = path.join(ROOT, "games");
const SITE = path.join(ROOT, "site");
const DEPLOY = process.argv[2] ? path.resolve(process.argv[2]) : path.join(ROOT, "deploy");

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

const years = fs.existsSync(GAMES)
  ? fs
      .readdirSync(GAMES, { withFileTypes: true })
      .filter((d) => d.isDirectory() && /^\d{4}$/.test(d.name))
      .map((d) => d.name)
      .sort()
      .reverse()
  : [];

const games = [];
for (const year of years) {
  const yearDir = path.join(GAMES, year);
  const entries = fs
    .readdirSync(yearDir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const metaPath = path.join(yearDir, entry.name, "meta.json");
    if (!fs.existsSync(metaPath)) continue;
    let meta;
    try {
      meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
    } catch (e) {
      console.error(`WARNING: skipping ${metaPath}: ${e.message}`);
      continue;
    }
    meta.title = meta.title || entry.name;
    meta.year = year;
    meta.slug = entry.name;
    meta.dir = `games/${year}/${entry.name}`;
    games.push(meta);
  }
}

fs.rmSync(DEPLOY, { recursive: true, force: true });
fs.mkdirSync(DEPLOY, { recursive: true });
copyDir(SITE, DEPLOY);
if (fs.existsSync(GAMES)) copyDir(GAMES, path.join(DEPLOY, "games"));

const data = { years, games };
fs.writeFileSync(path.join(DEPLOY, "data.js"), `window.GAME_DATA = ${JSON.stringify(data, null, 2)};\n`);
console.log(`Built ${games.length} game(s) across ${years.length} year(s) into ${DEPLOY}`);