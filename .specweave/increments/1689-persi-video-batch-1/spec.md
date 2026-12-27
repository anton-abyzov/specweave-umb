# Persi video batch 1: two Shorts and a tutorial script (Short 1 removed)

## Problem

The owner approved the YouTube plan (3-4 product-topic Shorts a week, no security news, plus a long video and two tutorials over four weeks) and ordered the Persi repositioning. On December 19, 2026, after reviewing the December 6 drafts, the owner instructed: remove the first video (Short 1) completely and proceed with the remaining drafts under current Persi brand, icon, and release-proof rules.

## Scope

The December 19 review package was complete before publishing. The owner then withdrew Short 2 and paused Short 3. On December 24, 2026, the owner approved the existing 36-second Short 3 with its planned captions. Preserve the original media and tutorial. Keep Shorts 1 and 2 down. Update the private archive to reflect the actual release and record any channel decision separately. The old YouTube draft must never result in two public copies.

In: 2 revised Short drafts (S2 and S3, 9:16 1080x1920 masters + 540p preview encodes), 1 revised tutorial script with complete storyboard (including captured F1), one self-contained review page with media inlined, and historical credits log. Brand: Persi clean break (zero user-visible SpecWithCode text), official Persi E-rise icon and dark lockup, official Claude and OpenAI marks from `ProviderLogoMarks.tsx`, genuine app capture for product proof, clearly drawn conditional diagram for fallback behavior (no simulated-limit test-rig proof, no optional demo/simulation tags).
Out: Short 1 (deleted completely per owner direction), unapproved publishing or scheduling, TTS narration without approval, avatar, the long video, app code changes.

## Acceptance criteria

- [x] AC-01 Short 1 removed completely across masters, preview, stills, script, scratch renders/music, build script, and review gallery; S2 and S3 rebuilt as 9:16 1080x1920 masters with normalized audio (-14 LUFS, true peak <= -1.0 dBTP), zero user-visible SpecWithCode text, official Persi E-rise end cards, clean review completion proof in S2, and no simulated-limit clips as proof in S3.
- [x] AC-02 Historical Higgsfield credit spend (489.46 observed on December 6; 0 additional credits on December 19) preserved accurately in `reports/credits.md`.
- [x] AC-03 One tutorial script (4-5 min, problem-titled) with complete storyboard (including privacy-safe Persi F1 Providers capture, Persi Models tracks/dropdown captures, and conditional fallback diagram) exists, claims checked against `packages/contracts/src/settings.ts`.
- [x] AC-04 A self-contained review page under 25 MiB inlines S2, S3, alternate music takes, T1 storyboard frames, full tutorial script, proposed copy, and required native AI disclosures. It states that nothing is posted at initial review, then reflects the owner's decisions and actual publication status.

## Approach

Remove S1 completely. Rebuild S2 locally from mark-free Higgsfield B-roll, real coordinator/board captures, clean review completion capture (`seg07a`), and an animated official Persi E-rise end card. Rebuild S3 locally from real `Settings > Models` tracks and automatic-switching captures plus a clearly drawn animated conditional diagram using official Claude and OpenAI marks and an animated official Persi E-rise end card. Normalize audio with 2-pass `loudnorm` (-14 LUFS, true peak <= -1.0 dBTP). Update T1 script and storyboard frames (including redacted real Persi F1) and rebuild `reports/gallery/publish.html` for final publish approval.

## Tasks

### T-01 [done] Scripts and storyboard (updated Dec 19, S1 removed)
- AC: AC-01, AC-03 | Files: .specweave/increments/1689-persi-video-batch-1/reports/scripts/ | Test: s1-one-per.md removed; s2, s3, t1 updated to clean-break Persi rules
### T-02 [done] S1 removed completely; historical credits retained
- AC: AC-01, AC-02 | Files: .specweave/increments/1689-persi-video-batch-1/reports/credits.md | Test: no S1 media or script remains; credits.md preserves 489.46 observed spend
### T-03 [done] Official Persi E-rise and provider raster assets + T1 F1 capture
- AC: AC-01, AC-03 | Files: .specweave/increments/1689-persi-video-batch-1/reports/out/t1frames/ | Test: official marks verified against ProviderLogoMarks.tsx; F1 privacy-checked
### T-04 [done] Rebuild S2 and S3 masters with -14 LUFS true-peak limiting
- AC: AC-01 | Files: .specweave/increments/1689-persi-video-batch-1/reports/out/ | Test: 2 masters probe 1080x1920 30fps, ebur128 ~-14 LUFS, TP <= -1.0 dBTP
### T-05 [done] Revised review gallery and publish approval package
- AC: AC-04 | Files: .specweave/increments/1689-persi-video-batch-1/reports/gallery/publish.html | Test: page < 25 MiB, zero S1 entries, playback verified
