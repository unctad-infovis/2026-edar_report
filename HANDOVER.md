# HANDOVER.md – what is still missing in the EDAR 2026 minisite

Status as of 16 December 2026. Written for the developer who finishes this project. Read `README.md` (overview), then `CLAUDE.md` (how the project is built, styled and released), then work through this file top to bottom. `CLAUDE.md` is the rulebook; this file is the to-do list.

Short version: the technical shell is complete and up to date (layout, header, footer, chapter pattern, two animated focus charts, Drupal manifest, build and deploy scripts). **The content is not there yet**: every chapter, the intro, the images, all links and the footer are placeholders. Publishing infrastructure is also incomplete (no Azure DevOps repo, no demo branch).

## 1. State at handover

| Area | State |
| --- | --- |
| App shell, header, footer, chapter pattern, progress bar, back-to-top | Done (ported from `../2026-rmt_report`) |
| Focus chart 1: blockchain loan costs (chapter 2) | Done, copy is **draft, not author-cleared** (see section 5) |
| Focus chart 2: Madini mineral batch tracking (chapter 3) | Done, copy is **draft, not author-cleared** (see section 5) |
| Real copy for intro and all five chapters | **Missing** |
| Images (hero, chapter banners and cards, overview, cover, thumbnail) | **Missing** |
| All URLs in `src/meta.json` (report, overview, chapter PDFs, video, footer) | **Missing** |
| Datawrapper charts, `InNumbers` sheets, calls to action | **Missing** (none placed yet) |
| Azure DevOps repo | **Does not exist** (checked 16 Dec 2026: `TF401019`) |
| GitHub Pages demo | **Not published**: `origin` has only `main`, no `gh-pages` branch |
| Drupal embedding | **Unknown**, to be confirmed with the web team (section 3) |

The baseline commit is `2cc3adb` ("Add loan fees and Madini focus charts"). Work done after it (not part of that commit; commit it together with this file): review of both focus charts (animation timings, mobile layout, readability, print rules), the Madini notes, a fix for the dead "Press" header button, and the dependency and `scripts/postbuild.js` / `drupal-app.json` update described in section 7.

To find every remaining placeholder in the code, run `grep -rni placeholder src` (27 hits at the time of writing, all in `src/Article.mdx` and `src/meta.json`).

## 2. Publishing and infrastructure (do first, they block everything else)

1. **Create the Azure DevOps repo** `2026-edar_report` in the project `Data visualizations code`. The `unctad` remote is already configured and points to it, but the repo does not exist, so `npm run push` fails on the second push. After creating it: `git push unctad main`, then check `git rev-parse HEAD origin/main unctad/main` all match.
2. **Publish the demo**: `npm run sync-gh-pages` creates the `gh-pages` branch from `dist/`. The README and `CLAUDE.md` link to `https://unctad-infovis.github.io/2026-edar_report/`, which does not work until this has run. Enable Pages for the branch in the GitHub repo settings if needed.
3. **Production URL**: the Drupal page URL is not confirmed. When known, fill `url` in `src/meta.json` and the "Used in" section of `README.md`, and replace the "(URL to be confirmed)" in `CLAUDE.md`.
4. **Credentials for deployment** (never commit them): `GITHUB_PACKAGES_TOKEN` (read access to GitHub Packages, used by `.npmrc` for `npm install`), `AZURE_USER`, `AZURE_PW`, `AZURE_TENANT` (for `npm run login`) and `AZURE_STORAGE_NAME` (for `npm run sync-prod`). Ask Teemo Tebest (UNCTAD) if you do not have them.

## 3. Drupal embedding and `public/assets/drupal-app.json`

Drupal embeds the app from `https://storage.unctad.org/2026-edar_report/` (`js/2026-edar_report.min.js`, `css/2026-edar_report.min.css`). Two ways exist:

- The **manifest method**: Drupal reads `public/assets/drupal-app.json` (copied to `dist/assets/` and uploaded by `sync-prod`). The file is current with the `un-init-project` template (same keys: `schema`, `title`, `index`, `container`, `script_type`, `js`, `css`, `thumbnail`, `version`).
- The **old method**: hand-written `<script>` and `<link>` tags (snippet in `README.md`, "Embedding"). Bump `?v=` on those tags when caching is a problem.

Per `un-init-project/docs/deploying.md`, only `2026-rmt_report` was set up as a Drupal "media type" for the manifest at the time of writing, so **ask the web team which method the EDAR page will use** and whether a media type has to be created. Do not assume it exists because the file is in the repo.

Things to know and do:

- `version` is bumped by `scripts/postbuild.js` on every `npm run build`. It is committed in `public/assets/drupal-app.json` so the counter persists. Never edit or reset it by hand. Always commit `public/assets/drupal-app.json` together with `dist/` after a build.
- `thumbnail` currently points to a **generated placeholder** (`img/thumbnail.svg`, the title on a blue background). Replace it with a real image: put it in `public/assets/img/`, set the path in the manifest (rmt uses `img/2026-rmt_report_full_cover.jpg`, the report cover). The script only generates a placeholder when the declared file is missing and never overwrites a real one.
- `title` is "Economic Development in Africa Report 2026". Change it if Drupal should show something else.
- If the report ever gets more than one embeddable page, add one more manifest per page in `public/assets/` (the script detects manifests by their `schema` key).

## 4. Content in `src/meta.json` (all of it is empty or placeholder)

Fill in, then check the page at desktop and mobile widths. Empty values hide the matching element, so nothing breaks while the file is incomplete.

| Key | Used for | Notes |
| --- | --- | --- |
| `title`, `year` | Hero | Title is set ("Economic Development in Africa Report"). |
| `subtitle` | Hero, and the label of the overview card | Empty now. |
| `url` | – | Public page URL. Not read by any component today; kept for reference and sharing. |
| `image_url` | Hero background, intro video poster | About 2000 px wide, hero 750 KB or less. rmt example: `assets/img/2026-rmt_report_main.jpg?v=1` (1920 × 1080, 284 KB). |
| `overview_url` | Overview card in the hero (PDF) | Card is only useful when set. |
| `overview_image_url` | Overview card image | Square webp, 600 × 600 (rmt: 44 KB). The `Header` also accepts an `overview_title` prop; `Article.mdx` does not pass it, so it falls back to `subtitle`. |
| `full_report_url` | "Full report" button, report card, footer download | PDF. |
| `full_report_cover_url` | Report card next to the intro video | Cover image, rmt: 540 × 764 jpg, 116 KB. |
| `full_report_languages` | – | Present in the file but **not read by any component**. Either wire it up or remove it. |
| `show_site_header` | UNCTAD site header preview | `true` is right; it is hidden automatically on unctad.org. |
| `chapters[0..4].title` | Chapter header, hero chapter cards | Currently "Chapter N title placeholder". Chapter 2's header puts a line break before the subtitle if the title contains it. |
| `chapters[].subtitle` | Chapter header | Hidden when the title already contains it. |
| `chapters[].image_url` | Banner behind the chapter's `SideScrollingText` | webp, 1920 × 1080, 60–310 KB in rmt. |
| `chapters[].card_image_url` | Chapter card in the hero | webp, square 600 × 600, 25–90 KB in rmt. |
| `chapters[].pdf_url` | "Download chapter" button | Button only appears when set. |
| `footer.video_url`, `video_title` | Intro video (above chapter 1) and "Watch the video report" in the footer | Vimeo player URL. The intro video block only renders when `video_url` is set. |
| `footer.language_links` | "Also in …" links under the video | Objects `{ label, lang, url }`, add `dir: "rtl"` for Arabic and Urdu. rmt has the full list of ten languages to copy from. |
| `footer.launch_event_url`, `launch_event_title` | Launch event video | Shown only when there are no `press_videos`. |
| `footer.press_videos` | Press conference videos | Objects `{ title, url, thumbnail_url }`. |
| `footer.media_links` | "Media assets" list | Objects `{ label, url }`. |

Image rules (from `CLAUDE.md`): resolve paths with `resolveAsset()` (the shared components already do), put files in `public/assets/img/`, name them like rmt (`2026-edar_report_chapter1_banner.webp`, `…_chapter1_square.webp`, `…_main.jpg`, `…_full_cover.jpg`, `…_overview_square.webp`), and bump the `?v=` query when replacing a file that keeps its name.

## 5. Content in `src/Article.mdx`

Everything below is a placeholder to replace with the real text, following the chapter pattern in `CLAUDE.md` (`SideScrollingText` → `HeaderChapter` → takeaway box → optional `InNumbers` → body copy and charts → calls to action).

- **Intro** (`container_chapter` at the top): "Intro headline placeholder." and "Intro text placeholder."
- **Five chapters**, each with: two `SideScrollingText` questions ("Chapter N question placeholder 1/2"), the takeaway ("Takeaway placeholder."), and the body ("Chapter N content placeholder.").
- **Calls to action** boxes (`.highlight_container.calls_to_action`) are described in `CLAUDE.md` but not placed in any chapter yet.
- **`InNumbers` data sheets**: the component exists (`src/jsx/components/minisite/InNumbers.jsx`, props in `CLAUDE.md`) but no chapter uses one yet. Decide per chapter with the editors.
- **Datawrapper charts**: none yet. Use `<ChartDataWrapper chart_id="xxxxx" />`. Follow the chart rules in `CLAUDE.md` and the Datawrapper conventions in `../../un-init-project/docs/datawrapper-chart.md`.
- **The two focus charts** are placed provisionally: `<ChartFocusLoans />` at the end of chapter 2 and `<ChartFocusMadini />` at the end of chapter 3. Move them to where the real copy needs them.

### Focus charts: open editorial points

The charts and their copy come from the mock-up in the email "EDAR 2027 animations" (15 December 2026, attachment "EDAR2026 animations mock-up v15December.html", internally titled v17). The mock-up says "Draft text, not author-cleared". Before launch:

1. **Get the copy cleared by the authors.** Headlines, body text, scope lines, sources and notes are in the `STAGES`, `SCOPE`, `SOURCE` and `NOTES` constants at the top of `src/jsx/components/loans/ChartFocusLoans.jsx` and `…/madini/ChartFocusMadini.jsx`. Numbers (3%, 6%, 15%, 3.09%, 6.76%, 43%, fees, durations) are hard-coded in the chart and repeated in the stage text, so change both together.
2. **Check what else the mock-up wanted.** Its script also contains a third animation (PAPSS+ with a warehouse receipt token, function `drawC`) that is not mounted in the mock-up page, and a Madini step about the reward token (AMT) that is defined but not used in the step list. Neither is built here. Ask the sender of the email whether they are wanted. Keep the email: the mock-up file is not in the repo (it was only in a local Downloads folder).
3. **Chart titles use the rmt look** (black with a blue accent word), not the blue-darkest title the global rules describe. Keep it for consistency with the other 2026 reports unless told otherwise.
4. White text on the shared blue (`--un-color-blue`) cards is the project-wide design; its contrast is below WCAG AA for small text. Not changed here.

How the focus charts work, what was reviewed, and the conventions to reuse for any further focus chart (timings, mobile layout, print) are in the "Focus chart conventions" row of the table in `CLAUDE.md`. Known limits:

- On a very short phone viewport (about 640 px tall or less) the text card still overlaps the bottom of the Madini chart. At 680 px and above both charts fit.
- Printing shows each chart in one fixed state (`printStep` prop on `FocusChartStory`, loans uses step 5) with the step texts below it. The print rules were tested by simulating the print CSS in the browser, not with a real print preview. Do a real "Save as PDF" check once.
- The dimming of inactive cards, the mobile layout and the print handling exist only in EDAR's copy of `FocusChartStory`. rmt and tdr do not have them.

## 6. Local copies of shared components

`src/jsx/components/minisite/` holds local versions of `Header`, `HeaderChapter` and `Footer` (plus `InNumbers`, `IntroVideo`, `ReportCard`). `Header`, `HeaderChapter` and `InNumbers` are identical to `../2026-rmt_report`, `Footer` is identical apart from the press anchor fix below, and `IntroVideo` and `ReportCard` differ from rmt. They differ from `@unctad-infovis/minisite-tools` on purpose: content-driven (blocks hide when their data is empty), a hero with an overview card and chapter cards, press videos, language links, `resolveAsset()` for image paths, reduced-motion handling. The package versions still contain defaults such as placeholder language links and an "FDI Explorer" button. `SideScrollingText` is used from the package.

Do not swap them back for the package versions without diffing. If you want to reduce duplication, upstream the common parts into `un-init-project/packages/minisite-tools` (see `un-init-project/docs/packages.md`, "Reusing vs. forking a shared component") and publish a new version.

The header buttons "Videos" and "Press" only appear when their target exists on the page (`.anchor_videos`, `#anchor_press`). The press anchor was missing in the footer, so the "Press" button never showed; it is fixed here (`id="anchor_press"` on the press conference section). `2026-rmt_report` and `2026-tdr_report` have the same bug.

## 7. Dependencies, shared packages and template parity (checked 16 December 2026)

Checked against the registry and against `../../un-init-project/templates/react-vite`:

| Package | Declared | Latest | Note |
| --- | --- | --- | --- |
| `@unctad-infovis/general-tools` | `^1.10.1` | 1.10.1 | Declared range was `^1.7.2`; installed version was already 1.10.1. |
| `@unctad-infovis/minisite-tools` | `^1.1.0` | 1.1.0 | Only `SideScrollingText` is imported from it. |
| `@unctad-infovis/map-tools`, `unctad-flags`, `unctad-icons` | not used | 1.2.2, 1.0.3, 1.0.2 | Add as explicit dependencies only if the project imports from them directly. |
| `react`, `react-dom` | `^19.3.1` | 19.3.1 | |
| `vite`, `@vitejs/plugin-react`, `terser`, `@biomejs/biome` | `^8.4.4`, `^6.3.1`, `^5.51.4`, `^2.6.11` | current | `npm outdated` is empty; `npm audit` reports 0 vulnerabilities. |

Also updated to the template: `scripts/postbuild.js` (adds the placeholder thumbnail and detection of several manifests). Intentionally different from the template and kept (inherited from rmt, see `CLAUDE.md`): `vite.config.js` (`cssCodeSplit: false`, content-hashed shared chunks, stable entry names), the `sync-prod` script, and the local minisite components.

To check again later: `npm outdated`, `npm view @unctad-infovis/general-tools version`, and compare with the template. The tool `un-audit-project` in `un-init-project` can do `npm update`, `npm audit fix`, rebuild, commit and push for a project (see `../../un-init-project/docs/audit-project.md`). Use `--dry-run` first, and note that it also runs `sync-prod` when the production JS or CSS changed.

## 8. Release checklist

Follow the release flow in `CLAUDE.md` ("Git, build and deployment"). In short: `npx biome check src`, `npm run build`, commit `dist`, `src`, new images and `public/assets/drupal-app.json` (never `tmp/`), `npm run push`, `npm run sync-gh-pages`, `npm run login`, `npm run sync-prod`, then verify that `git rev-parse HEAD origin/main unctad/main` agree. Work directly on `main`. Commit messages have no AI co-author trailers and no em dashes. `tmp/` is gitignored (scratch files for source images and Word documents).

Before launch, check at least:

- [ ] `grep -rni placeholder src` finds nothing
- [ ] Every `meta.json` link opens the right document and every image loads on unctad.org (not only on localhost)
- [ ] Desktop 1440, 768, 390 and 320 px wide; the two focus charts step through all stages in both directions
- [ ] Keyboard focus, `prefers-reduced-motion`, text contrast, screen reader labels on the chart SVGs (`aria-label` is set in each chart, update it if numbers change)
- [ ] A real print or "Save as PDF" of the page
- [ ] The Drupal page with the real embed (not only the demo)

## 9. Local state to be aware of

- `LICENSE.md` has an uncommitted change that only adds a trailing newline. Commit or discard it deliberately.
- `dist/` is committed and is what gets deployed, so rebuild before every release.
- The dev server runs on `http://localhost:8080` (`npm run start`).

## 10. Contacts

Rights of usage and project questions: Teemo Tebest (UNCTAD). The animations mock-up came from UNCTAD Communications and External Relations (sender of the email "EDAR 2027 animations").
