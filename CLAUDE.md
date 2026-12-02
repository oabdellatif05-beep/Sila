# Sila website

Public site for **Sila** (Arabic **صلة**), a project expert for construction contractors. Live at https://sila.oabdellatif05.workers.dev/ (Cloudflare Workers, static assets). Every push to `main` deploys in about a minute.

## What Sila is (get this right in all copy)

- Sila reads every drawing, submittal, RFI, email and spreadsheet across all the places a project lives (DMS/CDE platforms, shared servers, cloud folders, email, Primavera P6, subcontractor packages, scans, CAD, Excel), answers questions with sources, and flags problems in the background.
- It is **not** a DMS and **not** a competitor to Aconex, Oracle Unifier or Procore. It reads across them and everything around them. Never write "sits on top of your DMS" as if the DMS were the only source.
- It does not replace the document controller or engineers. Read-only: never edits, moves or deletes files.
- Four functions: **Verify** and **Watch** lead; **Ask** and **Build** follow.
- Primary buyers: owners, MDs and project directors at small and mid-sized GCC contractors with records spread over many systems. Secondary: claims and disputes consultants. Next: MEP and specialist subcontractors. Users: site engineers, document control, QA/QC, PMs, MEP coordinators, QS/contracts, planners.
- Site copy speaks to main contractors and subcontractors of any size, on any project type, plus claims consultants. Do not widen it to developers, design consultants or PMCs. Avoid wording that assumes a villa project or a main-contractor viewpoint ("plot", "villa", "call the subcontractor").
- Tagline: "Every answer, *traced.*" / «لكل جواب مصدر». Write "Sila" in text (never SILA or Sulala); the wordmark is lowercase `sila`.
- Keep internal terms off the site: genie, semantic layer, Part E, expert model, prompt.

## Who the site is for (from the stakeholder study, Nov 2026)

- Two audiences, one record. **Daily users**: technical office, site, document control, QA/QC (they must trust the answers first). **Decision makers**: project director, project manager, QS and contracts (they buy, for money caught: notices in time, variations raised, back-charges with evidence).
- The core idea on the site: the approval records are **one graph, not five products** (IFC baseline; RFIs, engineering instructions and verbal-instruction confirmations change it; shop drawings and submittals implement it with a return code).
- Lead the money case with money caught, hours saved second. Build order shown publicly: connect and map → approval records → commercial layer → quality and programme, each with a gate.
- Capabilities carry a pill for when they arrive: In the pilot / Next / Later. Never present a Next or Later capability as available.

## Files

Static pages, no build step. Cloudflare serves `about.html` at `/about`; links between pages use the `.html` name and relative paths, so the files also work when opened locally or published as a preview.

| Page | Ref | Sections |
|---|---|---|
| `public/index.html` | SL-000 | 3D hero (read · link · trace), one graph diagram, two audiences, 28-day notice clock, money case, sources ticker, ask-it teaser, trust strip, pilot band |
| `public/product.html` | SL-100 | Platform: four functions, the layer underneath (capabilities with pills), build order with gates, what Sila will not do |
| `public/who.html` | SL-200 | Roles: a morning brief per role, why two groups |
| `public/demo.html` | SL-300 | Try it: demo console. `demo.html#<id>` opens a scenario |
| `public/trust.html` | SL-400 | Eight trust rules and the FAQ |
| `public/pilot.html` | SL-500 | Eight-week pilot chain and the request form |
| `public/about.html` | SL-600 | Mission on Root with the chain field, where it started, the name, why now |
| `public/404.html` | SL-404 | Not found |

| File | Holds |
|---|---|
| `public/*.html` | Structure and all **English** copy (elements with `data-k`) |
| `public/js/i18n-ar.js` | `AR`: Arabic for every `data-k` key. It is a top-level `const`, read as `AR`, not `window.AR` |
| `public/js/demo-data.js` | `DEMO` scenarios, `TEASER` (home), `BRIEFS` (roles). Every text is an `[en, ar]` pair |
| `public/js/core.js` | Shared: language switch, Lenis smooth scroll, header, live title block, dark-section switch, reveals, kinetic titles, counters, loader, menu. Exposes `window.SILA` |
| `public/js/hero.js` | Home 3D hero (three.js module) with a flat SVG fallback for reduced motion or no WebGL |
| `public/js/home.js` | One graph chips and the 28-day clock (pinned scrub on desktop, plays once on phones) |
| `public/js/console.js` | Demo console and home teaser; also used by the roles page for pills |
| `public/js/roles.js`, `pilot.js`, `about.js` | Morning briefs, request form, the About chain field |
| `public/css/site.css` | All styles and tokens |
| `public/vendor/`, `public/fonts/` | GSAP + ScrollTrigger, Lenis, three.js; Host Grotesk and Readex Pro Arabic. See `vendor/readme.txt` |
| `public/_headers` | Security headers and long caching for vendor and fonts |
| `wrangler.jsonc` | Cloudflare config (Worker name `sila`, serves `./public`, 404 page). The name must stay `sila` |

- The frame, header, title block, footer and `<head>` are repeated in every page: change all eight files.
- Each section carries `data-sheet` (ref), `data-title` and `data-title-ar`; the title block shows the one under the middle of the screen. Dark sections carry `data-dark` so the header switches to Root.
- Sub pages open with `.pghead` (the only `h1`); most pages end with `.nextband`.
- Pin order matters: the hero ScrollTrigger has `refreshPriority: 10` so later pins (the clock) measure after it.

## Design rules (v2: the drawing-set language of oabdellatif.com, in Sila colours)

- Tokens in `:root`: paper #ECEEEA / #E3E8E4, sheet #F6F6F1, Ink/Root #0E2B2B, Body #4A5A58, Teal #356B69 (accent on paper), Thread #46C2B4 (only on Root), Vellum #F4F2EC and Pale #B5D0CB on Root, diagram line #6A9895. Pills: In place #356B69, Pending #3A6EA5, Missing #A6424A, Superseded #636E6D, always with a word. No orange; red only in pills and the ✕ of "will not do".
- Type: Host Grotesk. Titles bold and lowercase (`.t-hero`, `.t-l`, `.t-m`), ending with a full stop and one `<em>` phrase in Teal (Thread on Root). Labels are tracked small caps (`.mono`). Record numbers and refs are light (`.sheetno`). Arabic uses Readex Pro, no case or tracking changes, emphasis by colour only.
- Hairline 1px rules, a fixed sheet frame with zone marks, a live title block (Ref · Title · Status). Sections alternate paper / paper-2, with Root chapters for the notice clock, the capabilities and About.
- Sequences use the chain: square nodes, 5px connectors, last node filled; logical properties so it mirrors in RTL.
- Motion: words rise into titles, content reveals on scroll, counters count once. Everything respects `prefers-reduced-motion`.
- No stock photos, emoji, card shadows or everything-centred layouts.

## Honesty rules

- Every figure carries its source and year. No invented customers, logos, testimonials or results.
- Demo answers are scripted and labelled illustrative. The demo mixes sample project types (tower, hospital, villa community, fit-out, roads) through each scenario's `proj` field; the questions are modelled on site questions, so never call them real or anonymised. Placeholders stay visible (`[to confirm]`).
- Open items: hosting region (FAQ), live vs planned connectors, form backend (form currently shows a copy-able request and says nothing was sent; never fake a send), native Arabic check of trade terms, real domain.

## Bilingual

- New English text: add `data-k="newkey"` in the page and the same key in `AR`. Dynamic text: `[en, ar]` pairs rendered with `L()`.
- Numbers and document IDs that must read left to right get `dir="ltr"`.

## Checking and shipping

- Small copy change: edit, push to `main`, done.
- Layout, new section or new page: render each affected page once in Chromium (Playwright) at 1440px, in Arabic, and at 390px (scrollWidth must equal 390), then push.
- Bigger or client-facing changes: push to a branch, share the preview, merge to `main` after approval.
- Rollback: branch `site-v1` holds the single-style site as it was on 2 Dec 2026 (commit 27004b3). To restore it, reset `main` to `site-v1` and push.
- Commit as the user's GitHub identity; keep commit messages short and plain.
