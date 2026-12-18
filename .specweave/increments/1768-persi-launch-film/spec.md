# Persi launch film: a multi-model promo modelled on a viral product video, with Higgsfield visuals, coded motion and a Suno score

## Problem

Persi has no launch film. On December 10, 2026 a 96-second day-in-the-life film for a proactive work agent reached 670,000 views in 80 minutes. The owner wants a Persi film with the same concept, structure and beat timing, narrated by him, with premium generated visuals from several model vendors, coded motion graphics and a professionally produced score. Nothing may be copied: no sentence, footage, logo, music or exact visual of the reference.

## Scope

In: a frame-level analysis of the reference; a word-for-word narration script for the owner with the graphic and timing beside each line; a check of whether Persi supports Slack today and what is missing; a proof inventory of real Persi screens; Higgsfield plates from several models; HyperFrames motion graphics; a Suno instrumental; a 16:9 and a 9:16 cut; a credit ledger; a review page.

Out: posting or scheduling anywhere; an AI avatar or cloned voice; building a Slack integration (reported as a gap only); app changes.

## Acceptance Criteria

- [x] AC-01: `reports/01-reference-analysis.md` holds the shot table (time, picture, voice, graphic, music) for all 96.6 s and a sourced account of why the post spread.
- [x] AC-02: `reports/02-script.md` holds a narration script the owner can read aloud: every line timed to the reference beat, no sentence shared with the reference transcript, each line paired with the graphic shown and its in and out time, and every product claim tied to a shipped capability with its source file or capture.
- [x] AC-03: `reports/03-slack-support.md` states whether Persi supports Slack today, with file evidence from `origin/main` of the app repository, and lists what is missing.
- [x] AC-04: Generated plates contain no reference footage, no third-party logo, no legible text and no speaking face; at least three Higgsfield video or image models are used and named per shot; `reports/credits.md` records the balance before and after.
- [x] AC-05: Use real device captures and official provider marks. Disclose staged product cards on the private review page. Omit illustration tags on cards and at the end of the film. No frame shows "SpecWithCode".
- [x] AC-06: A Suno instrumental is generated in the owner's signed-in Chrome on existing credits, downloaded, with its Suno link, plan tier and licence terms recorded in `reports/audio-provenance.json`.
- [x] AC-07: `reports/out/` holds a 1920x1080 and a 1080x1920 MP4 (H.264, AAC), each verified from a contact sheet of the encoded file, with duration, loudness and SHA-256 recorded.
- [x] AC-08: A self-contained review page plays both cuts on iPhone and states that nothing is posted.

## Approach

1. Analyse: download headless, contact sheets, cut detection, transcript, tempo; read replies and quotes slowly and read-only.
2. Proof inventory and Slack check before any writing, so the script only claims what ships.
3. Script and graphics plan first (owner's instruction, December 10, 2:37 PM ET), so he can record. An adversarial review of script and storyboard runs before paid renders.
4. Visual system from Persi's own identity: the orbit ring and its gold body replace the reference's hand-drawn ribbon; iris and gold on a night-to-day sky. People stay faceless (back, silhouette, hands).
5. Plates: lock location and character with 4K stills, then image-to-video; a bake-off across the top video models picks the model per shot. UI, logos and type are composited in HyperFrames, never generated.
6. Music from Suno; cuts conformed to the delivered track's grid.
7. One pre-concatenated footage bed per composition; 16:9 and 9:16 are separate compositions.

Risks: generated people drifting between shots; the Suno plan's commercial-use terms; real captures that still show the old product name.

## Decisions

### Asked
- none
### Owner direction

- D-05 On December 11, 2026, Anton removed illustration tags and the closing illustration credit. See `reports/16-owner-feedback-dec11.md`. The simulated usage limit retains its factual caption.

### Defaulted (change any before sw-do)
- D-01 The owner narrates the whole film; no avatar, no cloned voice (owner, December 10, 2026).
- D-02 Slack appears only as far as Persi supports it today (owner: "ensure Slack is also supported").
- D-03 The film keeps the reference's nine-part structure and beat times; every sentence and visual is new.
- D-04 No speaking generated faces; the narrator is the only identified person.
### Open
- none

## Tasks

### T-01 Reference analysis
- AC: AC-01 | Files: .specweave/increments/1768-persi-launch-film/reports/01-reference-analysis.md | Test: grep -c '^| [0-9]' .specweave/increments/1768-persi-launch-film/reports/01-reference-analysis.md

### T-02 Slack support check
- AC: AC-03 | Files: .specweave/increments/1768-persi-launch-film/reports/03-slack-support.md | Test: test -s .specweave/increments/1768-persi-launch-film/reports/03-slack-support.md

### T-03 Narration script and graphics plan
- AC: AC-02 | Files: .specweave/increments/1768-persi-launch-film/reports/02-script.md | Test: test -s .specweave/increments/1768-persi-launch-film/reports/02-script.md

### T-04 Plates on Higgsfield with a credit ledger
- AC: AC-04 | Files: .specweave/increments/1768-persi-launch-film/reports/credits.md, .specweave/increments/1768-persi-launch-film/reports/plates/ | Test: test -s .specweave/increments/1768-persi-launch-film/reports/credits.md

### T-05 Suno score
- AC: AC-06 | Files: .specweave/increments/1768-persi-launch-film/reports/audio-provenance.json | Test: python3 -m json.tool .specweave/increments/1768-persi-launch-film/reports/audio-provenance.json

### T-06 Motion graphics and both cuts
- AC: AC-05, AC-07 | Files: .specweave/increments/1768-persi-launch-film/reports/film/, .specweave/increments/1768-persi-launch-film/reports/out/ | Test: ls .specweave/increments/1768-persi-launch-film/reports/out/*.mp4

### T-07 Review page
- AC: AC-08 | Files: .specweave/increments/1768-persi-launch-film/reports/gallery/review.html | Test: test -s .specweave/increments/1768-persi-launch-film/reports/gallery/review.html

### T-08 Check the revised private cuts against the narration, footage and illustration requirements
- AC: AC-02, AC-05, AC-07, AC-08 | Files: .specweave/increments/1768-persi-launch-film/reports/22-v5-dual-review.md | Test: test -s .specweave/increments/1768-persi-launch-film/reports/gallery/review.html

Keep both cuts private. Reconcile the December 11 label direction with AC-05 and document the remaining footage and temporary narration after independent review.
