# 1627 live check: Persi Mods catalog on verified-skill.com

Checked December 28, 2026, 04:59 UTC, headless (curl and headless Chrome).

## Release

- Source: vskill-platform `main` at `b3d3af941c609585b45ab648e1652c45d2417b56` (squash merge of pull request #230, head `f42f415b11db90f57e100e5a2c67c22427b2d9e9`).
- Command: `npm run release` in `repositories/anton-abyzov/vskill-platform`, run through the machine's heavy-check gate.
- Worker `verified-skill-com`: version `2d291a6b-0106-434c-9faf-2c16894ba95f` at 100 % of traffic, deployed 04:56 UTC. Previous version `91e8c100-ac04-4837-9d45-586cb800a3ed`.
- Rollback: `npx wrangler rollback 91e8c100-ac04-4837-9d45-586cb800a3ed -y`.
- No database migration and no dependency change since the previous live commit `208f9899614c`.
- The 90-second error gate and the queue-health smoke passed.
- The last step, the cache warm, returned `cache-warm HTTP 503: `. The release script does not fail on it. Not investigated.

## Live pages

| URL | Status | Size |
|---|---|---|
| `https://verified-skill.com/mods` | 200 | 72,496 B |
| `https://verified-skill.com/mods/quota-gauge` | 200 | 120,779 B |
| `https://verified-skill.com/mods/pr-radar` | 200 | 109,711 B |
| `https://verified-skill.com/api/v1/mods` | 200 | 11,149 B |
| `https://verified-skill.com/api/v1/mods/quota-gauge` | 200 | 5,767 B |

- `GET /api/v1/mods` lists 21 mods (the task requires 15 or more): ac-trace-lint, artifact-shelf, blocked-tasks, branch-hygiene, checks-watch, fleet-board, focus-timer, headroom, increment-progress, increment-standup, morning-brief, needs-me, new-year, pr-radar, project-pulse, quota-gauge, quota-trend, ready-to-close, reset-countdown, stale-sessions, verify-watch.
- The sitemap holds 22 `/mods` addresses (the list and 21 detail pages). `llms.txt` mentions mods.

## Install button

On `/mods`, `/mods/quota-gauge`, `/mods/pr-radar` and both API responses:

- "Install in Persi": 0 occurrences.
- `install-mod` (the `studio://install-mod` link): 0 occurrences.
- "SpecWithCode": 0 occurrences.

The detail page shows the hand-copy note instead, starting "If this mod is already under "Persi starters" in Settings > Mods, approve it there" and ending "nothing runs until you approve".

## Evidence

Folder `/Users/anton/.specwithcode/m4/evidence/1627-mods-catalog/2026-12-28`:

- `release.log`
- `live-mods.png`
- `live-mods-quota-gauge.png`
- `page_mods.out`, `page_mods_quota-gauge.out`, `page_mods_pr-radar.out`, `page_api_v1_mods.out`, `page_api_v1_mods_quota-gauge.out`

## Reviews

Gemini 4 Neon, five rounds on pull request #230. Round 5: ship at `f42f415b11db90f57e100e5a2c67c22427b2d9e9`, one low test-only finding left open (`src/app/mods/__tests__/page.test.tsx:46`, an unchecked `indexOf` end bound).

## December 28, 2026: install button release (PR #265)

Released `1c3200787fbf5ff60393f3b33b26f3e259c26f4d` (pull request #265, "1627: Install in Persi button on mod pages") with `npm run release -- --sha 1c3200787fbf5ff60393f3b33b26f3e259c26f4d` through the M5 heavy-check gate. The release ran from 19:42 to 19:46 EST and exited 0.

- New Worker version: `1f2e99f0-0aa5-4aac-ac04-e7f585e56e99`, at 100% of traffic (`npx wrangler deployments status --name verified-skill-com`, created 2026-12-29T00:44:04Z).
- Previous version, the rollback target: `2d291a6b-0106-434c-9faf-2c16894ba95f`, built from `b3d3af941c60`. Rollback: `npx wrangler rollback 2d291a6b-0106-434c-9faf-2c16894ba95f -y`.
- CI gate: unit tests passed on `1c3200787fbf` itself (run 52411023369).
- No migration change and no dependency change mixed with app changes since `b3d3af941c60`. `--migrate` was not passed.
- Error baseline before deploy: 867 events in 60 s, 1 failed invocation, 2 `connection-terminated`.
- Post-deploy gate: `deploy error gate: PASS`, 1288 events in 90 s from the new version, 0 responses >= 500, 0 failed invocations, 3 `connection-terminated` (limit 18). Queue-health smoke ok.
- Cache warm: `cache-warm HTTP 200`, every part "ok", 30,269 ms.
- Warnings in the log, none from a gate: three `npm warn deprecated` lines (`node-domexception@1.0.0`, `glob@10.5.0`, `glob@10.3.3`), the Prisma `package.json#prisma` deprecation notice (twice) and `WARN workerd compatibility_date: 2025-04-01`.

### Live check (19:47 EST, curl and headless Chromium)

| Check | Result |
|---|---|
| `/mods`, `/mods/quota-gauge`, `/mods/pr-radar`, `/api/v1/mods`, `/api/v1/mods/quota-gauge` return 200 | 5 of 5 |
| `/mods/<slug>` returns 200 (slugs from `/api/v1/mods`) | 21 of 21 |
| Exactly one `<a href="studio://install-mod?slug=<slug>&amp;sha256=<sha256>">` whose sha256 equals the API's | 21 of 21 |
| Button text "Install in Persi" | 21 of 21 |
| Sentence ending "version 1.3.49 or newer." | 21 of 21 |
| Pages containing "SpecWithCode" | 0 of 21 |
| `studio://` on the `/mods` list | 0 occurrences |

- Each page's HTML holds the string `studio://` twice: the one anchor, and the same link (same slug and sha256, written with `\u0026`) inside the React data payload at the end of the page. The payload copy is not a second link; headless Chromium finds 1 `a[href^="studio://"]` on `/mods/quota-gauge` and on `/mods/pr-radar`.
- No stale page: all 21 passed on the first request, so no cache-busting retry was needed. The mod pages answer `cache-control: private, no-cache, no-store, max-age=0, must-revalidate`; the two API routes answer `public, max-age=300, s-maxage=3600`.
- Before the release (18:49 EST) the same script found 0 of 21 pages with the link, the button or the note.
- The button was not clicked and the install link was not followed.

### Evidence

Folder `/Users/anton/.specwithcode/m4/evidence/1627-mods-catalog/2026-12-28`:

- `release-2.log` (full release output), `release-2.exit` (0), `release-2-gate-wait-1.log` (a first 100 s wait for the gate that gave up without running anything)
- `live-check.py`, `live-check-after-release.json`, `live-check-after-release.txt`, `live-check-before-release.json`
- `api-v1-mods-after-release.json`, `api-v1-mods-before-release.json`
- `live-quota-gauge.html`, `live-pr-radar.html`
- `live-button-quota-gauge.png`, `live-button-pr-radar.png`, `live-shots.cjs`, `live-shots.json`
