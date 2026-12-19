# Cinematic opening and gallery for the SpecWithCode comparison

## Problem
The comparison uses a plain review index and a mylar-looking opener. The owner asked for stronger copy, photographed textures and a cinematic camera move.

## Scope
Create a private second cut with a new opening, paired with a refined comparison gallery. Keep the recorded evidence and ElevenLabs narration from 1618. Production settings changes, paid purchases and publishing are outside this visual pass.

## Acceptance Criteria
- [ ] AC-01: The comparison has a new motion opening and a complete playable film option with the verified narration and timing intact. Both product screens are real captures, with their version and date visible.
- [ ] AC-02: The responsive gallery prioritizes watching the film and choosing the English or Russian reels. Its copy is short, its assets travel with the page, and playback works on desktop and mobile widths.
- [ ] AC-03: Blender source, texture provenance and an editable After Effects import script accompany the rendered draft. Tool limitations are recorded.

## Approach
Render the camera move over photo-derived PBR textures. Replace the opening against the current film clock and retitle the headings without changing benchmark language. Reuse the 1618 gallery's validated previews for the reels.

## Decisions
- D-01 Start with the comparison film and gallery. Keep this pass separate from the reviewed December 5 exports.
- D-02 Claude Design's headless session is behind a browser verification screen. After Effects is unavailable on M5. Blender renders the shot and the After Effects script builds editable type, footage and sound layers from the delivered assets.

## Tasks
### T-01 Look and motion
- AC: AC-01, AC-03 | Files: [.specweave/increments/1650-cinematic-comparison-gallery/reports/cinematic/] | Test: probe the cinematic opening and complete film and inspect timed picture frames.
### T-02 Review frontend
- AC: AC-02 | Files: [.specweave/increments/1650-cinematic-comparison-gallery/reports/gallery/] | Test: check desktop and mobile layout and media playback.
