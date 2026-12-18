#!/usr/bin/env node
/**
 * Zero-dependency local image optimizer for portfolio_ssg.
 * Uses `cwebp` (Homebrew: `brew install webp`) to:
 *   1. Convert any PNG/JPEG misnamed as `.webp` (or oversized >1800px `.webp`)
 *      in `src/assets/images/` into real, compressed WebP (max 1800px edge, q=82).
 *   2. Generate lightweight Gallery View thumbnails (max 900px wide, q=80)
 *      in `src/assets/images/thumbs/<project-slug>.webp`.
 *
 * Usage:
 *   npm run optimize-images
 *   npm run optimize-images -- --dry-run
 *   npm run optimize-images -- --thumbs-only
 *   npm run optimize-images -- --force
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import yaml from "js-yaml";

const IMAGES_DIR = "src/assets/images";
const THUMBS_DIR = path.join(IMAGES_DIR, "thumbs");
const PROJECTS_DIR = "src/_projects";

const MAX_FULL_EDGE = 1800; // Max width or height for full-size project images
const FULL_QUALITY = 82;
const THUMB_MAX_WIDTH = 900; // Max width for Gallery View thumbnails (crisp on 2x Retina)
const THUMB_QUALITY = 80;

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has("--dry-run");
const FORCE = args.has("--force");
const THUMBS_ONLY = args.has("--thumbs-only");

function findCwebp() {
  const candidates = ["cwebp", "/opt/homebrew/bin/cwebp", "/usr/local/bin/cwebp"];
  for (const bin of candidates) {
    try {
      execFileSync(bin, ["-version"], { stdio: "ignore" });
      return bin;
    } catch {
      // Try next
    }
  }
  console.error("Error: `cwebp` not found. Install it with: brew install webp");
  process.exit(1);
}

function getImageInfo(filePath) {
  const buf = fs.readFileSync(filePath);
  // Real WebP
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
    const chunk = buf.toString("ascii", 12, 16);
    let w = 0;
    let h = 0;
    if (chunk === "VP8X") {
      w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
      h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    } else if (chunk === "VP8 ") {
      w = buf.readUInt16LE(26) & 0x3fff;
      h = buf.readUInt16LE(28) & 0x3fff;
    } else if (chunk === "VP8L") {
      const b = buf.readUInt32LE(21);
      w = (b & 0x3fff) + 1;
      h = ((b >> 14) & 0x3fff) + 1;
    }
    return { format: "webp", w, h, bytes: buf.length };
  }
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { format: "png", w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), bytes: buf.length };
  }
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length - 9) {
      if (buf[i] !== 0xff) {
        i++;
        continue;
      }
      const marker = buf[i + 1];
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        i += 2;
        continue;
      }
      const len = buf.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return {
          format: "jpeg",
          w: buf.readUInt16BE(i + 7),
          h: buf.readUInt16BE(i + 5),
          bytes: buf.length,
        };
      }
      i += 2 + len;
    }
  }
  return { format: "unknown", w: 0, h: 0, bytes: buf.length };
}

function walkWebp(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (full === THUMBS_DIR) continue;
    if (entry.isDirectory()) walkWebp(full, out);
    else if (entry.name.toLowerCase().endsWith(".webp")) out.push(full);
  }
  return out;
}

function slugify(str) {
  return String(str)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function resolveProjectCover(data, body) {
  if (data.gallery_image) return String(data.gallery_image).trim();
  if (data.cover_image) return String(data.cover_image).trim();
  if (Array.isArray(data.images)) {
    const first = data.images.find((img) => typeof img === "string" && img.trim());
    if (first) return first.trim();
  }
  const matches = [
    ...[...body.matchAll(/!\[[^\]]*\]\((\/assets\/[^)]+)\)/g)].map((m) => m[1].trim()),
    ...[...body.matchAll(/<img[^>]+src=["'](\/assets\/[^"']+)["']/gi)].map((m) => m[1].trim()),
  ];
  const staticImg = matches.find((src) => /\.(webp|jpe?g|png|avif)$/i.test(src));
  return staticImg || matches[0] || null;
}

function fmtMB(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function fmtKB(bytes) {
  return `${Math.round(bytes / 1024)} KB`;
}

function encodeWebp(cwebpBin, srcPath, destPath, { quality, resizeW = 0, resizeH = 0 }) {
  const run = (inputPath) => {
    const cmdArgs = ["-q", String(quality), "-m", "6", "-mt", "-quiet"];
    if (resizeW > 0 || resizeH > 0) {
      cmdArgs.push("-resize", String(resizeW), String(resizeH));
    }
    cmdArgs.push(inputPath, "-o", destPath);
    execFileSync(cwebpBin, cmdArgs, { stdio: "pipe" });
  };

  try {
    run(srcPath);
  } catch (err) {
    // Fallback for CMYK JPEGs that libjpeg inside cwebp cannot decode directly:
    // convert to sRGB PNG via macOS `sips`, then encode to WebP.
    const tmpPng = `${destPath}.srgb.png`;
    try {
      execFileSync("sips", ["-s", "format", "png", "-m", "/System/Library/ColorSync/Profiles/sRGB Profile.icc", srcPath, "--out", tmpPng], {
        stdio: "pipe",
      });
      run(tmpPng);
    } finally {
      if (fs.existsSync(tmpPng)) fs.unlinkSync(tmpPng);
    }
  }
}

const cwebpBin = findCwebp();
console.log(`Using ${cwebpBin}${DRY_RUN ? " (DRY RUN)" : ""}${FORCE ? " (FORCE)" : ""}\n`);

// ── Phase 1: Optimize source .webp images in-place ──
if (!THUMBS_ONLY) {
  const files = walkWebp(IMAGES_DIR).sort();
  let converted = 0;
  let skipped = 0;
  let bytesBefore = 0;
  let bytesAfter = 0;

  for (const filePath of files) {
    const info = getImageInfo(filePath);
    const maxEdge = Math.max(info.w, info.h);
    const needsFormat = info.format !== "webp";
    const needsResize = maxEdge > MAX_FULL_EDGE;

    if (!FORCE && !needsFormat && !needsResize) {
      skipped++;
      continue;
    }

    let resizeW = 0;
    let resizeH = 0;
    if (needsResize) {
      if (info.w >= info.h) resizeW = MAX_FULL_EDGE;
      else resizeH = MAX_FULL_EDGE;
    }

    bytesBefore += info.bytes;

    if (DRY_RUN) {
      console.log(
        `[dry-run] ${filePath} (${info.format} ${info.w}x${info.h}, ${fmtKB(info.bytes)}) -> real webp${
          needsResize ? ` max ${MAX_FULL_EDGE}px` : ""
        }`
      );
      converted++;
      continue;
    }

    const tmpPath = `${filePath}.tmp.webp`;
    try {
      encodeWebp(cwebpBin, filePath, tmpPath, { quality: FULL_QUALITY, resizeW, resizeH });
      const newSize = fs.statSync(tmpPath).size;
      if (newSize > 0) {
        fs.renameSync(tmpPath, filePath);
        bytesAfter += newSize;
        converted++;
        const pct = Math.round((1 - newSize / info.bytes) * 100);
        console.log(
          `OK  ${filePath.replace(/^src\/assets\/images\//, "")}: ${fmtKB(info.bytes)} -> ${fmtKB(newSize)} (${
            pct >= 0 ? `-${pct}%` : `+${-pct}%`
          })`
        );
      } else {
        fs.unlinkSync(tmpPath);
      }
    } catch (err) {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      console.error(`FAIL ${filePath}: ${err.message}`);
    }
  }

  console.log(
    `\nPhase 1 (source .webp): ${converted} optimized, ${skipped} already optimal` +
      (!DRY_RUN && converted > 0
        ? ` | ${fmtMB(bytesBefore)} -> ${fmtMB(bytesAfter)} (saved ${fmtMB(bytesBefore - bytesAfter)})`
        : "") +
      "\n"
  );
}

// ── Phase 2: Generate Gallery View thumbnails (src/assets/images/thumbs/<slug>.webp) ──
if (!DRY_RUN) fs.mkdirSync(THUMBS_DIR, { recursive: true });

const projectFiles = fs
  .readdirSync(PROJECTS_DIR)
  .filter((f) => f.endsWith(".md"))
  .sort();

const activeThumbFiles = new Set();
let thumbsGenerated = 0;
let thumbsSkipped = 0;
let totalThumbBytes = 0;

for (const file of projectFiles) {
  const mdPath = path.join(PROJECTS_DIR, file);
  const raw = fs.readFileSync(mdPath, "utf8");
  const match = raw.match(/^---\n([\s\S]*?)\n---([\s\S]*)$/);
  if (!match) continue;

  const data = yaml.load(match[1]) || {};
  if (data.status === "draft") continue;

  const cover = resolveProjectCover(data, match[2]);
  if (!cover) continue;

  const srcPath = path.join("src", decodeURI(cover));
  if (!fs.existsSync(srcPath)) {
    console.warn(`WARN missing cover for ${file}: ${srcPath}`);
    continue;
  }

  const slug = slugify(data.slug || data.title || path.basename(file, ".md"));
  const thumbFile = `${slug}.webp`;
  const thumbPath = path.join(THUMBS_DIR, thumbFile);
  activeThumbFiles.add(thumbFile);

  const srcMtime = Math.max(fs.statSync(srcPath).mtimeMs, fs.statSync(mdPath).mtimeMs);
  if (!FORCE && fs.existsSync(thumbPath) && fs.statSync(thumbPath).mtimeMs >= srcMtime) {
    totalThumbBytes += fs.statSync(thumbPath).size;
    thumbsSkipped++;
    continue;
  }

  const info = getImageInfo(srcPath);
  const resizeW = info.w > THUMB_MAX_WIDTH ? THUMB_MAX_WIDTH : 0;

  if (DRY_RUN) {
    console.log(`[dry-run thumb] ${thumbFile} <- ${cover} (${info.w}x${info.h})`);
    thumbsGenerated++;
    continue;
  }

  const tmpPath = `${thumbPath}.tmp.webp`;
  try {
    encodeWebp(cwebpBin, srcPath, tmpPath, { quality: THUMB_QUALITY, resizeW, resizeH: 0 });
    fs.renameSync(tmpPath, thumbPath);
    const size = fs.statSync(thumbPath).size;
    totalThumbBytes += size;
    thumbsGenerated++;
    console.log(`THUMB ${thumbFile} (${fmtKB(size)}) <- ${cover.replace(/^\/assets\/images\/projects\//, "")}`);
  } catch (err) {
    if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    console.error(`FAIL thumb ${thumbFile}: ${err.message}`);
  }
}

// Clean up any stale thumbs whose project was removed
if (!DRY_RUN && fs.existsSync(THUMBS_DIR)) {
  for (const existing of fs.readdirSync(THUMBS_DIR)) {
    if (existing.endsWith(".webp") && !activeThumbFiles.has(existing)) {
      fs.unlinkSync(path.join(THUMBS_DIR, existing));
      console.log(`REMOVED stale thumb: ${existing}`);
    }
  }
}

console.log(
  `\nPhase 2 (gallery thumbs): ${thumbsGenerated} generated, ${thumbsSkipped} up-to-date` +
    (!DRY_RUN ? ` | Total Gallery View payload: ${fmtMB(totalThumbBytes)} (${activeThumbFiles.size} thumbs)` : "")
);
