# 1581 Video factory: trend research, Blender to Higgsfield GPU pipeline and a first batch of viral SpecWithCode reels

## Problem

The owner asked on November 30, 2026 (through the coordinator) for a video factory: short, beautiful 3D videos in the style of today's AI-coding creators (Riley Brown named), showing how easy it is to run Claude Code and Codex together in SpecWithCode, posted across X, YouTube Shorts, Instagram, TikTok, LinkedIn and Threads. He approved spending this month's Higgsfield credits and GPU time on it (balance 19,849.58 on November 30, 2026, plan "secret"), replacing the earlier 1,000-credit cap.

Today every video is hand-built per increment (1554 film, 1561 animatics, 1573 drafts, 1580 meme cut). Each one re-solves the same steps: Blender scene, render box, edit, captions, music, exports, posts, gallery. Nothing is queued or rerunnable, no trend research newer than the eight 1561 Instagram references exists, and no script has had an adversarial review from another model family before money is spent.

## Scope

In:
- trend research with links, view counts (with fetch date) and frame-level breakdowns of Riley Brown and similar AI-coding creators, plus the owner's own channel numbers as a base rate;
- a factory in `reports/factory/`: a JSON batch queue and one CLI that runs script → Blender scene → preview → Higgsfield GPU render → generative B-roll → edit → captions → music → per-platform export → post drafts → gallery, with a runbook for the Higgsfield steps an agent drives through MCP;
- a first batch: the strongest ideas after review, rendered as 9:16 reels plus 16:9 cuts, with post drafts for X, YouTube Shorts, Instagram, TikTok, LinkedIn and Threads;
- an adversarial review of scripts and hooks by a different model family before paid renders, with predicted ranges and their basis;
- a gallery page that plays every clip, a short report and a credit ledger.

Out: posting or scheduling anything; narration or face recordings (the owner records them; slots and scripts are left); avatars or cloned voices; changes to the app; the official provider characters (round-1 designs are used until brand approval exists).

## Acceptance Criteria

- [x] AC-01: `reports/research/trends.md` covers at least 8 creators or posts in the AI-coding niche, Riley Brown included, each with a link, platform, publish date, view count with its fetch date (or "not readable"), length, hook in the first 3 s and a shot-by-shot breakdown from extracted frames; it ends with a list of formats and hooks the batch borrows, and the owner's own channel numbers as a base rate.
- [x] AC-02: `reports/factory/README.md` documents every stage and its command; `python3 -I reports/factory/factory.py --self-test` passes; `queue.json` lists every batch item with its stage states; rerunning a finished stage is a no-op unless `--force`.
- [x] AC-03: every Blender shot uses the round-1 cast (Claude, Musey, Gigi as named by the owner; never Clawd or Jolly) or mark-free props; generative B-roll carries no provider mark and no UI; every UI shot is a real app capture with private text scrubbed.
- [x] AC-04: at least 4 reels are rendered as 1080x1920 masters, each with a 1920x1080 cut, burned captions, a scored music bed with sound design, the disclaimer in the first 3 s and on the end card, and a contact sheet with no plain black stretch.
- [x] AC-05 (with an exception, see resolutions): `reports/review/adversarial-review.md` is written by a non-Claude model family, scores every script and hook with a predicted range and the evidence behind it, and every finding is resolved as cut, reworked or kept with a reason before the paid render.
- [x] AC-06: `reports/posts/` holds a draft per reel per platform (X, YouTube Shorts, Instagram, TikTok, LinkedIn, Threads), each opening value-first, with no savings, free, unlimited, resale or fork wording; nothing is scheduled.
- [x] AC-07: `reports/gallery/index.html` opens from disk on M5 and plays every clip; `reports/gallery/publish.html` stays under 25 MiB for iPhone; `reports/credits.md` records the balance before and after every paid step and `gpu_my` empty after each stop.

## Approach

Everything lives under `.specweave/increments/1581-video-factory/reports/`. Third-party media (downloaded reference videos, frames) stays in `~/.specwithcode/m4/scratch/2026-11-30-video-factory/` and is not committed.

1. Research first (a worker): `yt-dlp --dump-json` for counts and dates, local contact sheets with ffmpeg; the eight 1561 breakdowns are reused, not redone.
2. Factory, built from what exists: the round-1 builders in 1554 `mascots.py`, 1561 `common.py` and `animatic.py`, 1573 `build.py`. The factory resolves its own tools (Blender.app, the ffmpeg binary, fonts copied into the increment) so it reruns on any Mac.
3. Higgsfield steps are MCP calls, so the factory writes a box script (`render.sh`) and a job file per stage; an agent follows `RUNBOOK.md` (rent, fetch scene, 4-frame timing test, full render, encode, upload back, stop, check `gpu_my`). Blender 5.3.0 already sits in `/workspace/b1554/` on Higgsfield.
4. Free previews on M5 before any paid render; quote every generative job with `estimate_video_cost`; read `balance` before and after each paid step.
5. Scripts → adversarial review on another family (`delegate_task`, taskClass review) → only survivors render.
6. Edit: HTML overlays captured by headless Chrome, word-pop captions, music from a Higgsfield music model plus SFX, mixed to -14 LUFS, exports per platform.

Spend plan: quality decides, not a target. Batch 1 budget about 3,000 credits (GPU renders, generative B-roll, music, upscales); the rest stays for the next batches through the same queue. The ledger is `reports/credits.md`.

Rejected: generating mascot shots with video models (they redraw marks and faces); fake UI; a new stack instead of the existing scripts; spending to hit a number.

Risks: research counts that cannot be read without signing in (marked, not guessed); a shared Higgsfield account where other threads spend (each step reads the balance itself); M5 load slowing local previews.

## Decisions

### Asked
- none (the coordinator relayed the owner's request and budget)

### Defaulted (change any before posting)
- D-01 Cast → round-1 designs (Claude the terracotta block with the Claude mark, Musey the blue robot with the Meta mark, Gigi the glass bubble with the Gemini spark), named Claude, Musey and Gigi, because no brand approval for the official characters exists.
- D-02 Reels are meme-driven text-and-music cuts that stand on their own; each has an optional narration slot and script for the owner, so nothing waits on a voice to be watchable, but nothing posts without his approval.
- D-03 Generative video (Seedance 2.5, Cinema Studio 4.0) only for mark-free, UI-free B-roll; mascot shots are Blender renders.
- D-04 Batch 1 spend about 3,000 credits; the rest is left for later batches.
- D-05 Disclaimer: "Independent SpecWithCode demo. Not affiliated with or endorsed by Anthropic, OpenAI, Meta or Google."

### Open
- Whether this month's Higgsfield credits expire at renewal (the renewal date was not readable through MCP).

### Outcome (November 30, 2026)
- AC-05 exception: the paid Blender render started at 21:24 UTC, before the round-1 review (written 21:15) was read. Its dispositions were applied in the edit, and the render queue was cut to the shots the survivors need. Stated in `reports/review/resolutions.md`.
- Spend was about 419 credits against a plan of about 3,000 (`reports/credits.md`). No surviving reel needed generative B-roll, so D-03 B-roll was not used.

Round 2 of the review (GPT-6.2 Sol, "fix first") was dispositioned in `reports/review/resolutions.md`. Its fixes were applied in a local re-edit, at no credit cost:
- labels at full opacity from frame 0;
- b6 narrowed to one Mac to one Windows PC, with permission;
- b8's authorship narrowed to the shot's animation script;
- b1's Settings shot labelled as a separate example, with the fallback set in whole clauses;
- b3 no longer claims dispatch;
- a LinkedIn draft for b4.

After round 2, b3's token marks were re-rendered (23.76 credits).

Round 3 (GPT-6.2 Sol, "fix first") was dispositioned in `reports/review/resolutions.md`. Its fixes were applied:
- a paid-render gate (`factory.py gate`, `review/shot-gate.json`);
- an encoded true-peak ceiling of -1.0 dBTP in master QA;
- b3's opener, with a tag and a solid disclaimer;
- b8 and b10 hooks kept off the panel labels;
- b12's hook and its two settings.

b4 and b11 were cut.

Batch 2 is rendered:
- b9: the `desks` render cost 41.10 credits, after the gate;
- b10 and b12;
- b13 is a script for the owner.

Spend is about 484 credits; 19,366.42 were left on December 1, 00:03 UTC. Nothing is posted or scheduled.

## Tasks

### T-01 Trend research with evidence
- AC: AC-01 | Files: .specweave/increments/1581-video-factory/reports/research/ | Test: python3 -I .specweave/increments/1581-video-factory/reports/factory/check.py research

### T-02 Factory pipeline, queue and runbook
- AC: AC-02 | Files: .specweave/increments/1581-video-factory/reports/factory/ | Test: python3 -I .specweave/increments/1581-video-factory/reports/factory/factory.py --self-test

### T-03 Scripts and real captures for the batch
- AC: AC-03 | Files: .specweave/increments/1581-video-factory/reports/scripts/, .specweave/increments/1581-video-factory/reports/captures/ | Test: python3 -I .specweave/increments/1581-video-factory/reports/factory/check.py scripts

### T-04 Adversarial review by another model family
- AC: AC-05 | Files: .specweave/increments/1581-video-factory/reports/review/ | Test: python3 -I .specweave/increments/1581-video-factory/reports/factory/check.py review

### T-05 Render the batch on Higgsfield and edit
- AC: AC-03, AC-04 | Files: .specweave/increments/1581-video-factory/reports/factory/blender/, .specweave/increments/1581-video-factory/reports/out/, .specweave/increments/1581-video-factory/reports/credits.md | Test: python3 -I .specweave/increments/1581-video-factory/reports/factory/check.py renders

### T-06 Post drafts, gallery and report
- AC: AC-06, AC-07 | Files: .specweave/increments/1581-video-factory/reports/posts/, .specweave/increments/1581-video-factory/reports/gallery/, .specweave/increments/1581-video-factory/reports/report.md | Test: python3 -I .specweave/increments/1581-video-factory/reports/factory/check.py gallery
