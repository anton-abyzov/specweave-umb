<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=repositories/anton-abyzov/persi-site base=f8b92ce07db84dbf5507759fa81007350d7279d9 head=db8e0aa32205bfdea463fa5d8275b0bc7a0c9fab at=2026-12-11T00:05:00.173Z -->
# Review: 1765-persi-dev-home-owner-review (PR #12 SI hero, clean copy, Acme store panels, wave 3 round 1)
Verdict: ship · risk: low · 10 files · 3 findings (0 blocking, 3 follow-up)
Reviewer context: new session (Gemini 4 Neon reviewing Claude Fable 5.2 · anton-abyzov/persi-site PR #12 · branch `si-hero-copy` · head `db8e0aa32205bfdea463fa5d8275b0bc7a0c9fab` · base `f8b92ce`)

## Blocking findings

None.

## Non-blocking findings (follow-up)

### [medium] [NON-BLOCKING] src/home/cards/cards.css:86 Mobile Threads panel leaves 1 px margin at 390x844 and clips 31 px at 390x720 after Run now fires
Moving `.cardlayer[data-cards-of="assistant"][data-depth="front"]` under `@media (max-width: 759px)` from `--y: 67vh` to `--y: 74vh` keeps it clear of the simplified `AgendaCard`, and before the tap (`u=70`, 3 threads) `ThreadsCard` ends at `y=814px` on `390x844`. Once the tap fires (`u>=90`, `ac-thread--new.is-on`, 4 threads), `ThreadsCard` extends to `y=843px` (`1px` from the bottom edge of `390x844`, 0 px clipped on the gate viewport). On a shorter phone viewport such as `390x720` (common with a mobile browser address bar), `ThreadsCard` reaches `y=751px`, clipping 31 px off the bottom and cutting into the `"Tests and CI"` row.

Fix: Nudge both mobile assistant layers slightly higher (for example, back `--y: 53vh` and front `--y: 69vh`) or bound `--y` with `min()` so both cards clear the copy and keep bottom breathing room once the fourth thread appears.

### [medium] [NON-BLOCKING] src/home/design.css:335,397 Hero motion prompt overlaps the star sphere by 36 px in calm-os at 1440x900
Adding `.si-pill` above `<h1>` and lengthening `.lead` to two sentences increases hero `.copy` height at `top: 12.5vh`. In full motion at `1440x900`, `.foot` ends at `y=539px` (2 px above the star sphere at `541px`). Under OS reduced motion with no saved choice (`calm-os`, `src/home/home.css:80-81`), `.motion-prompt` sits at `y=529..577px`, overlapping the top of the star sphere by 36 px (verified in headless Chrome captures in both dark and light themes). Text stays legible and passes contrast (`h1` `SI` at 77.4 px bold measures `4.46:1` in light `calm-os`, above the `3.0:1` large-text threshold), so this is non-blocking.

Fix: Move `.motion .beat--hero .copy` up slightly (around `top: 10vh` on desktop) or tighten `.motion-prompt` top margin in `.calm-os .beat--hero` so the prompt stays clear of the sphere rim.

### [low] [NON-BLOCKING] tests/footer.test.ts:183-184 SI wording scan skips .ts card data files and compare markdown pages
`cards` filters `src/home/cards` with `.filter((f) => f.endsWith(".tsx"))`, which skips `src/home/cards/handoff-drive.ts` and `src/home/cards/scene-drive.ts` where the rendered panel copy for `HandoffCard` and `SceneCards` lives. `sources` also omits `src/content/compare/*.md`. A repo-wide grep confirms zero wording violations exist in `src/` today, so this is a regression-guard gap only.

Fix: Match `/\.tsx?$/` under `src/home/cards` and include `src/content/compare/*.md` in `sources`.

## Verification summary

- **Hero copy, styling, accessibility, and contrast**: Checked `src/home/design.json:484-499`, `src/views/HomeStory.tsx:100-114`, and `src/home/design.css:335-338`, plus live ARIA snapshot and rendered pixel contrast in headless Chrome against the built app. The pill renders as `<p class="si-pill">` (not a heading) above `<h1>`, with gold `--persi-ui-accent-ink` (`#7a5800` light, `#ffd15c` dark), `skewX(-14deg)` gold rule, uppercase label, and chip surface backing. Accessible `<h1>` text is verbatim `"One SI for your day and your code"`, `.lead` and `.foot` (`"Apple silicon, macOS 13 or later. Say PUR-see."`) match verbatim. Measured rendered contrast: full dark 1440 (`9.38:1` pill `SI`, `9.70:1` label, `9.69:1` h1 `SI`), full light 1440 (`5.64:1`, `8.44:1`, `4.78:1`), full dark 390 (`9.38:1`, `9.70:1`, `10.36:1`), full light 390 (`5.67:1`, `8.44:1`, `5.32:1`), calm-os light 1440 (`5.63:1`, `8.37:1`, `4.46:1`), no-JS dark and light pass AA with `overflowX: 0`.
- **Wording rule and old-name removal**: Audited all of `src/` for banned SI phrasing (`superintelligence`, `personal super intelligence`, `smarter than`, `more intelligent than`, `outsmart`) and user-visible `SpecWithCode` or `formerly`. Zero violations remain in visible home copy or shared UI; `"from the makers of SpecWeave"` stays intact; `tests/footer.test.ts:181-206` enforces both rules with real assertions.
- **Hand-off step 3**: Verified `"Codex continues in the same project, on the same machine"` in `src/home/design.json:913`, `src/home/reference.html:7`, `tests/site.test.ts:310-311`, and visual inspection of `handover-step3-1440.png`.
- **App panels**: Verified `ThreadsCard` (`src/home/cards/AppCards.tsx:88-92,111`), `HandoffCard` (`src/home/cards/handoff-drive.ts:67-76`, goal typing duration `1430ms < planAt 1500ms`), and `AgendaCard` (`src/home/cards/AppCards.tsx:75-81`) across code, author screenshots (`assistant-1440.png`, `assistant-390.png`, `coordinator-1440.png`, `coordinator-390.png`), and headless Chrome probes across `u=40..160`, calm, and no-JS modes. Provider logos in `public/home/assets/logos/` are unchanged official SVGs and no text implies token resale.
- **Generated files sync**: Executed the exact logic of `scripts/sync-home-design.mjs` in memory against `/Users/anton/.specwithcode/m4/evidence/persi-brand/home-layout/prototype` (read-only). Output matched `src/home/design.json`, `src/home/reference.html`, `src/home/design.css`, and `src/home/engine.js` byte-for-byte.
- **Gates evidence**: Reviewed `/Users/anton/.specwithcode/m4/scratch/2026-12-10-persi-wave3/gates/GATES.md` ("All gates pass.") and visually inspected all 11 wave 3 screenshots alongside the 3 approved hero mockups.

Nits: `visible()` in `tests/footer.test.ts:139` strips HTML attributes so `alt` or `aria-label` leaks of `SpecWithCode` or `formerly` would not be caught (none exist today); `src/home/design.json:3,5` retain unused prototype `description` and `footer.tagline` strings (overridden by `SITE_DESCRIPTION` and `SITE_TAGLINE`).
