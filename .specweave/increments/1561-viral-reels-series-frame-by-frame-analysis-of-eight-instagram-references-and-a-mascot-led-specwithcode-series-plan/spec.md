# Viral reels series: frame-by-frame analysis of eight Instagram references and a mascot-led SpecWithCode series plan

## Problem

The owner sent eight Instagram posts (November 28, 2026) that went viral on AI explainers and "Claude built it in 3D" demos, and asked for a SpecWithCode series that beats them. He wants each reference broken down frame by frame, new ideas that reuse the 1554 Blender mascots (Claude, Muse, Gemini 4 Neon), the full list of planned videos for his verification, and a recommendation of which platforms to use. GPT-6.2 Astra should do bounded design pieces. Three earlier Astra runs stopped on `max_output_tokens` and saved nothing.

## Scope

**In:**
- Download all eight references, extract frames, scene cuts and transcripts, and write one breakdown per post in `reports/references/`.
- A connected series plan: every planned video and carousel with title, platform, hook, length, script summary and visual plan, in `reports/series-plan.md`.
- A platform recommendation in the same report.
- Design pieces, each one file: a storyboard per planned video, one Blender scene, one motion spec, in `reports/design/`. Meant for Astra; made on this thread because Astra was unavailable.

**Out:**
- Rendering, recording, scheduling or posting anything. Nothing goes to Postiz, Blotato or any channel until the owner approves the list.
- Higgsfield spend. The plan budgets against the 1,000-credit mascot cap but spends nothing.
- Reusing any reference's footage, music, characters or exact scripts.

## Acceptance Criteria

- [x] AC-01: `reports/references/` has one breakdown per reference post (8 files). Each gives the hook, a timed beat table (picture, on-screen text, voice, cut, motion, audio), the visual system, pacing, CTA mechanics and techniques worth reusing.
- [x] AC-02: `reports/series-plan.md` lists every planned video and carousel. Each row has title, platform, hook, length, script summary and visual plan. Every item opens on value (subscriptions, coordinator, Claude Code), names providers only with their official marks, tags simulated moments "demo", and uses only measured numbers.
- [x] AC-03: `reports/series-plan.md` recommends platforms with reasons, a release order and the approval each channel needs (brand accounts vs personal, Telegram in Russian).
- [x] AC-04: `reports/design/` holds one storyboard per planned video (V1 to V7), slide boards for the two carousels, one Blender scene and one motion spec. `reports/series-plan.md` says Astra was unavailable and that the pieces were made on this thread.
- [ ] AC-05: `reports/gallery/index.html` (open on M5) and its published copy (phone) show the eight references with key frames, every storyboard, and every production item in release order; videos play on both.
- [ ] AC-06: Production drafts exist for the nine items in release order (owner approval, November 28, 2026): V8 and C1 as complete slide sets with the official marks, the latest icon and the disclaimer; V1 as an edit kit (60 s EN and RU, the owner's narration sheet, an assembler that takes the 1554 film, the real capture and his voice); V2 to V7 as timed animatics from their storyboards. Nothing is scheduled or posted.

## Approach

- **References.** `yt-dlp` pulls the reels and the video slides anonymously. Carousel image slides come through the owner's Chrome via the SpecWithCode extension. ffmpeg makes 2 fps contact sheets with timestamps, scene cuts and EBU R128 loudness, and `mlx_whisper` makes transcripts. Raw files stay in `~/.specwithcode/m4/scratch/2026-11-28-viral-reels/` (third-party media, not committed).
- **Breakdowns.** Three Claude subagents each read every contact sheet for a group of posts and write the breakdowns.
- **Series.** One idea per video, mascots as the recurring cast, real app captures as proof, the owner's own voice. Built on 1554's `script.md`, the AI Power media playbook, `motion-graphics-promo` and `postiz-marketing-pipeline`.
- **Astra.** One Codex `gpt-6.2-astra` child per design piece was planned. The pilot stopped on `max_output_tokens` before its first tool call, and seven runs across this thread and 1554 failed the same way on November 28, 2026, so the design work moved to this thread (coordinator instruction).
- **Rejected:** Higgsfield `video_analysis_create` (paid; local analysis is free). One long Astra run (it hit `max_output_tokens` three times).

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01: The owner narrates every video himself, with no avatar and no cloned voice. (memory: owner narrates videos himself)
- D-02: Nothing is scheduled or posted until the owner approves the list. (coordinator brief)
- D-03: Higgsfield renders count against the 1554 cap of 1,000 credits; about 980 remain. The plan prefers free overnight renders on m4 and M5. (default)

### Open
- none

## Tasks

### T-01 Frame-by-frame breakdowns of the eight references
- AC: AC-01 | Files: .specweave/increments/1561-viral-reels-series-frame-by-frame-analysis-of-eight-instagram-references-and-a-mascot-led-specwithcode-series-plan/reports/references/ | Test: `ls reports/references/*.md | wc -l` prints 8

### T-02 Series plan and platform recommendation
- AC: AC-02, AC-03 | Files: .specweave/increments/1561-viral-reels-series-frame-by-frame-analysis-of-eight-instagram-references-and-a-mascot-led-specwithcode-series-plan/reports/series-plan.md | Test: `grep -c "^### " reports/series-plan.md` counts every planned item, and a manual read against the brand rules

### T-03 Design pieces (storyboards, Blender scene, motion spec)
- AC: AC-04 | Files: .specweave/increments/1561-viral-reels-series-frame-by-frame-analysis-of-eight-instagram-references-and-a-mascot-led-specwithcode-series-plan/reports/design/ | Test: `ls reports/design/` lists 10 files, and `series-plan.md` says Astra was unavailable

### T-04 Viewing gallery for the owner
- AC: AC-05 | Files: .specweave/increments/1561-viral-reels-series-frame-by-frame-analysis-of-eight-instagram-references-and-a-mascot-led-specwithcode-series-plan/reports/gallery/ | Test: `python -I build_gallery.py` prints ok, and the published page plays a video at 390 px

### T-05 Produce the nine items as drafts
- AC: AC-06 | Files: .specweave/increments/1561-viral-reels-series-frame-by-frame-analysis-of-eight-instagram-references-and-a-mascot-led-specwithcode-series-plan/reports/production/, .specweave/increments/1561-viral-reels-series-frame-by-frame-analysis-of-eight-instagram-references-and-a-mascot-led-specwithcode-series-plan/reports/blender/v8_clay_to_cycles.py | Test: `ls reports/production/*/out` lists the V8 and C1 slides and one MP4 per reel, each checked on a contact sheet
