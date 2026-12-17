# Session Context Handoff — 2026-12-17

Drop this file into a new chat to restore full project context immediately without burning tokens.

---

## 1. Current Live State
- **Live URL:** `https://jeronimogutierrezbalanta.xyz` (GitHub Pages via `.github/workflows/deploy.yml`, Node 20, auto-deploys on push to `main`)
- **Current `main` commit:** `31fc4cc` (`v2.0` live)
- **Last v1 backup commit:** `7d3af23` (see `docs/version-control.md` for full milestone log)
- **Stack:** Eleventy v3 (`@11ty/eleventy`), Nunjucks, Vanilla CSS, minimal Vanilla JS + isolated Three.js ES module on landing page only. Zero framework/CMS lock-in.

---

## 2. Architecture & File Map
```
eleventy.config.js               # Collections (projects, mainProjects, otherProjects, blog), filters, auto lazy-loading transform
src/
  _data/
    site.yaml                    # Real domain, email, Instagram (@sabajero), LinkedIn
    i18n.yaml                    # 5 languages (EN, ES, DE, ZH, KO) for landing page copy & featured project descs
  _includes/
    nav.njk                      # Slim top feathered blur fade only (no top buttons)
    dock-links.njk               # Shared bottom Element nav used on all non-landing pages
  _layouts/
    base.njk                     # HTML shell, #E7F336 SVG favicon, main.css, scooter.css (landing only), name-scramble.js
    project.njk                  # Scrollable project media + fixed feathered-blur bottom Element
    page.njk                     # About (centered portrait first + bio + embedded CV) & CV + fixed bottom Element
    post.njk                     # Blog post + fixed bottom Element
  _projects/
    _projects.11tydata.js        # Clean URLs: /works/<slug>/; excludes status: draft
    *.md                         # 20 published projects (6 marked featured: true), 2 drafts
  blog/
    blog.11tydata.js             # Clean URLs: /blog/<slug>/
    *.md                         # 2 blog posts
  index.njk                      # Paginated landing page -> /, /es/, /de/, /zh/, /ko/
  projects.njk                   # /projects/ — left-justified chronological list: Title (Year)
  blog.njk                       # /blog/ — blog index
  about.md, cv.md                # /about/ (embeds CV), /cv/
  assets/
    favicon.svg                  # Plain #E7F336 square SVG favicon
    css/main.css                 # Entire site stylesheet
    js/name-scramble.js          # Hover nickname scramble (<=10 char random, italic), auto-active on mobile landing + mobile Contact tap toggle
    scooter/
      scooter.css                # Full-bleed landing stage with top/bottom fade
      scooter-totem.js           # Three.js port of Godot `mangroves` ScooterTotem (unshaded #E7F336 + #0055ff BSOD batteries + white 0.3 glow LEDs, soft 512px shadows opacity 0.14, 60fps follow-cam, click-to-scatter & reunite from fallen poses)
    images/                      # 183 actively referenced assets (~70 MB)
_archive_unused/                 # Gitignored safety backup of 212 unused raw files (307 MB) moved out of src/
docs/
  version-control.md             # Git commit milestone table
  session-context-2026-12-17.md  # This handoff summary
```

---

## 3. Locked Design & UX Rules (Important Preferences)
- **Typography:** Single native system font (`Arial, Helvetica, sans-serif`) at **one uniform size** across headings, body, nav, and lists — hierarchy via color (`#0d0d0d` black vs `rgba(13,13,13,0.38)` muted grey), never font size.
- **No lines or bullet points anywhere:** Zero borders, zero `<hr>` dividers, zero `list-style` bullets across all pages.
- **Canvas & Palette:** `#d9dfdc` archival light grey background; `#E7F336` pill highlights that expand rightward (`padding-right`) while keeping hovered text 100% static (zero hover jitter).
- **Unified Bottom Element:**
  - Landing page (`/`): non-scrolling `100dvh`, bottom-anchored stream with `Jerónimo Gutiérrez Balanta` (hover italic scramble; auto-active on mobile landing only), `Home→`, `About↵`, upward-expanding `Contact` pill (Instagram, LinkedIn, Email — no separate Contact page), 6 featured projects + year (descriptions hidden on mobile landing), red `all Projects↵` with 3-dot wave, purple `blog↵` with `<<<` lavender flicker, and tight `EN ES DE 中文 한국어` (active = plain black, hover = `#E7F336` square).
  - Inside pages (`/works/...`, `/about/`, `/projects/`, `/blog/`): scrollable content above, fixed bottom Element with feathered top & bottom blur gradients, NO name button, NO `←`/`O` top buttons, and non-EN language buttons dimmed/disabled so they never redirect to home.
- **Navigation reliability:** Pure native instant `<a href>` navigation (intercepted JS transitions were intentionally removed to avoid stuck fade/double-click bugs).
- **User's goals & audiences:** Artist & freelance visual-thinking/graphic designer pivoting toward **interactive design & exhibition design**; low-weight, long-term, open-source archive; targeting **junior designer roles in Germany**, **cultural institutions / art grants**, and **PhD / academic committees**.

---

## 4. Known Remaining Technical Debt (Not Yet Tackled)
1. **Large active media still in `src/assets/images/` (~70 MB total):**
   - `2026_OSCILLATIONS/OSC_video.mov` (6.95 MB QuickTime `.mov` — unreliable in Chrome/Android/Firefox; should be compressed H.264 `.mp4`).
   - Heavy GIFs: `corp_bully.gif` (2.91 MB), `hst2026_gif.gif` (1.52 MB) — should become muted looping `.mp4`.
   - Oversized 4500px WebPs >1 MB each (e.g. `Shaku_0694.webp` 1.59 MB, `2020_CIELO/5.webp` 1.15 MB) — no automated resize/`srcset` pipeline yet (`@11ty/eleventy-img` or pre-build script).
2. **Missing PDF link:** `src/_projects/2025_HOWTOSHITONYOURCOMPANY_JGB.md` links to `/assets/pdf/how_to_shit_on_your_company.pdf` (file not in `src/assets/pdf/` yet).
3. **`.git` history size:** `.git/` is ~877 MB from earlier committed raw media (can be squashed/cleaned later if desired).
4. **Master thesis Godot project reference:** `/Users/jeronimogutierrez/JERO HfK/Master Thesis/mangroves` (source of the Three.js `ScooterTotem` port).


///// FEEBACK 

Analyzed about.md:L1-12
Analyzed cv.md:L1-32
Analyzed 2026_HST_DM.md:L1-46
Created session-context-2026-12-17.md

I saved a full session handoff summary at [docs/session-context-2026-12-17.md](file:///Users/jeronimogutierrez/JERO%20Portfolio/Website/portfolio_ssg/docs/session-context-2026-12-17.md) so you can start a fresh chat and drop that file in without losing any context.

Now, switching hats into **Senior Art Director, UX Strategist, Creative Recruiter, and Engineer** — strictly read-only, honest, no sugarcoating — here is the 5-pillar audit of your live `v2.0` portfolio (`31fc4cc`).

---

## 1. Executive Summary
Your new `v2.0` site has a genuinely memorable artistic voice: the `#d9dfdc` archival ground, uniform Arial stream, `#E7F336` elastic pills, and interactive Three.js scooter totem immediately signal an artist-technologist with strong personal taste and real coding chops. However, right now the portfolio sits in an awkward gap between **experimental artist notebook** and **hireable design portfolio**—strong enough to intrigue an art-school jury or grant panel, but still carrying enough friction, missing context, and uneven older work to lose a busy German design recruiter in 15 seconds.

---

## 2. Strong Points (What is Working)

- **Instant visual signature (Pillar 1 — Immediate Clarity):** Unlike 95% of junior portfolios that look like identical Framer/Webflow templates, opening `jeronimogutierrezbalanta.xyz` immediately hits with a living, clickable 3D piece from your own Master’s thesis (`mangroves`) floating over a calm editorial index. For interactive design and exhibition studios in Germany, that is an unforgettable 5-second hook.
- **Credible, rare proof points (Pillar 5 — Trust):** A **DAAD Full Master Scholarship**, **HfK Bremen Digital Media**, **Meritorious Thesis** at Universidad del Valle, plus real public-facing institutional identities (**Oscillations~ Festival**, **DM Hochschultage**, **Universidad Javeriana**, **Oxfam/Icesi**) are *gold* for German agencies, cultural institutions, and PhD reviewers alike.
- **Genuinely sovereign, fast foundation (Pillar 4 — Technical Polish):** Pure Eleventy multi-page SSG, zero framework lock-in, real permanent URLs (`/works/<slug>/`), system Arial (zero font-download lag), automatic lazy image loading, and a `7.5 KB` landing HTML. It directly proves your "open-source, low-weight archive" ethos rather than just talking about it.
- **Authentic human voice (Pillar 5 — Trust):** Copy like *"I draw and build worlds to question our human condition in the present"* and *"Do you have an idea, a collaboration, or money to spend? I'm all ears."* feels real, warm, and self-aware—refreshing compared to stiff AI-sounding junior bios.
- **Strong recent flagship work (Pillar 2 — Curation):** *Oscillations~ Festival*, *DM Hochschultage*, *Alma Corp*, and *Aura Coffee Company* already bridge graphic design, web/interactive systems, spatial/exhibition thinking (wayfinding, door/hall installations, risograph prints), sound, and critical research.

---

## 3. Weak Points & Blind Spots (What is Holding Me Back)

### Pillar 1: Immediate Clarity (The "5-Second Test")
- **Your pivot toward interactive & exhibition design is invisible in the first 5 seconds.** Your landing bio says *"Artist and designer between Cali and Bremen"* and your About page says *"identity design, visual assets, and critical approaches to commercial design, as well as consulting and web design."* Neither mentions **interactive design** or **exhibition design**—so a German studio hiring for spatial/interactive work won't immediately know that’s what you want to do.
- **No visual preview before clicking.** On `/`, a recruiter sees a playful 3D scooter pile and a wall of inline text—not a single thumbnail of your graphic/exhibition work. Busy recruiters scan visually first; forcing them to read an entire continuous paragraph to find *DM Hochschultage* or *Oscillations~* adds cognitive load.
- **The interactive scooter totem has zero cue or attribution.** Visitors don't know it's clickable (until they accidentally click it), nor do they know it’s an actual live piece from your Master’s thesis (`mangroves`)—meaning you aren't getting credit for the coolest technical/artistic artifact on the homepage!

### Pillar 2: Curation & Quality Control
- **Your weakest/oldest pieces dilute your current level.** Having 20 projects spanning back to 2017–2019 (early undergrad exercises, logos, smaller university pieces) in `/projects/` is fine for an *archive*, **provided** recruiters clearly feel the separation between *"Selected Current Practice (2024–2026)"* and *"Complete Archive"*. Right now on `/projects/`, everything sits in one flat chronological list with zero visual distinction between your HfK Bremen master-level work and a 2017 undergraduate study.
- **Visual/spatial discipline split isn't framed.** For a PhD or art grant reviewer, *El toro más fuerte*, *PANDEMICA*, *Aura Coffee Company*, and *Alma Corp* form a powerhouse research arc (labor, memory, political violence, post-capitalism). For a German junior design recruiter, *Oscillations~ Festival*, *DM Hochschultage*, *Capricci Club*, and *Visual Thinking* prove commercial execution. Right now both worlds are mixed together without helping each audience find what they care about.

### Pillar 3: Storytelling & Context
- **Most projects read like image dumps with a short caption, not case studies.** Looking across your project pages (e.g., *DM Hochschultage*, *Oscillations~ Festival*, *Alma Corp*):
  - **Missing brief / constraint / process:** You show finished posters and final photos, but rarely explain *what problem you solved*, *why you made specific design decisions* (e.g., how room planning/wayfinding worked in *DM Hochschultage*, or how the generative water-ripple system for *Oscillations~* was coded and printed on Riso). For **interactive & exhibition design** hires, *how you think spatially and systematically* matters twice as much as the final poster.
  - **Inconsistent voice & small proofreading slips:** *DM Hochschultage* has `"Anual Student Exhibition"`, a placeholder heading `"## *"`, and `"The circular shapes is a digital painting"`. *Alma Corp* has `"mounstrous fullfilment center"`, a **broken internal PDF link** (`/assets/pdf/how_to_shit_on_your_company.pdf`), and an **auto-playing SoundCloud embed (`auto_play=true`)** that blasts audio unexpectedly when opened. Recruiters and grant juries notice these details immediately.
  - **Your thesis game (`mangroves`) isn’t even a project page yet,** despite being the centerpiece of your homepage!

### Pillar 4: Usability & Technical Polish
- **Reading comfort vs. conceptual typography:** One uniform Arial size everywhere looks razor-sharp on the landing page, **but** inside long text-heavy pages (`/about/`, CV, *PANDEMICA*, *Alma Corp*), having headings, body copy, dates, and references all at the exact same size makes long reading fatiguing and kills quick scanning (especially for a recruiter scanning a CV in 10 seconds).
- **Fixed bottom Element competes with reading on small screens.** On project pages and `/about/`, the fixed bottom dock + tall blur gradient eats 25–40% of the viewport height on phones and smaller laptops, creating a narrow "mail-slot" reading window for images and long text.
- **Unfinished media optimization on project pages:** Even though the homepage is blazing fast, individual projects still ship heavy assets: `OSC_video.mov` (**6.95 MB** QuickTime file that fails on many non-Safari browsers), `corp_bully.gif` (**2.91 MB**), `hst2026_gif.gif` (**1.52 MB**), and 4500px-wide WebPs (>1 MB each). Opening *Aleteo Shakuhachi* or *Oscillations~* still pulls ~10 MB on mobile data.
- **Language promise vs. reality:** The 5-language switcher (`EN ES DE 中文 한국어`) on `/` looks impressive, but switching to German (`DE`) and then clicking *About* or any project immediately drops the user back into English with dimmed languages. For a German recruiter clicking `DE`, having at least **About/CV** stay in German would feel far more intentional than a landing-only translation.

### Pillar 5: Trust & Conversion
- **Factual/timeline contradiction on your CV (`cv.md`):** Your CV currently lists **`May 2023 - Present (Remote) — Amazon`**, while *Alma Corp* explicitly states you **quit Amazon over a year ago** to move to Bremen on your DAAD scholarship—and your **Languages** and **Skillset** (including German B1.2, coding, Figma, Affinity, Godot/Three.js!) were deleted from `cv.md`! For a German junior design recruiter, *German level*, *location/work eligibility in Germany*, and *tools/tech stack* are the #1 things they check first.
- **Your strongest credential (DAAD Scholarship + HfK Bremen Master) is hidden.** It only appears halfway down `/about/` inside the CV—never mentioned in the intro bio or landing page.
- **Contact discoverability on mobile/desktop:** Hiding Email/LinkedIn/Instagram inside a hover-only upward pill is cool and playful, **but** recruiters often want to copy-paste an email address in 1 second or click a clear "Download CV (PDF)" link (especially for German HR portals and PhD/grant applications!).

---

## 4. Possible Strategic Paths (Trade-Offs Only — Nothing Executed)

### Path A: Quick High-Impact Polish (1–2 Days — Keep Exact Current Design)
*Best if you love the current `v2.0` design and want to immediately stop leaking credibility with recruiters and grant juries.*
- **Focus:** Fix factual/technical leaks without changing the aesthetic—fix the Amazon end-date & restore Skills/Languages on `cv.md`, fix typos (`Anual`, `## *`, `fullfilment`), fix the missing Alma Corp PDF and turn off SoundCloud `auto_play=true`, convert `OSC_video.mov` + heavy GIFs to compressed `.mp4`, resize >1 MB images, and add a tiny subtle caption/link identifying the homepage scooters as your *Mangroves* thesis piece.
- **Trade-off:** Zero visual compromise and super fast to finish, **but** it won't fundamentally reposition you toward interactive/exhibition design or make your case studies deeper for design-agency hiring managers.

### Path B: Deep Case-Study & Dual-Audience Restructuring (1–2 Weeks)
*Best if landing a Junior Interactive / Exhibition / Communication Design job in Germany is your #1 priority over the next 6 months.*
- **Focus:** Keep your lightweight Eleventy architecture and radical landing page, **but** upgrade your top 5–6 featured projects (*Oscillations~*, *DM Hochschultage*, *Mangroves*, *Alma Corp*, *Aura Coffee Company*) into structured case studies (explicit **Role**, **Context/Institution**, **Process/System**, **Spatial/Interactive Artifacts**, **Outcome**). Introduce subtle visual hierarchy inside long-form project/CV pages (better scannability), add a clean downloadable German/English CV PDF, and translate `/about/` + `/cv/` into `DE` and `ES` (even if you drop `ZH`/`KO` or keep them landing-only).
- **Trade-off:** Requires real writing and curatorial discipline (documenting process sketches, exhibition floor plans, code/interaction demos), and slightly softens the pure "zero-hierarchy experimental archive" minimalism on inside pages—**in exchange for dramatically higher hireability and grant-panel clarity**.

### Path C: Niche Repositioning — "Spatial, Interactive & Critical Systems" (Longer Pivot)
*Best if you want to consciously step away from general freelance graphic design / visual thinking and position sharply for exhibition studios (e.g., Atelier Brückner, ART+COM, Studio NAND, German museums/biennials) and Digital Media PhDs.*
- **Focus:** Re-curate the landing page and main showcase strictly around **spatial, interactive, and research-driven works** (*Mangroves* interactive thesis, *DM Hochschultage* exhibition identity + room planning, *Oscillations~* generative system, *Alma Corp* critical game/zine/audio, *Aura Coffee Company* sound installation/essay), moving older commercial graphic/visual-thinking jobs cleanly into an explicitly labeled **"Commercial & Earlier Archive (2017–2023)"** layer. Rewrite your positioning statement everywhere around *"Exhibition, Interactive & Critical Media Design"*.
- **Trade-off:** Boldest differentiation and highest signal for PhD committees and specialized studios, **but** narrows your appeal for standard generalist junior graphic-design job openings in the short term.

---

Whenever you're ready to start a fresh chat (with a clean 5% context window!), just tell the new chat to read [docs/session-context-2026-12-17.md](file:///Users/jeronimogutierrez/JERO%20Portfolio/Website/portfolio_ssg/docs/session-context-2026-12-17.md) and tell it which path—or mix of paths—you want to tackle next.