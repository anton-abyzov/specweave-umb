# 1867 Persi organizes a video project across three computers

## Problem

A creator has camera footage, an edit and a YouTube export on different computers. A misplaced source or an accidental overwrite makes the project hard to restore. The viewer needs to see exactly what Persi moved and what stayed intact.

## Scope

In scope are a private English creator demo, an editable HyperFrames project, a real transfer and backup test with safe sample media, a phone preview, covers and a per-post publishing plan. No app changes, account changes, live scheduling, new paid spend or publication.

## Acceptance Criteria

- [ ] AC-01: The demo traces one project's footage, edit and YouTube output across three paired devices. Repeat copies skip verified files and preserve originals. The viewer can distinguish a drive test from live external hardware.
- [ ] AC-02: A vertical 1080 by 1920 film includes real Persi UI, narration or readable timed captions, moving footage, scored sound, a concrete result and persi.dev. The phone copy is H.264 with AAC.
- [ ] AC-03: The owner can review exact copy, destinations, timing and covers alongside the checked media before deciding on each post.

## Approach

Record the reference, source permissions and script before editing. Transfer nonprivate sample media using Persi, compare hashes, and check an incremental run on an isolated mounted volume. Edit footage and legible evidence with the current brand. Inspect decoded frames, audio and privacy before saving the posting plan in Persi.

## Decisions

### Asked
- No new paid spend or public post without explicit approval.
### Defaulted
- English portrait master and a smaller MP4 for private phone playback. Use cleared existing assets and real captures. Show a mounted test volume if the external drive is unavailable.
### Open
- Each public destination needs a separate decision after review.

## Tasks

### T-01 Research and verify the workflow
- AC: AC-01 | Files: .specweave/increments/1867-persi-video-library-reel/reports/proof/, .specweave/increments/1867-persi-video-library-reel/reports/story.md | Test: cd .specweave/increments/1867-persi-video-library-reel/reports/proof && shasum -a 256 -c verified.sha256

### T-02 Edit and inspect the reel
- AC: AC-02 | Files: .specweave/increments/1867-persi-video-library-reel/reports/film/, .specweave/increments/1867-persi-video-library-reel/reports/out/, .specweave/increments/1867-persi-video-library-reel/reports/qa/ | Test: cd .specweave/increments/1867-persi-video-library-reel/reports/out && shasum -a 256 -c delivery.sha256

### T-03 Prepare the private publishing package
- AC: AC-03 | Files: .specweave/increments/1867-persi-video-library-reel/reports/plan.md, .specweave/increments/1867-persi-video-library-reel/reports/review.html | Test: cd .specweave/increments/1867-persi-video-library-reel/reports && test -s review.html && grep -q 'YouTube Shorts' plan.md && grep -q 'Instagram Reels' plan.md && grep -q 'TikTok' plan.md
