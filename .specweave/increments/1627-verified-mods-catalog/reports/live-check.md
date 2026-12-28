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
