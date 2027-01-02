# New Year mode: snowflakes setting and realistic settled snow

Follow-up to 2004 (closed), which built the `new-year` mod and the winter scene in PR 1971.

## Problem

New Year mode always drops snowflakes over the whole window. The owner wants to choose: flakes off by default, on with a setting, and never over the composer. The snow settled on the coordinator's input is a flat drawn wave with an outline and does not look like snow. On m4, m3 and m1 macOS Reduce Motion is on, which hides falling snow, and nothing in the app says so.

## Scope

In: a setting for falling snowflakes on the New Year mode card in Settings > Mods, off by default; a line on that card when this device keeps the flakes hidden; settled snow redrawn to look real; flakes kept off every composer; local demo recordings of Persi with New Year mode.

Out: a second mod; any change to the `new-year` mod's own files; the season dates; native iOS and Android apps; merging, releasing, uploading or posting anything.

## Acceptance Criteria

- [ ] AC-01: With New Year mode on and the setting never touched, no snowflakes fall. The hat, the settled snow, the lights and the countdown show as before.
- [ ] AC-02: The New Year mode card in Settings > Mods has a "Falling snowflakes" switch while the mod runs. Turning it on starts the flakes in every open window of that browser or app, turning it off removes them, and the choice survives a reload.
- [ ] AC-03: With flakes on, none is drawn over a composer (the input, its settled snow and the row of controls under it), in coordinator and ordinary chats, on desktop and phone widths, at rest. While a composer is resized or scrolled, on a switch between chats, or when a style sheet change alone moves it, it is uncovered for one frame at most. A change to the page's content leaves no uncovered frame.
- [ ] AC-04: Settled snow looks like real snow (uneven depth, shading, grain) in light and dark themes and at phone width. It does not depend on the setting, takes no clicks and changes no layout.
- [ ] AC-05: Reduce Motion still hides falling flakes. If the setting is on while Reduce Motion, a modest machine or slow frames keep them away, the card says so and why.
- [ ] AC-06: Local recordings show Persi, turning on New Year mode, the settled snow, and the snowflakes setting off and on, using made-up data only, with no private name, thread, account or machine in any frame.
- [ ] AC-07: One full, easy-to-follow local video shows how a person enables a mod: Settings > Mods, a mod that is bundled but not on, reviewing its access, approving it, seeing it run, and opening it. It shows the real interface and makes no popularity claim.
- [ ] AC-08: A raw full-screen recording of the clean demo is kept as the source, and an edited cut of it with voice, captions, music and sound effects is saved beside it. Voice comes from access that already exists at no extra charge, only the demo script is sent to it, and every sound is one we have the rights to.

## Approach

**Setting.** The app draws the scene, so the app holds the setting: one local-storage value read through `useLocalStorage`, which already keeps open windows of one browser in step. The mod is not edited, because an edited mod is paused until a person approves it again.

**Composer.** The snow layer is cut out around every composer. Every composer registers itself, whatever it shows, so agent chats and a chat with only a question are covered too. The cut is measured when the page's content changes (before that frame paints), or when something around a composer changes size, scrolls, switches chats, animates, or moves via a style sheet alone (at most one frame later). Rejected: a 500 ms poll (up to 468 ms uncovered, with flakes over the box) and measuring every frame (40 ms of work a second at idle, against 0.3). Rejected: an opaque ground under the composer, because a chat's composer floats over the messages and the ground would hide them.

**Settled snow.** A tileable picture drawn by a script in the repository from a lit height field, one for light and one for dark. No new dependency and no third-party art. Rejected: SVG lighting filters as a background, which browsers rasterize differently.

**Notice.** The card runs the same `decideSnow` check as the scene (reacting to reduced-motion, viewport-width, and the scene's shared slow-stop state), so both reflect the same reasons when flakes stay hidden.

**Recordings.** Recorded headless from the PR branch in a private demo instance with its own empty data folder, edited locally with installed tools.

## Decisions

### Asked
- D-01 Default for falling flakes? → off (owner, December 25, 2026).
- D-02 Merge when green? → no. Open the PR and stop before the merge, because the app releases `main` by itself (owner).
### Defaulted (change any before sw-do)
- D-03 Where the choice is kept → per browser or app window profile, like the suggestion's dismissal, not per account (reversible).
- D-04 Lights on the input twinkle only while flakes fall → unchanged from 2004, so the default look holds still (reversible).
- D-05 Recordings stay out of git → files on m4, paths in the report.
### Open
- none

## Tasks

### T-01 Snowflakes setting, composer and notice
- AC: AC-01, AC-02, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/mods/scenes/, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorComposer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/SecretRequestCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StarterMods.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/newYear/, repositories/anton-abyzov/specwithcode/docs/studio/mods.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/mods/scenes apps/web/src/i18n/i18n.test.ts

### T-02 Realistic settled snow
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/mods/scenes/winter.css, repositories/anton-abyzov/specwithcode/apps/web/src/mods/scenes/settled-snow-light.webp, repositories/anton-abyzov/specwithcode/apps/web/src/mods/scenes/settled-snow-dark.webp, repositories/anton-abyzov/specwithcode/scripts/studio-mods/draw-settled-snow.mjs | Test: cd repositories/anton-abyzov/specwithcode && node scripts/studio-mods/verify-new-year.mjs

### T-03 Headless evidence
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-mods/verify-new-year.mjs, .specweave/increments/2053-new-year-snowflakes-setting/reports/ | Test: cd repositories/anton-abyzov/specwithcode && node scripts/studio-mods/verify-new-year.mjs

### T-04 Local demo recordings, full-screen raw and edited cut
- AC: AC-06, AC-08 | Files: .specweave/increments/2053-new-year-snowflakes-setting/reports/recordings.md | Test: test -s .specweave/increments/2053-new-year-snowflakes-setting/reports/recordings.md

### T-05 How to enable a mod, full video
- AC: AC-07 | Files: .specweave/increments/2053-new-year-snowflakes-setting/reports/mod-guide-video.md | Test: test -s .specweave/increments/2053-new-year-snowflakes-setting/reports/mod-guide-video.md
