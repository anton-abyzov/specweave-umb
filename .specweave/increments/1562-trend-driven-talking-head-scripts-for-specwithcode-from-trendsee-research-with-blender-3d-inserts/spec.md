# Trend-driven talking-head scripts for SpecWithCode from Trendsee research, with Blender 3D inserts

## Problem

The owner asked (November 28, 2026) for an analysis of what is trending in his niche on Trendsee (`app.trendsee.io`): AI coding agents, Claude Code, multi-model and dev-tool content, English accounts first, plus YouTube. He wants to know where the large audiences are and which formats work, and wants scripts he records himself on camera, with Blender 3D inserts. He does not want fully AI-made videos. Two plans already exist and must not be duplicated: 1561 (nine-item mascot series waiting for his approval) and 1554 (Blender provider mascots). He asked for GPT-6.2 Astra for the 3D design work, but Codex Astra runs have been stopping on `max_output_tokens`.

## Scope

**In:**
- Trend report from Trendsee (signed-in Chrome, SpecWithCode extension) and anonymous YouTube metadata (yt-dlp): top posts, accounts, formats, numbers, links.
- Talking-head scripts, owner on camera: hook, timed beats, exact lines, 3D or mascot inserts, Russian lines for Telegram variants.
- A video list that maps every new item to 1561 (V1 to V8, C1) and 1554 as new, overlap or merge.
- One Blender insert script with a rendered proof frame. One Astra pilot first; this thread does the work if it fails.

**Out:**
- Recording, rendering a full video, scheduling or posting. Nothing goes to Postiz, Blotato or any channel.
- Higgsfield spend (shared 1,000-credit mascot cap stays untouched here).
- Buying a Trendsee plan, pressing a profile refresh, or pressing any Codex "Use reset".
- Editing 1561 or 1554 files (owned by other threads).

## Acceptance Criteria

- [x] AC-01: `reports/trend-report.md` ranks the niche's top English posts and accounts from Trendsee and YouTube, each with link, numbers and source, names the formats that work and where the audience is, and states how the data was obtained and its limits (demo mode, Reels only, rate limits).
- [x] AC-02: `reports/scripts.md` has one talking-head script per planned item. Each has a hook, timed beats, the owner's exact lines, 3D or mascot inserts, the trend it rides (with link), and a Russian version where a Telegram cut is planned. Every script follows the 1561 rules: value-first opener, official provider marks, demo tags, measured numbers only, disclaimer, owner's own face and voice.
- [x] AC-03: `reports/video-list.md` lists every item with platform, length, format, priority, and an overlap column against 1561 V1 to V8 and C1 and 1554.
- [x] AC-04: `reports/blender/` holds one runnable insert script and `reports/renders/` a frame rendered headless from it. `reports/trend-report.md` records the Astra attempt with the exact error, and the Copilot reading.

## Approach

- **Trendsee.** The owner's account is in demo mode, so the UI shows 5 videos per search. The page's own API (`/api/v1/posts/for-you`) was called from the signed-in tab with the page's token, 36 results per query; 30 queries sent, 22 returned and 8 came back empty after HTTP 429. Results were saved to scratch, the tab was closed. The free Profile Analysis of @aabyzov was read without a refresh. Trendsee covers Instagram Reels only (TikTok and Shorts say "soon").
- **YouTube.** `yt-dlp -j "ytsearch30:<query>"` without sign-in, 15 queries, 414 unique videos. Rank by views, upload date, channel size; split Shorts from long videos.
- **Scripts.** Built from the trend rows, the 1561 rules and `series-plan.md`, the 1554 cast and the owner's profile analysis (short, pop-culture hooks, visual payoff).
- **Blender.** One Codex `gpt-6.2-astra` child at medium effort on a bounded insert script. Fallback: Copilot Astra if its limit reset, else this thread.
- **Rejected:** buying Trendsee for full results (owner's money); Higgsfield `video_analysis_create` (paid).

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01: Trendsee stays in demo mode; data comes from the page's own API at 36 per query. Buying a plan is the owner's call. (default)
- D-02: Astra unavailable. The Codex pilot stopped with `max_output_tokens` and wrote nothing; both Copilot accounts read 100% used until December 1, 2026. The Blender insert is made on this thread. (coordinator instruction)
- D-03: Nothing is posted or scheduled; no Higgsfield spend in this increment. (coordinator brief)
- D-04: The owner records every script himself, face on camera, own voice. (memory: owner narrates videos himself)

### Open
- none

## Tasks

### T-01 Trend report from Trendsee and YouTube
- AC: AC-01, AC-04 | Files: .specweave/increments/1562-trend-driven-talking-head-scripts-for-specwithcode-from-trendsee-research-with-blender-3d-inserts/reports/trend-report.md | Test: `grep -c "instagram.com\|youtube.com" reports/trend-report.md` is 20 or more, and the report has a Method and limits section and the Astra error

### T-02 Talking-head scripts
- AC: AC-02 | Files: .specweave/increments/1562-trend-driven-talking-head-scripts-for-specwithcode-from-trendsee-research-with-blender-3d-inserts/reports/scripts.md | Test: `grep -cE "^## (S|Y)[0-9]" reports/scripts.md` equals the item count in video-list.md (9), and a manual read against the 1561 rules

### T-03 Video list with overlap map
- AC: AC-03 | Files: .specweave/increments/1562-trend-driven-talking-head-scripts-for-specwithcode-from-trendsee-research-with-blender-3d-inserts/reports/video-list.md | Test: every row has an Overlap cell naming a 1561 item or "new"

### T-04 Blender insert and proof frame
- AC: AC-04 | Files: .specweave/increments/1562-trend-driven-talking-head-scripts-for-specwithcode-from-trendsee-research-with-blender-3d-inserts/reports/blender/, .specweave/increments/1562-trend-driven-talking-head-scripts-for-specwithcode-from-trendsee-research-with-blender-3d-inserts/reports/renders/ | Test: `Blender -b --factory-startup --python reports/blender/insert_plans_to_hub.py -- --eevee --frame 70 --out /tmp/1562-f70.png` exits 0 and the PNG exists; the saved proofs are JPEGs in `reports/renders/`
