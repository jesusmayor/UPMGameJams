#!/usr/bin/env node
const fs = require("fs");
const path = require("path");

const MARKER = "<!-- upmgamejams-submission -->";
const MAX_IMAGES = 6;
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

function output(name, value) {
  const p = process.env.GITHUB_OUTPUT;
  if (p) fs.appendFileSync(p, `${name}=${value}\n`);
}

function fail(message) {
  output("status", "error");
  output("message", message);
  console.log(message);
  process.exit(0);
}

function detectExtension(blob) {
  if (blob.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return ".png";
  if (blob.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return ".jpg";
  if (blob.subarray(0, 4).toString() === "GIF8") return ".gif";
  if (blob.subarray(0, 4).toString() === "RIFF" && blob.subarray(8, 12).toString() === "WEBP") return ".webp";
  return ".png";
}

async function main() {
  const body = process.env.ISSUE_BODY || "";
  if (!body.includes(MARKER)) fail("This issue is not a game submission.");

  const match = body.match(/```json\s*(\{[\s\S]*?\})\s*```/);
  if (!match) fail("Submission form data is missing. Please use the form at the course website to submit.");

  let data;
  try {
    data = JSON.parse(match[1]);
  } catch {
    fail("The submission data could not be parsed. Please use the course website form again.");
  }

  const title = String(data.title || "").trim().slice(0, 120);
  const author = String(data.author || "").trim().slice(0, 200);
  const description = String(data.description || "").trim().slice(0, 2000);
  const youtube = String(data.youtube || "").trim().slice(0, 500);
  const download = String(data.download || "").trim().slice(0, 500);
  const git = String(data.git || "").trim().slice(0, 500);
  let year = String(data.year || "").trim();

  if (!title || !author) fail("Title and author are required.");
  if (!/^\d{4}$/.test(year)) year = String(new Date().getFullYear());

  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "game";
  const gameDir = path.join("games", year, slug);
  if (fs.existsSync(gameDir)) fail(`A game named "${title}" already exists for ${year} (games/${year}/${slug}).`);

  const urls = [...new Set(body.match(/https:\/\/github\.com\/user-attachments\/assets\/[\w-]+/g) || [])].slice(0, MAX_IMAGES);

  const images = [];
  if (urls.length) {
    const assets = path.join(gameDir, "assets");
    fs.mkdirSync(assets, { recursive: true });
    for (let i = 0; i < urls.length; i++) {
      const url = urls[i];
      try {
        const res = await fetch(url, { headers: { "User-Agent": "upm-game-jams-bot" }, signal: AbortSignal.timeout(30000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length > MAX_IMAGE_BYTES) continue;
        const name = `${slug}-${i + 1}${detectExtension(buf)}`;
        fs.writeFileSync(path.join(assets, name), buf);
        images.push(`assets/${name}`);
      } catch (e) {
        console.error(`WARNING: could not download ${url}: ${e.message}`);
      }
    }
  }

  const meta = {
    title,
    author,
    description,
    youtube,
    download,
    git,
    images,
    date: new Date().toISOString().slice(0, 10),
    issue: Number(process.env.ISSUE_NUMBER || 0),
  };
  fs.mkdirSync(gameDir, { recursive: true });
  fs.writeFileSync(path.join(gameDir, "meta.json"), JSON.stringify(meta, null, 2) + "\n");

  output("status", "ok");
  output("title", title.replace(/\n/g, " ").replace(/"/g, "'"));
  output("year", year);
  output("slug", slug);
  console.log(`Processed submission: ${title} -> games/${year}/${slug}`);
}

main();