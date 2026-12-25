---
title: Persi logo audit, December 11, 2026
increment: 1783-persi-skill-studio-logo
---

# Persi logo audit

The current Persi logo is a purple tile with a ">_" prompt, an orbit ring and a gold planet. The source is persi-site `origin/main`: `public/brand/*` and `public/icons/*`. The old logo is a flat blue tile with a ">=" glyph (SVG path `M318.38`, colors `#6E7DFF` to `#4A58E8`).

Raw audit with path:line for every item: `~/.specwithcode/m4/scratch/2026-12-11-persi-logo/audit.json`.

Status values:
- **Fixed**: changed in a pull request (the PR is named).
- **OK**: already current.
- **Not fixed**: left on purpose, with the reason.
- **Anton**: outside the repositories; only Anton can change it.

## spec-weave.com (repository `specweave`)

| Location | Was | Now | Status |
|---|---|---|---|
| `docs-site/static/favicon.ico`, `favicon-16/32/48x48.png` | old ">=" tile | Persi app icon (from `icon-512.png`) | Fixed, PR #2372 |
| `apple-touch-icon.png`, `img/favicon-192x192.png`, `img/favicon-512x512.png`, `site.webmanifest` | old tile | Persi app icon | Fixed, PR #2372 |
| Favicon cache key `?v=` (config, manifest, README, Connect return page) | `b76c9289` | `8e026b3c` | Fixed, PR #2372 |
| `img/logo.svg`, `img/logo-dark.svg` (JSON-LD logo, README header, blog author) | old tile, titled "Persi" | byte copies of `mark-header-light.svg` and `mark-header-dark.svg` | Fixed, PR #2372 |
| `img/studio/specwithcode-icon.png` (home Family card, /code, /code/download, /code/get) | old tile | `img/studio/persi-icon.png`, a copy of `app-icon-256.png` | Fixed, PR #2372 |
| `img/studio/og-specwithcode.jpg` (share image for /code pages and 7 compare pages) | old tile and the name "SpecWithCode" | `og-persi.jpg` with the current mark and "Persi" | Fixed, PR #2372 |
| `scripts/brand/*` masters and `export-icons.py` | drew the old glyph | Persi masters; reruns reproduce the new files | Fixed, PR #2372 |
| `contrib/subscription-switch/public/mark.svg`, `src/dashboard/client/index.html` favicon | old tile | current mark | Fixed, PR #2372 |
| `design/weave` `--wv-brand-tile` | `#5c6af3` | `#5e3fb6` (middle stop of the Persi tile) | Fixed, PR #2372 |
| `img/studio/code-window-*` screenshot (Studio page, home hero, pricing, Family card crop) | old icon and "SpecWithCode" in the sidebar | recaptured from released Persi 1.1.75: `code-window-20261211-*` | Fixed, PR #2375 |
| `img/og-weave.jpg`, `img/v3/og.jpg` | SpecWeave brand | unchanged | OK (SpecWeave) |
| `static/video/tutorials/join-a-mac.jpg` and `thumbs/join-a-mac.jpg` | old icon in a tutorial poster | needs a new recording | Kept: it is a frame of the legacy video, which Anton's tutorial exception keeps; the live page shows the earlier-name note (checked December 24, 2026) |
| `static/video/promo/specwithcode-promo-poster*.jpg` | old icon | no page uses them | Not fixed: unused files |
| `vskill-platform` `src/app/weave.css` brand tile | `#5c6af3` | should take the new `weave.css` and checksum | Not fixed: follow-up copy |

## Persi app (repository `specwithcode`)

| Location | Was | Now | Status |
|---|---|---|---|
| `assets/prod/*` (macOS, Windows, Linux, iOS, universal), iOS AppIcon, Android launcher, Chrome extension icons, README lockups | current | unchanged | OK |
| Production favicons | persi.dev "/si" tab tile | unchanged | OK |
| `apps/web/src/components/StudioWordmark.tsx`, `apps/mobile/src/components/StudioWordmark.tsx` (in-app timeline mark) | old ">=" | current mark | Fixed, PR #1537 |
| `apps/desktop/resources/dmg/dmg-background-latest.svg` and `-nightly.svg` | old tile beside the wordmark | current mark | Fixed, PR #1537 |
| `assets/prod/logo.svg`, `logo-small.svg` | old | current | Fixed, PR #1537 |
| `apps/marketing/src/assets/icon.webp` (og:image and download icon) | old blue tile | Persi icon | Fixed, PR #1537 |
| `apps/mobile/assets/widget/StudioMark.svg`, Android `agent_activity_mark.xml` | old | current silhouette | Fixed, PR #1537 |
| Chrome Web Store promo sources and 7 PNGs | old icon, name "SpecWithCode" | Persi | Fixed, PR #1537 (upload: Anton) |
| `apps/chrome-extension/src/popup.css` accent | `#4a58e8` | `#6d4fb5`, dark `#a88cf6` | Fixed, PR #1537 |
| `apps/web/public/studio-mark.svg` | old, unused | deleted | Fixed, PR #1537 |
| `scripts/studio-brand-audit.mjs` | asserted the old path | asserts the new mark | Fixed, PR #1537 |
| `assets/dev/*`, `assets/nightly/*` (dev and nightly app, mobile and web icons) | old blue tile | Persi dev and nightly art | Fixed by increment 1799 (persi PRs #1563 and #1564, December 11): same Persi emblem as production, with DEV and NIGHTLY bands |
| `assets/brand/specwithcode-mark*.svg` | old masters for the locked generator | | Not fixed: same as above |
| `apps/marketing/src/assets/icon-nightly.webp` | old | not used by any page | Not fixed: unused |
| `scripts/mobile-showcase-environment.ts:103` | inline old mark titled "SpecWithCode" | App Store screenshot staging | Fixed, persi PR #1914 |
| GitHub social preview of `anton-abyzov/specwithcode` | not in the repo | | Anton |

## verified-skill.com, vskill, anymodel and READMEs

| Location | Finding | Status |
|---|---|---|
| `vskill-platform` (verified-skill.com) | No Persi icon anywhere. Six places say "SpecWithCode" in text (nav and footer, home, ecosystem card, watch page, learn paths, team usage). | OK for the logo. Text: follow-up |
| `vskill` Skill Studio UI and README | No Persi icon. Two UI strings say "SpecWithCode". | OK for the logo. Text: follow-up |
| `specweave` README | Header logo is `img/logo.svg`, now the Persi mark. One text mention says "SpecWithCode". | Logo fixed, PR #2372. Text: follow-up |
| `anymodel` README | No icon. Three text mentions say "SpecWithCode". | Text: follow-up |
| vskill and verified-skill own logos (orange bell, `skill-studio-logo.png`) | Their own brands | OK |

## Outside the repositories (for Anton, not changed)

| Place | What to check |
|---|---|
| Chrome Web Store listing "SpecWithCode Browser" | Rename to Persi Browser and upload the new promo PNGs from PR #1537 (`apps/chrome-extension/store/screenshots/`) |
| App Store listing (iOS) | The icon ships with the build (current); check that the screenshots do not show the old tile |
| Google Play listing | Feature graphic and screenshots |
| GitHub social preview images for `specwithcode`, `specweave` and `vskill` | Set in each repository's settings |
| X, Facebook, LinkedIn and YouTube avatars and banners for the app | Rename to Persi per the December 10 ruling; use `app-icon-256.png` or `icon-512.png` |
| npm package page for `specwithcode` | Renamed by the runbook (not before about December 24, 2026) |

## Store and profile check (December 24, 2026)

Checked live: the stores signed out, the social profiles in Anton's signed-in Chrome on M5.

| Place | Name | Logo | Result |
|---|---|---|---|
| App Store | Persi: AI Agents & Assistant | Persi mark, Persi screenshots | Done. "SpecWithCode" appears only in past version notes, which stay as history |
| Google Play | Persi: AI Agents & Assistant | Persi mark; 15 screenshots show Persi | Done |
| Chrome Web Store (`okoinngelinfjfkmkcnbgndapeiofgbb`) | Persi | Persi mark, Persi promo images | Done |
| YouTube `UCSghtqAPQL1YRmro2Bl1PXA` | Persi, `@usepersi` | Persi avatar and banner | Done. Takes `@getpersi` about January 1, 2027 (scheduled elsewhere). 8 old video titles stay until re-recorded (December 18 decision) |
| X `@getpersi` | Persi | Persi avatar and banner | Done |
| LinkedIn `company/146772223` | Persi | Persi logo and banner | Done. URL slug stays `specwithcode`: `getpersi` belongs to the spare December 6 page, whose tagline now has no old name |
| Facebook `getpersi` | Persi | Persi avatar and cover | Done |
| Instagram and Threads `@getpersi` | Persi | Persi picture | Done December 9 (no automated Instagram browsing since December 23) |
| TikTok | Persi | Persi picture | Handle still `@specwithcode`. TikTok's website refuses the change and has no account switcher. The app route over iPhone Mirroring was interrupted on December 24, because another agent was driving the M5 desktop |
| GitHub `anton-abyzov/persi` | Persi | persi.dev OG image | Done. `specweave` and `vskill` keep their own brands |
