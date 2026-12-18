# SpecWithCode vs T3 Code comparison video: long landscape film and vertical reels

## Problem

A Russian Telegram post by Nikita Vels praised T3 Code, Orca and bb, and SpecWithCode was not in it. The owner wants one long video that shows, feature by feature and with measured speed, where SpecWithCode is ahead of T3 Code (github.com/pingdotgg/t3code), plus short reels cut from it. Nothing like it exists: the earlier reels (1580, 1588) sell one idea each and name no competitor.

A comparison video is only as strong as its weakest claim. Every competitor statement must be verified and dated, every product claim must be shown in the real app, and the facts come from two other increments that are still running: 1617 (feature matrix, verified T3 Code gaps) and 1619 (speed benchmarks).

## Scope

In: a treatment and storyboard for one landscape film and three to five vertical reels; the look (Blender scenes, chart system, lower thirds, claim receipts) with style frames; then, once 1617 and 1619 report, a script locked to their facts, real captures of both apps, the Higgsfield GPU render, the edit, and drafts for the owner.

Out: publishing anything; the research and benchmarks themselves (1617, 1619); an AI avatar or cloned voice (the owner narrates); Orca and bb beyond one mention; any statement about where SpecWithCode came from.

## Acceptance Criteria

- [ ] AC-01: `reports/recording-script.md` is a script the owner can record himself: segments of one take each with exact screens, clicks, expected on-screen text and words to say, the setup to prepare, reel short versions, and a READY or WAITS marker on every segment. `reports/treatment.md` gives the film's premise, structure with timings, tone rules, the reel list and the claim rules; `reports/storyboard.md` lists every shot with its picture, source (Blender, capture, chart), narration slot and the claim ID it needs.
- [ ] AC-02: the look exists as files: a Blender scene script that builds the film's stage, at least four style frames rendered on M5, a benchmark chart template that renders from a JSON file, and `reports/look/lookboard.html` showing them, self-contained.
- [ ] AC-03: `reports/claims.json` holds every claim the script makes, each with its source file in 1617 or 1619, the date checked, the T3 Code version or commit, and the shot that proves it; the script check fails on any narration line or caption with a competitor statement that has no claim ID.
- [ ] AC-04: every product claim in the film sits over a real capture of that app (SpecWithCode from an isolated server, T3 Code from its own released build), recorded headless, with private names staged and the capture date on screen.
- [ ] AC-05: the Cycles frames render on Higgsfield GPU, each rental priced before it starts and logged in `reports/credits.md` with a running total and a `gpu_my` check that nothing is left running.
- [ ] AC-06: drafts exist in `reports/out/`: the landscape film (3840x2160 or 1920x1080, with the owner's recorded narration or a labelled ElevenLabs draft voice) and seven 1080x1920 reel concepts in English and Russian (D-11), each scrubbed with a contact sheet (no plain black stretch, correct provider logos, no "Clawd" or "Jolly", no origin statement).
- [ ] AC-07: `reports/gallery/publish.html` plays the first-wave drafts inline and names the sibling pages that play the rest (D-11), checked headless; nothing is posted.

## Approach

Reuse the 1554 kit (desk world helpers, the Claude, Musey and Gigi mascots) and the 1588 pipeline (`build_reel.py` cut and mix, `overlay.mjs` captions). New: a "proving ground" stage in Blender (`reports/blender/proving_ground.py`), a chart renderer (`reports/charts/`), a claims file and a script checker (`reports/build.py`).

Look-dev renders run on M5 for free. Final Cycles frames render on a rented Higgsfield GPU. The Higgsfield MCP is signed in for Codex on M5, not for this Claude thread, so GPU steps run through a Codex child thread.

Captures follow the 1588 recipe: an isolated SpecWithCode server on a scratch data folder, driven by headless Chromium with video recording. T3 Code is captured from its own released build the same way (its CLI server and local web app), signed in with the owner's accounts, same tasks, same machine, same day.

Risks: the film could read as an attack (answered by receipts on screen and by naming what T3 Code does well); a T3 Code release could fix a gap between capture and publishing (each gap carries its version and date, and gets re-checked the day before posting); an origin question in the comments has no approved answer.

## Decisions

### Asked
- D-13 Narration for review drafts → use ElevenLabs, audition professional voices for the format and language, and consider the owner’s ElevenLabs voice (December 4, 2026). Replaces the scratch-track decision in D-01 for the review drafts.
- D-12 Closing → the owner chose to close as drafts after the round 4 repair without a fifth review (December 4, 2026). The repository's strict close refuses that: it needs a review with a ship verdict made after verification, and does not accept a reason in its place. So one more review runs on the repaired drafts and the increment closes on its ship verdict.
- D-10 Who records and the Higgsfield spend → this thread records every screen itself, the phone through iPhone Mirroring, and finishes the job; Higgsfield credits need no approval from the owner; a free idle machine may take a task when it is not 10 to 20 times slower (owner, December 4, 2026, 11:53 AM EST). Replaces D-08 for the screens. Narration follows D-13.
- D-09 Headline → "the app that finishes the job", led by four claims (limit continuation on another provider, standing coordinator, cross-family review, plan and proof in git), per the 1617 campaign plan; relayed by the coordinator on December 4, 2026. The owner can still change it.
- D-08 Format → the owner records the film himself, as a live demo or narrated screen recording; the recording script is the first deliverable, and Blender and Higgsfield work is intros, transitions and B-roll around it (owner, December 4, 2026).
### Defaulted (change any before sw-do)
- D-11 Reel count and gallery layout → seven reel concepts, each in English and Russian (the locked script has seven and the first wave is R1, R2, R5), instead of three to five; the gallery is split into self-contained pages under 25 MiB each, with the first wave playable in `publish.html` (December 4, 2026, after review round 1).
- D-01 Narration → the owner records it himself (standing rule); drafts carry a timed scratch track labelled as scratch, never the cloned voice presented as final.
- D-02 Language → the long film in English; reels in English and Russian (the trigger was a Russian post and the Telegram and @antonaipower audience is Russian).
- D-03 Length → film 10 to 12 minutes (the locked script has 15 segments and the speed segment carries every measured lead on both sides); reels 20 to 35 s each, as the script states (revised December 4, 2026, after review round 2).
- D-04 Tone → respectful and receipt-driven: T3 Code's strengths are named, every gap shows version, date and a capture. No mockery of its logo or its authors.
- D-05 Cast → the provider mascots Claude, Musey and Gigi appear only where their provider is named; T3 Code gets no character, only its real app and name.
- D-06 Higgsfield spend → open by the owner's word ("as many credits as you need"); still priced before each rental and logged. Soft checkpoint at 1,500 credits: report the total and continue.
- D-07 Orca and bb → one line and one frame of context, no comparison, unless 1617 brings verified facts worth a reel.
### Open
- O-01 What the owner wants said if a viewer asks "isn't this T3 Code?" (no approved answer; the film never raises it).

## Tasks

### T-01 Recording script, treatment and storyboard
- AC: AC-01 | Files: [.specweave/increments/1618-t3-comparison-video/reports/recording-script.md, .specweave/increments/1618-t3-comparison-video/reports/treatment.md, .specweave/increments/1618-t3-comparison-video/reports/storyboard.md] | Test: python3 -I .specweave/increments/1618-t3-comparison-video/reports/build.py --check-preproduction

### T-02 Look: stage, style frames, chart template, look board
- AC: AC-02 | Files: [.specweave/increments/1618-t3-comparison-video/reports/blender/proving_ground.py, .specweave/increments/1618-t3-comparison-video/reports/charts/chart.py, .specweave/increments/1618-t3-comparison-video/reports/look/lookboard.html, .specweave/increments/1618-t3-comparison-video/reports/build.py] | Test: python3 -I .specweave/increments/1618-t3-comparison-video/reports/build.py --check-look

### T-03 Lock the script to verified claims
- AC: AC-03 | Files: [.specweave/increments/1618-t3-comparison-video/reports/recording-script.md, .specweave/increments/1618-t3-comparison-video/reports/claims.json, .specweave/increments/1618-t3-comparison-video/reports/storyboard.md] | Test: python3 -I .specweave/increments/1618-t3-comparison-video/reports/build.py --check-script

### T-04 Capture both apps
- AC: AC-04 | Files: [.specweave/increments/1618-t3-comparison-video/reports/capture.md] | Test: python3 -I .specweave/increments/1618-t3-comparison-video/reports/build.py --check-capture

### T-05 Higgsfield render
- AC: AC-05 | Files: [.specweave/increments/1618-t3-comparison-video/reports/credits.md] | Test: python3 -I .specweave/increments/1618-t3-comparison-video/reports/build.py --check-render

### T-06 Edit the film and reels
- AC: AC-06 | Files: [.specweave/increments/1618-t3-comparison-video/reports/build_film.py, .specweave/increments/1618-t3-comparison-video/reports/overlay.mjs] | Test: python3 -I .specweave/increments/1618-t3-comparison-video/reports/build.py --check-final

### T-07 Draft gallery for the owner
- AC: AC-07 | Files: [.specweave/increments/1618-t3-comparison-video/reports/gallery/publish.html] | Test: python3 -I .specweave/increments/1618-t3-comparison-video/reports/build.py --check-gallery
