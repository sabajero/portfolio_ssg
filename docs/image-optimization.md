# Image Optimization & Fast Gallery Loading

Zero-dependency image workflow for `jeronimogutierrezbalanta.xyz`, built around local `cwebp` + Eleventy build-time dimensions so the site stays ultra-lightweight without adding npm image plugins.

---

## How It Works

### 1. Local Optimizer Script (`scripts/optimize-images.mjs`)
Run whenever you add new photos or change a project's `gallery_image:`:

```bash
npm run optimize-images
```

It runs two idempotent phases (already-optimized images are skipped automatically):

1. **Source `.webp` optimization (`src/assets/images/`):**
   - Converts any PNG or JPEG misnamed as `.webp` (including CMYK print JPEGs via macOS `sips` → sRGB fallback) into **real WebP** (`q=82`).
   - Downscales oversized files to a maximum longest edge of **`1800px`** (sharp on Retina desktop displays, ~60–95% smaller).
   - Leaves `.gif`, `.jpg`, `.png`, `.mov`, and `.svg` files untouched so no existing links break.
2. **Gallery View thumbnails (`src/assets/images/thumbs/<slug>.webp`):**
   - Resolves each published project's cover (`gallery_image` → `cover_image` → `images[0]` → first image in markdown).
   - Generates a lightweight **max `900px` wide WebP** (`q=80`) thumbnail per project.
   - Automatically refreshes a thumbnail if the source image or project `.md` file is newer, and deletes stale thumbnails for removed projects.

### Useful Flags
```bash
npm run optimize-images -- --dry-run      # Preview without modifying any files
npm run optimize-images -- --thumbs-only  # Only refresh Gallery View thumbnails (~1s)
npm run optimize-images -- --force        # Re-encode all .webp images and thumbnails
```

### Requirement
- `cwebp` (`brew install webp` on macOS). Only needed locally when you run the script — **not required on GitHub Actions**, because optimized images and thumbnails are committed to the repo.

---

## 2. How Gallery View Loads Fast (`src/projects-gallery.njk` + `eleventy.config.js`)

- **Automatic thumbnail with safe fallback:** `projectGalleryImage` serves `/assets/images/thumbs/<slug>.webp` when present, and automatically falls back to the full project cover if you add a new project before running `npm run optimize-images`.
- **Zero layout shift (`width`, `height`, `aspect-ratio`):** `imageDims` reads each image's exact pixel dimensions at Eleventy build time and sets `width`, `height`, and CSS `aspect-ratio: var(--ar)`. The flush layout and all `Title (Year)` labels render in their exact final positions on millisecond 1 while photos stream into soft `#e2e7e4` slots.
- **Priority loading:** The first 4 visible tiles load with `loading="eager" fetchpriority="high"`; tiles 5+ load with `loading="lazy"`.

---

## Measured Results (2026-12-18)

| Metric | Before | After | Change |
| :--- | :--- | :--- | :--- |
| **Gallery View total (22 images)** | `11.07 MB` | `1.27 MB` | **-88.5%** (~9× lighter) |
| **Top 4 visible Gallery works** | `4.18 MB` | `178 KB` | **-95.7%** (~23× faster) |
| **Source `.webp` files (154 converted)** | `59.55 MB` | `23.99 MB` | **-35.55 MB saved** |
| **About portrait (`jero2.webp`)** | `641 KB` | `144 KB` | **-78%** |
