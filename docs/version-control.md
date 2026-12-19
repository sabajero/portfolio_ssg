# Portfolio Version Control & Milestones

Internal changelog of key points in time for `jeronimogutierrezbalanta.xyz`.
This folder lives outside `src/`, so Eleventy never publishes it to the live site.

---

## Major Milestones

| Version | Date | Commit | Description |
| :--- | :--- | :--- | :--- |
| **v2.3 (Live)** | 2026-12-19 | *(latest)* | **Project editorial layout kit, centered pages, tighter scroll clearance & Oscillations~ showcase.** Centered `.project-body` / `.project-gallery`, added pure-CSS Project Media Layout Kit (`img-xs/sm/md/wide/full`, `row-2/3/4`, `gap-*`, `wide`, `full`, `crop`, `valign-*`, documented in `docs/project-layouts.md`), unified tight `--dock-clearance` across all scrollable pages, and curated/compressed 13 Oscillations~ Festival assets (`21 MB -> 4.1 MB` total, replacing `.mov` with cross-browser H.264 `.mp4`). |
| **v2.2** | 2026-12-18 | `168278a` | **Fast image loading & zero-dep WebP optimizer.** Converted 154 `.webp` images to true WebP (`-35.5 MB`), added `scripts/optimize-images.mjs` + `src/assets/images/thumbs/` (Gallery View `11.07 MB -> 1.27 MB`), build-time `width`/`height`/`aspect-ratio` (zero layout shift), and eager/high-priority loading on the first 4 gallery tiles. Documented in `docs/image-optimization.md`. |
| **v2.1** | 2026-12-17 | `69999d6` | **Gallery & INTERTEXT refinement.** Flush exact-ratio chronological Gallery View (`/projects/`) + categorized archival List View (`/projects/list/`), inline red `/ gallery - list` switcher, fixed top-right About portrait (full-bleed mobile), `Selected works >>>` red cue, edge-clamped landing pills, responsive translation-aware language links, rendered project `links:`, mobile Contact toggle fix, removed `↵` arrows globally, and full dead-code/frontmatter cleanup. |
| **v2.0.1 (Live)** | 2026-12-17 | `31fc4cc` | Centered About portrait, left-aligned All Projects list, white LED halo on scooters, and copy updates. |
| **v2.0** | 2026-12-16 | `315340b` | Multi-page SSG (`/` + 5 languages, `/works/<slug>/`, `/projects/`, `/about/`, `/blog/`), unified bottom Element with feathered top/bottom blur gradients, `#E7F336` pill highlights, upward Contact menu, italic name scramble (auto-active on mobile landing), `#E7F336` favicon, taller mobile bottom gradient, and Three.js `ScooterTotem` landing stage (`src/assets/scooter/`). |
| **v2.0-rc2** | 2026-12-16 | `e97f065` | Added isolated Three.js `ScooterTotem` stage (unshaded `#E7F336` + BSOD blue batteries, white LEDs, soft shadows, 60fps click-to-scatter), italic name scramble animation, red `All Projects` wave, purple `<<<` Blog flicker, and updated ES/DE/ZH/KO translations. |
| **v2.0-rc1** | 2026-12-16 | `2cf22b7` | Foundation rebuild: removed legacy SPA `portfolio.njk`, prototype files, and 307 MB of unused media (archived to gitignored `_archive_unused/`). Switched to multi-page SSG with clean URLs, automatic lazy image loading, and Node 20 deploy workflow. |
| **v1.7 (Last v1 Live)** | 2026-07-02 | `7d3af23` | **Final state of the old three-pane hover portfolio** (Inter + Merriweather, 3-column desktop view, right-panel image zoom, fullscreen gallery overlay, mobile slide-out menu & bottom bar). Best reference point if you ever want to revisit the v1 design. |
| **v1.6.5** | 2026-07-01 | `b250dd9` | Added fullscreen gallery overlay, downsized titles, and refined three-pane alignment. |
| **v1.6.1** | 2026-06-02 | `ac47056` | Added the *Oscillations~* project. |
| **v1.6** | 2026-03-23 | `9a75383` | `V.1.6 STABLE` — stabilized three-pane v1 portfolio after media upload and link fixes. |
| **v1.5** | 2026-03-23 | `b05e448` | Large media additions across projects, fixed dropdown logic, hid diary/mentions. |
| **v1.4** | 2026-03-20 | `5d179e5` | First mobile layout pass (burger menu + scrollable view). |
| **v1.0** | 2026-03-18 | `a0c6a57` | `V1.0 STABLE BETA` — initial desktop three-pane portfolio with projects populated. |
| **v0.1** | 2026-03-18 | `72769f4` | `START: portfolio_ssg` — initial Eleventy repository setup. |

---

## 2026-12-19 Summary (`v2.3`)

### Current State & New Features
- **Centered Project Pages:** Fixed desktop left-shift by centering `.project-body` and `.project-gallery` (`max-width: 860px; margin: 0 auto`) inside `.page-wrap`, with `overflow-x: clip` on `body.project-page` so full-bleed breakouts never trigger horizontal scrollbars.
- **Project Media Layout Kit (`src/assets/css/main.css`, documented in `docs/project-layouts.md`):** Zero-JS composable CSS classes usable inside any `src/_projects/*.md`:
  - Single sizes: `img-xs` (`280px`), `img-sm` (`440px`), `img-md` (`640px`), `img-wide` (`1200px`), `img-full` (flush `100vw` edge-to-edge), plus `align-left` / `align-right`.
  - Multi-image rows: `row-2`, `row-3`, `row-4` (with `> p { display: contents; }` so standard Markdown images work seamlessly inside row containers).
  - Combinable modifiers: `gap-none`, `gap-sm`, `gap-lg`, `wide`, `full`, `valign-center`, `valign-bottom`, `crop`, `keep-row`.
- **Tighter Scroll Clearance (`--dock-clearance`):** Replaced the old `42vh` bottom padding with a single tunable `--dock-clearance` variable (tighter on Gallery/List/About/Blog, slightly taller on Project pages for the bottom description) and zeroed trailing margin on `.prose > :last-child` so scroll ends cleanly right above the INTERTEXT.
- **Oscillations~ Festival Showcase (`2026.2_OSCILLATIONS_JGB.md`):** Added 7 newly compressed WebP photos + 1 street loop video (`21.1 MB -> 1.47 MB`), replaced the Safari-only `7.0 MB` `OSC_video.mov` and `event.webp.jpg` with `osc_motion.mp4` (`1.4 MB`) and `event.webp` (`96 KB`), and structured the full 13-asset case study (`4.1 MB` total) using the layout kit.

### Bugs Fixed
- Fixed CSS cascade override where `.row-*` shorthand `margin: 1.8em 0` wiped out `.wide` and `.full` horizontal breakout margins (switched to `margin-block: 1.8em` and placed `.wide` / `.full` after `.row-*`).

---

## 2026-12-17 Summary (`v2.1`)

### New Features
- **All Projects Gallery & List Views:** `/projects/` opens directly on a flush, zero-gap, chronological Gallery View with exact build-time image aspect ratios (0% cropping) and top-left `Title (Year)` labels; `/projects/list/` shows an archival chronological index grouped under **Exhibitions**, **Art**, **Design**, and **Personal**. Switched inline via `All Projects ••• / gallery - list`. Use `gallery_image:` in any project's frontmatter to pick a custom gallery cover.
- **About Portrait Layout:** `jero2.webp` sits flush edge-to-edge (top/left/right) on mobile and fixed flush to the top-right corner on desktop.
- **Landing INTERTEXT:** Removed redundant `Home`, ordered the 5 featured projects (*Mangroves*, *OXFAM*, *Oscillations~*, *DM Hochschultage*, *PANDEMICA*) via `featured_order`, added red `Selected works >>>` flicker cue, and clamped expanding pills so they never wrap onto the next line at screen edges.
- **Translation-Aware Languages:** Subpages only display languages that actually exist for that page (controlled via optional `translations:` frontmatter).
- **Standalone CV URL & Project Links:** `/cv/` remains a clean shareable page with updated Amazon dates (`May 2023 – June 2024`), and `project.njk` now renders frontmatter `links:` on all 9 projects that define them.

### Bugs Fixed & Cleanup
- Fixed mobile Contact pill staying stuck open via `:focus-within` and accidentally exploding scooters on outside dismissal taps.
- Recalculates active mobile name pill clamp on screen resize / rotation.
- Stopped growing pill animations on all non-landing pages, deprecated `↵` arrows globally, removed duplicate `Blog` text in `/blog/` dock, and made current-page INTERTEXT buttons lighter and non-clickable.
- Removed dead code/data: `otherProjects` collection, unused `i18n.yaml` / `site.yaml` keys, `navTitle`, dead `.project__meta` / inline styles, stale `_site/home` & `_site/works/oscillations`, and unused project `status:` / `type:` / legacy category tags (leaving only `Art`, `Design`, `Personal`, `Exhibitions`).

---

## How to Inspect or Restore an Old Version

### Preview any past version locally (safe, read-only)
```bash
git checkout 7d3af23
npm run dev
```
When you're done looking, return to the current site:
```bash
git checkout main
```

### Start a new experiment branch from any milestone
```bash
git checkout -b experiment-name 315340b
```

### View every commit in the repository
```bash
git log --oneline
```
