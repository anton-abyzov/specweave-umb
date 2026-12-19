# Teach skill evaluation in Persi with a short and a walkthrough

## Problem

A skill got one extra answer right. Does that justify keeping it? Show how to tell an improvement from ordinary variation, using the completed comparisons from increment 1928.

## Scope

Two private, captioned English teaching edits and an approval page. Include recording scripts and a shot list for the owner. Keep publication, voice cloning, paid generation, new model runs and app code changes out of this work.

## Acceptance Criteria

- [ ] AC-01 Capture the merged Persi Evals UI headlessly using the saved comparisons. Inspect the original report images for private identifiers and preserve the report in Persi.
- [ ] AC-02 Provide a portrait short and a landscape walkthrough in H.264, with a readable opening, consistent captions and an ending that resolves the opening question. Use actual results, including noise, holdout, grading, trade-offs and the limits of three versus five repeats.
- [ ] AC-03 Deliver a private review page, separate owner narration scripts, shot timings and a verification report with playback and privacy checks. Nothing is posted or scheduled.

## Approach

Use the verified data from 1928 with the merged component code. Capture the screened results through a local headless browser, with no paid providers. Use the same edit timings for graphics, captions and narration. Inspect final exports and confirm that the planned five-repeat budget is separate from observed results.

## Decisions

### Asked

The owner requested a report and teaching videos using real measurements.

### Defaulted

Use the private English scripts already drafted. Keep the owner narration track open for the owner. Deliver silent captioned edits in both aspect ratios. No publication.

### Open

No production destination is selected.

## Tasks

### T-01 Capture the merged Evals view and preserve the analysis
- AC: AC-01 | Files: .specweave/increments/1941-skill-eval-teaching-videos/reports/ | Test: Verify source revision, eight embedded captures and new headless captures.

### T-02 Edit two teaching videos
- AC: AC-02 | Files: .specweave/increments/1941-skill-eval-teaching-videos/reports/ | Test: Decode both H.264 files and check the shot list against the run data.

### T-03 Verify the review package
- AC: AC-03 | Files: .specweave/increments/1941-skill-eval-teaching-videos/reports/ | Test: Inspect review page, captions, narration, preview frames and privacy evidence.
