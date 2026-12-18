# Persi video batch 1: three Shorts and a tutorial script

## Problem

The owner approved the YouTube plan (3-4 product-topic Shorts a week, no security news, plus a long video and two tutorials over four weeks) and ordered the Persi repositioning. He wants the first batch of Persi marketing videos made at high quality (Blender scenes rendered on Higgsfield, 4K where it pays off) for his personal review before anything is posted.

## Scope

In: 3 Short drafts (9:16 masters + preview encodes), 1 tutorial script with storyboard, one self-contained review page with media inlined, credits log. Brand: logo direction B ("one per"), taglines from the wordplay report, value-first positioning, "hint, don't claim" on super intelligence, correct provider logos, real app capture for product proof, owner narrates (drafts carry captions + music + narration script).
Out: posting, scheduling, account changes, TTS narration, avatar, the long video, app code changes.

## Acceptance criteria

- [x] AC-01 Three Short drafts exist as 9:16 masters with music and captions, each on a product topic, each with a narration script for the owner; no security news; no trademark-rule violations (no P icon, no "Persi is super intelligent", no web-page showcase, UI shots captioned "Recorded in SpecWithCode").
- [x] AC-02 The Blender hero shot is a fully modelled scene (materials, lights) rendered on Higgsfield GPU, native 4K vertical, after a short test segment was checked.
- [x] AC-03 One tutorial script (3-6 min, problem-titled) with a storyboard exists, claims checked against the app's real behaviour.
- [x] AC-04 A self-contained review page under 25 MiB inlines every draft at preview quality, passes a headless playback check, and states that nothing is posted; credits.md holds the running Higgsfield total with before/after balance reads.

## Approach

Scripts first; adversarial self-check against the brand and trademark rules. Short 1: Blender "one per" logo signature closing a concrete assistant task (B-roll + type). Short 2: the SI wink line paid off by a real completed task. Short 3: assistant + factory, real privacy-safe app capture. Music via Higgsfield audio models (quote first). Gallery per the 1618/1650 pattern.

## Tasks

### T-01 [done] Scripts and storyboard
- AC: AC-01, AC-03 | Files: .specweave/increments/1689-persi-video-batch-1/reports/scripts/ | Test: scripts exist, rules checklist in each
### T-02 [done] Blender hero shot on Higgsfield GPU
- AC: AC-02 | Files: reports/out/s1/ | Test: 4K master exists, credits logged
### T-03 [done] B-roll, music, app capture
- AC: AC-01 | Files: reports/out/ | Test: assets logged with cost and license
### T-04 [done] Edit three masters
- AC: AC-01 | Files: reports/out/ | Test: 3 masters probe as 9:16 with audio
### T-05 [done] Review page and credits
- AC: AC-04 | Files: reports/gallery/publish.html, reports/credits.md | Test: headless playback check passes, page < 25 MiB
