# persi.dev tools and automation section

## Problem

persi.dev never shows that Persi agents can act outside the chat: in the user's signed-in Chrome through the paired extension, on the Mac through computer use, on an iPhone through iPhone Mirroring, and through MCP servers such as Higgsfield. The owner called this the strongest case for marketing and video work (December 11, 2026) and asked for a section that shows it.

## Scope

In: one new home section (`#tools`) in `repositories/anton-abyzov/persi-site`, with an animated example run (Chrome, Higgsfield, draft, decision card), four cards of what ships, official logos, English copy in `tools.*` message keys, tests, headless checks, review, merge, deploy and a live check.

Out: the header nav entry (the site thread adds it), other locales (increment 1782), the hero, any change to the app.

## Acceptance Criteria

- [x] AC-01: The home page renders `<section class="tools" id="tools">` with an `h2`, between `.story` and the pricing band, with all copy from `tools.*` keys in `src/i18n/messages.ts`.
- [x] AC-02: Every claim matches the app on `origin/main`: Chrome extension in the signed-in profile with sign-in hand-off; computer use on macOS only, per-app approval; iPhone through iPhone Mirroring on a Mac with Apple's limits, plus iOS Simulators and Android Emulators; the seven catalog MCP servers on the user's own accounts and credits. No Windows or Linux computer use, no iPhone app, no CarPlay, no resale wording.
- [x] AC-03: The example run is labeled as example data, plays once when it scrolls into view (transform and opacity only, under 5 seconds), has a Replay control, and shows its finished state with calm mode, reduced motion or no JavaScript.
- [x] AC-04: Logos are the vendors' own files, unchanged, pinned by sha256 in `tests/tools.sha256.json`; `tools.css` uses only existing `--wv-*` and `--persi-ui-*` tokens, no hex or `rgba()`, no filter.
- [x] AC-05: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, the three check scripts and the export build pass; headless screenshots at 390, 768 and 1440 in both themes show no horizontal overflow.
- [x] AC-06: Reviewed by Gemini 4 Neon (Copilot, else Antigravity), findings verified and fixed, PR merged on green CI, deployed, and the live page shows the section.

## Approach

New files: `src/home/ToolsBand.tsx` (server component plus one small inline script with an IntersectionObserver, no GSAP), `src/home/tools.css` (imported by the component), `public/home/tools/*` (logos), `tests/tools.test.ts`, `tests/tools.sha256.json`. Shared edits: one import and one JSX line in `src/views/HomeStory.tsx`, a `tools.*` block at the end of the English catalog in `src/i18n/messages.ts`, one regex in `tests/site.test.ts:288`.

The un-animated CSS is the finished state. The reveal keyframes apply only under `.motion:not(.calm)` and a class the script sets, because `design.css` removes all animation under reduced motion.

Rejected: a pinned scroll scene (the site thread owns the stage and its gates); logos in `public/home/assets/logos` (wiped by the design sync, and under a running audit).

Risks: rebase against `nav-artifacts-polish` in `HomeStory.tsx`, `messages.ts` and `tests/site.test.ts`. The live Web Store listing still carries the old product name, so the copy does not name or link it.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Placement before the pricing band, no nav edit, English only (agreed with the site thread).
- D-02 "On all machines" is shown as: Chrome on another paired machine after Allow there; computer use on the Mac the thread runs on. The app has no Windows or Linux computer use.
- D-03 Higgsfield station is described by capability (images and video on the user's credits); no Higgsfield tool names, since none are verified.
### Open
- none

## Tasks

### T-01 Build the section
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/persi-site/src/home/ToolsBand.tsx, repositories/anton-abyzov/persi-site/src/home/tools.css, repositories/anton-abyzov/persi-site/src/views/HomeStory.tsx, repositories/anton-abyzov/persi-site/src/i18n/messages.ts, repositories/anton-abyzov/persi-site/public/home/tools, repositories/anton-abyzov/persi-site/tests/tools.test.ts, repositories/anton-abyzov/persi-site/tests/tools.sha256.json, repositories/anton-abyzov/persi-site/tests/site.test.ts | Test: npm --prefix /Users/anton/.specwithcode/m4/scratch/2026-12-11-persi-tools/persi-site test

### T-02 Headless checks at 390, 768 and 1440
- AC: AC-05 | Files: .specweave/increments/1787-persi-site-tools-section/reports | Test: npm --prefix /Users/anton/.specwithcode/m4/scratch/2026-12-11-persi-tools/persi-site run typecheck

### T-03 Review, merge, deploy, verify live
- AC: AC-06 | Files: .specweave/increments/1787-persi-site-tools-section/reports | Test: curl -sf https://persi.dev/ | grep -q 'id="tools"'
