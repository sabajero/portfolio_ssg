# Portfolio Version Control & Milestones

Internal changelog of key points in time for `jeronimogutierrezbalanta.xyz`.
This folder lives outside `src/`, so Eleventy never publishes it to the live site.

---

## Major Milestones

| Version | Date | Commit | Description |
| :--- | :--- | :--- | :--- |
| **v2.0 (Live)** | 2026-12-16 | `315340b` | **Current live release.** Multi-page SSG (`/` + 5 languages, `/works/<slug>/`, `/projects/`, `/about/`, `/blog/`), unified bottom Element with feathered top/bottom blur gradients, `#E7F336` pill highlights, upward Contact menu, italic name scramble (auto-active on mobile landing), `#E7F336` favicon, taller mobile bottom gradient, and Three.js `ScooterTotem` landing stage (`src/assets/scooter/`). |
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
