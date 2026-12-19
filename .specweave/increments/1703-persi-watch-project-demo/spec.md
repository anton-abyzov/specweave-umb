# Persi Apple Watch project demo

## Problem
Anton wants to film a believable wrist-to-project conversation and know which access claims he can demonstrate.

## Scope
Reference research, a shooting script, an OBS plan for M5, an original speaking animation and a project-access assessment. Recording and distribution are separate.

## Acceptance Criteria
- [ ] AC-01 The research identifies the reference, describes observed beats and separates inference from footage.
- [ ] AC-02 The timed shooting script connects one wrist request to two distinct model contributions and a visible result.
- [ ] AC-03 The recording plan maps real sources and audio tracks to the script.
- [ ] AC-04 The prototype plays a speech-responsive animation and can be previewed locally.
- [ ] AC-05 Security claims distinguish documented Anthropic behavior, Persi implementation and remaining verification.

## Approach
Inspect accessible footage, captions, official product documentation and local implementation. Make one owner-narrated demo with the project answer readable on the wrist. Keep the visualization removable.

## Decisions
Default to a portrait cut and one reviewable project question. Capture actual answers at recording time.

## Tasks
### T-01 Research the reference and project access
- AC: AC-01, AC-05 | Files: .specweave/increments/1703-persi-watch-project-demo/reports/research.md | Test: test -s .specweave/increments/1703-persi-watch-project-demo/reports/research.md

### T-02 Prepare the shoot
- AC: AC-02, AC-03 | Files: .specweave/increments/1703-persi-watch-project-demo/reports/script.md, .specweave/increments/1703-persi-watch-project-demo/reports/obs.md | Test: test -s .specweave/increments/1703-persi-watch-project-demo/reports/script.md && test -s .specweave/increments/1703-persi-watch-project-demo/reports/obs.md

### T-03 Prototype the speaking animation
- AC: AC-04 | Files: .specweave/increments/1703-persi-watch-project-demo/reports/voice.html, .specweave/increments/1703-persi-watch-project-demo/reports/voice.png | Test: test -s .specweave/increments/1703-persi-watch-project-demo/reports/voice.html && test -s .specweave/increments/1703-persi-watch-project-demo/reports/voice.png
