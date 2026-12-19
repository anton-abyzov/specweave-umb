# 1869 Narration and score for the Persi video library reel

## Problem

The approved music cut works muted. The spoken version needs a hook that follows the actual footage, a score that leaves room for speech and a clear distinction between the backup test and a physical drive.

## Scope

Create a separate narrated portrait master and phone preview. Preserve the approved media in 1867. Record the outcome of the two approved scheduling attempts. No changes to accounts, product code or held posts. The new version stays private.

## Acceptance Criteria

- [ ] AC-01: Fresh English takes and a licensed instrumental are cut against the same-name clips, real device workflow, disk-image test and verified restore. Source and credit evidence are recorded.
- [ ] AC-02: The new 1080 × 1920 master, iPhone preview and captions agree on the result. Decode, loudness, visual and privacy checks pass. Original delivery hashes still pass.
- [ ] AC-03: The report separates narration from the approved cut, records the exact account and time for each authorized post and documents a verified receipt or concrete access issue. TikTok and X stay on hold.

## Approach

Audition the opening lines. Align the selected narration, sound effects and instrumental score to the 1867 HyperFrames edit. Compare against the verified source. Check the existing authorized publishing routes before staging anything. Keep only redacted receipts.

## Decisions

### Asked
- Anton approved production credits and approved only the two unchanged 1867 cut A posts on Instagram and YouTube. He held TikTok and X.
### Defaulted
- No cloned voice or changed public post. Preserve the original masters.
### Open
- No new public release is proposed until the narrated version is reviewed.

## Tasks

### T-01 Produce narration and score
- AC: AC-01 | Files: .specweave/increments/1869-persi-narrated-library-reel/reports/audio/, .specweave/increments/1869-persi-narrated-library-reel/reports/production.md | Test: cd .specweave/increments/1869-persi-narrated-library-reel/reports/audio && shasum -a 256 -c stems.sha256

### T-02 Finish and verify the film
- AC: AC-02 | Files: .specweave/increments/1869-persi-narrated-library-reel/reports/film/, .specweave/increments/1869-persi-narrated-library-reel/reports/out/, .specweave/increments/1869-persi-narrated-library-reel/reports/qa/, .specweave/increments/1869-persi-narrated-library-reel/reports/review.html | Test: cd .specweave/increments/1869-persi-narrated-library-reel/reports/out && shasum -a 256 -c delivery.sha256 && cd ../../../1867-persi-video-library-reel/reports/out && shasum -a 256 -c delivery.sha256

### T-03 Account for both approved posts
- AC: AC-03 | Files: .specweave/increments/1869-persi-narrated-library-reel/reports/release/, .specweave/increments/1869-persi-narrated-library-reel/reports/plan.md | Test: cd .specweave/increments/1869-persi-narrated-library-reel/reports && test -s release/status.json && test -s review.html && grep -q 'Instagram' plan.md && grep -q 'YouTube' plan.md
