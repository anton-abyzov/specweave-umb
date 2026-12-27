# Holiday Hearth: an installable fireplace that follows Christmas, New Year and Orthodox Christmas

## Problem

On December 25, 2026 Anton shared `https://claude.ai/artifact/SxzBiSFMcZqbRQqtQXDb9J` and asked for something better that people can install, posted to his social accounts, and still right at New Year and at Orthodox Christmas.

What the link is (opened in the signed-in Chrome on m4, December 25, 2026): "Cozy Christmas fireplace", a Claude artifact made by an Anthropic staff member. A rendered room with a fireplace; the fire burns down over about an hour, a click on the logs feeds it, a click on the mantel changes the decoration. It has no notion of the date, no sound control visible, and the only way to keep it is Duplicate inside a Claude account. A signed-out fetch returns an empty shell.

Persi has nothing seasonal to share, and nothing a person can install in two taps without an account.

## Scope

In: Holiday Hearth, a static installable web app (PWA) served at `https://persi.dev/hearth/`, with our own code, art, text and sound; a date engine that follows the viewer's local clock through Christmas, New Year, Orthodox Christmas and the rest of the year; headless checks with a simulated clock; a short capture of the real app for posts; posts on Anton's accounts where the item fits.

Out: copying the source's assets, wording or look; accounts, sign-in, analytics or any network call after load; native store apps; replies, DMs, paid promotion, new social accounts; changes to other persi.dev pages.

## Acceptance Criteria

- [x] AC-01: `https://persi.dev/hearth/` answers 200 signed out, and Chromium reports the page installable (manifest, icons, service worker, no installability errors). After one visit it loads with the network off.
- [x] AC-02: The date comes from the viewer's local clock. Each of these shows its own state: December 1 to 23 (days to Christmas), December 24, December 25, December 26 to 30 (days to New Year), December 31 (live countdown), January 1 (new year number), January 2 to 5, January 6 (Orthodox Christmas Eve), January 7 (Orthodox Christmas), January 8 to 14, and the rest of the year (days to the next Christmas). The year is never hard-coded: the next December behaves the same.
- [x] AC-03: An open page crosses midnight by itself: at 23:59:59 on December 31 it counts down, at 00:00:00 it shows the new year and fireworks with no reload.
- [x] AC-04: A tap on the hearth adds a log and the fire grows; left alone the fire burns down and the room dims; the state survives a reload. A tap on the mantel changes the lights. Sound is off until the viewer turns it on.
- [x] AC-05: A link with `to` and `from` names shows a personal greeting; the names are shown as plain text and capped in length.
- [x] AC-06: Works at phone and desktop sizes, has a pause switch that stills the flame, snow and fireworks and is remembered, works the same with the system's Reduce motion on, and logs no console error and no request to another origin.
- [x] AC-07: Every asset is ours or licensed for this use, and `NOTICE.txt` in the app folder says where each came from.
- [x] AC-08: persi-site CI is green with the app in it, and the other pages are unchanged.
- [ ] AC-09: Posts are live on the networks where the item fits, each opened after publishing with its link and media confirmed; skipped networks have a reason.

## Approach

1. Art: two stylized (storybook, not photoreal) room plates from the Higgsfield MCP, landscape and portrait, with an unlit hearth. Everything that moves is code: a WebGL flame, embers, string lights, window snow, a star, fireworks. A distinct illustrated look, so nothing resembles the source's render.
2. `public/hearth/season.js`: one pure function from a `Date` to a season state, read with local getters only. Unit-tested in `tests/hearth-season.test.ts`.
3. `public/hearth/app.js` and friends: scene, fire state in `localStorage`, lights, greeting, language (en, ru, uk, es, de, fr), install prompt, share link. `?now=` sets a simulated clock for checks and capture.
4. Sound is synthesized in the browser (crackle, and music-box versions of public-domain carols), so there is no recording to license.
5. PWA: `manifest.webmanifest` scoped to `/hearth/`, `sw.js` with a versioned precache, icons drawn as SVG and rasterized.
6. persi-site: a rewrite so `/hearth/` serves the static file under `next start` and Vercel, a sitemap entry, and the existing site checks kept green. The site's CSP stays as it is: all files are same-origin.
7. Checks: a Playwright script, headless, with the clock and time zone set, at phone and desktop sizes, paused and playing, system reduced motion on; screenshots and a JSON result in `reports/`.
8. Posts: a capture of the real app with its own synthesized sound; routing and accounts from the social-media-posting skill.

Rejected: a Claude artifact of our own (needs a Claude account to keep, the thing Anton wants to beat); a native app (store review takes days); photoreal generated plates (closer to the source's look, and they raise the platforms' realistic-AI labelling question for a capture).

Risks: a production deploy of persi.dev carries whatever else is on `main`; generated plates need their hearth and window found by eye, so the overlay coordinates are checked in screenshots.

## Decisions

### Asked
- none (Anton's message orders the build and the posts)
### Defaulted (change any before sw-do)
- D-01 Install form: an installable web app at `persi.dev/hearth/` (Add to Home Screen on phones, Install on desktop Chrome and Edge, Add to Dock in Safari).
- D-02 The season runs December 1 to January 14 (Old New Year); outside it the hearth still works and counts down to Christmas.
- D-03 January 7 is named "Orthodox Christmas" with no country attached.
- D-05 Motion follows the hearth's own pause switch, not the system's Reduce motion setting. persi.dev has a standing rule (December 12, 2026, `tests/motion-always.test.ts`) that nothing it serves reads that setting; the first draft did and failed that test.
- D-06 Art: the two 2K plates from the first Higgsfield run are the draft. No further generation until Anton confirms the draft (his rule of December 25, 2026).
- D-07 Posts wait for Anton's separate yes (same message); the launch order in the first brief no longer covers them.
- D-04 Hosted inside persi-site instead of a new project, so there is no new domain, account or DNS record.
- D-06 Anton, December 25, 2026: keep the two 2K room plates as final (no more credits) and post with the drafted copy and the real-app capture. Posts say the app installs on phone, Mac or Windows. X, Threads and YouTube Shorts went out the same day; the rest are spread to December 28.

### Open
- none

## Tasks

### T-01 Season engine with unit tests
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/persi-site/public/hearth/season.js, repositories/anton-abyzov/persi-site/tests/hearth-season.test.ts | Test: npx vitest run tests/hearth-season.test.ts

### T-02 Art, icons and notices
- AC: AC-07 | Files: repositories/anton-abyzov/persi-site/public/hearth/art, repositories/anton-abyzov/persi-site/public/hearth/icons, repositories/anton-abyzov/persi-site/public/hearth/NOTICE.txt | Test: every file under public/hearth is listed in NOTICE.txt (tests/hearth-app.test.ts)

### T-03 The app: scene, fire, lights, sound, greeting, languages, install
- AC: AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/persi-site/public/hearth, repositories/anton-abyzov/persi-site/tests/hearth-app.test.ts | Test: npx vitest run tests/hearth-app.test.ts

### T-04 Serve it from persi-site
- AC: AC-01, AC-08 | Files: repositories/anton-abyzov/persi-site/next.config.ts, repositories/anton-abyzov/persi-site/src/app/sitemap.ts, repositories/anton-abyzov/persi-site/scripts, repositories/anton-abyzov/persi-site/tests | Test: npm run typecheck && npm run lint && npm test && npm run build

### T-05 Headless matrix with a simulated clock
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/persi-site/scripts/check-hearth.mjs, .specweave/increments/2040-holiday-hearth-installable-fireplace/reports | Test: node scripts/check-hearth.mjs against the built site; results and screenshots in reports/

### T-06 Ship and check the live install path signed out
- AC: AC-01, AC-08 | Files: .specweave/increments/2040-holiday-hearth-installable-fireplace/reports | Test: node scripts/check-hearth.mjs --base https://persi.dev

### T-07 Capture, posts and post checks
- AC: AC-09 | Files: .specweave/increments/2040-holiday-hearth-installable-fireplace/reports | Test: each published post opened headless, signed out; link and media confirmed in reports/posts.md
