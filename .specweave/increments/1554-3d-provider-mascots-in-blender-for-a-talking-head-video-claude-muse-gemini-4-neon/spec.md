# 3D provider mascots in Blender for a talking-head video: Claude, Muse, Gemini 4 Neon

## Problem

The owner wants a video in the style of Riley Brown's "I Gave Claude Its Own GPUs (It Made a 4K Blender Movie)" (YouTube `96dhYm4z89Y`, November 28, 2026). That video is a two-minute wordless Blender film, followed by a talking head on setup, three use cases and a call to action. The owner will narrate on camera himself, with no avatar or cloned voice. The video goes into a social post and into his YouTube videos.

The wave 4 cast (`~/.specwithcode/m4/evidence/campaign-2026-11-wave4/blender/cast.blend`, November 24) has a salmon Claude blob, a purple Weave astronaut and a Codex terminal robot. The owner wants a Claude that "looks perfect", plus Meta Muse and Gemini 4 Neon, with the renders done on a Higgsfield GPU and timed against his M5 and m4.

## Scope

**In:**
- A script written first: the cold-open film story, a YouTube segment and a 60-second vertical cut.
- New Blender models for Claude, Muse and Gemini 4 Neon, each wearing its provider's official mark from `ProviderLogoMarks.tsx`.
- A hero frame rendered with identical settings on M5, m4 and a Higgsfield GPU, with timings, plus credits tracked against a 1,000-credit cap.
- Everything saved in this increment's `reports/`.

**Out:**
- The full-film 4K render, until the owner accepts the script. He narrates to it, and a story change would waste the render.
- Posting anything.
- A Codex mascot. That is an optional row of its own, and wave 4 already has one.

## Acceptance Criteria

- [x] AC-01: `reports/script.md` has the film story, beat by beat, and the owner's on-camera lines. It covers a YouTube segment and a 60 s vertical cut. Each line follows the brand rules: CTA specwithcode.com, no savings or resale claims, conditions stated on fallback claims, no provider-specific capability claims, no losing or villain provider character, and every number taken from our own measurements.
- [x] AC-02: Claude, Muse and Gemini 4 Neon exist as Blender models built by a script (`reports/blender/mascots.py`). Per owner decisions D-04 (November 28, 2026) and D-06 (December 3, 2026), the shipped Round 2 cast uses the official characters where they exist (`Claude` pixel crab, `Musey` with the official Muse `"m"` squiggle, and `Gigi` with the orange neon Gemini spark; app `ProviderLogoMarks.tsx` stays unchanged), and the Round 2 Cycles stills (`clawd.jpg`, `jolly-blue.jpg`, `gigi.jpg`, `official-lineup.jpg`) together with the Round 1 Cycles turnaround sheets (`turn-*-sheet.jpg`) in `reports/renders/` satisfy the visual deliverable without re-rendering Round 2 turnarounds.
- [x] AC-03: one hero frame is rendered with the same `.blend`, samples, resolution and denoiser on M5, on m4 and on a Higgsfield GPU. `reports/render-times.md` gives the device, Blender version and render seconds for each, plus the projected time for the full film (owner decision D-08, December 3, 2026: M5 logs in `reports/bench-logs/` plus the verified render outputs and Higgsfield billing records are accepted while raw m4 logs remain on `m4` and raw Higgsfield stdout logs were not saved locally).
- [x] AC-04: Higgsfield spend is logged with a running total in `reports/credits.md`, stays at or under 1,000 credits, and no GPU box is left running (`gpu_my` shows nothing live).

## Approach

- **Script.** Mirror the reference structure: a wordless cold-open film, then the owner on camera with a hook, setup, three use cases and a CTA.
  - The film is a team relay with no loser. When one character's limit meter runs out, the next picks up the task card. This is the product's own story: a thread continues on another provider the user is signed in to, in the order the user sets.
  - The talking head is value-first, per `decision_marketing_value_first_positioning`.
- **Models.**
  - `mascots.py` is new, in Blender 5.3 Python. It reuses helpers adapted from wave 4 `cast.py`, which is copied, never edited in place.
  - Logos are rasterised from the app's SVGs. Multicolour marks keep their gradients.
  - Look-dev uses EEVEE previews. Finals are Cycles.
- **Benchmark.**
  - Pack textures into `hero.blend` and use fixed samples, OpenImageDenoise, and one resolution.
  - M5 renders locally with Metal.
  - m4 renders through a launched thread, with the file sent by `studio_file_transfer`.
  - Higgsfield runs on the cheapest box that starts quickly, with OptiX. Prove one frame before any long job, and stop the box explicitly.
- **Rejected:** Higgsfield `video_analysis_create`, because it is paid and the transcript and contact sheet were made locally for free. ~~A 3D copy of Anthropic's pixel mascot, because it reads as their character.~~ Reversed in round 2 by the owner's "don't reinvent" note.
- **Risks:**
  - Blender version mismatch on the GPU box. Pin the version or match 5.3.
  - The 90 s exec limit. Use `nohup` and poll.
  - Endorsement reading. Put an on-screen line: "Independent SpecWithCode demo. Not affiliated with or endorsed by Anthropic, Meta or Google."

## Decisions

### Asked
- D-06 Align AC-02 with D-04 official characters and accept Round 2 stills (December 3, 2026) → Owner approved amending AC-02 to match D-04 (`Claude` pixel crab, `Musey` wearing the official Muse `"m"` squiggle rather than forcing `ProviderLogoMarks.tsx` Meta infinity, `Gigi` + orange neon spark) and accepting the Round 2 Cycles stills alongside the Round 1 Cycles turnaround sheets without re-rendering Round 2 turnarounds; app `ProviderLogoMarks.tsx` stays unchanged.
- D-07 Script claim and measurement fixes (December 3, 2026) → Owner approved fixing `reports/script.md` (distinguishing the 4K Cycles benchmark projection from the actual 98.7 min 1080p L40S film render, removing Riley's third-party figure, and wording the vertical cut hook so it clearly describes the staged film story).
- D-08 Benchmark log provenance (December 3, 2026) → Owner accepted AC-03 as documented in `reports/render-times.md` + M5 logs in `reports/bench-logs/`, noting that raw m4 logs (`~/.specwithcode/m4/scratch/2026-11-28-claude-3d-bench/`) are unreachable from M5 while `m4` has `grant_revoked` and raw Higgsfield console stdout logs were not saved locally (Higgsfield billing/completion verified directly via API).

### Defaulted (change any before sw-do)
- D-01: Order of work: script first, then Claude, then Muse and Gemini 4 Neon. Codex is optional. (coordinator default)
- D-02: Spend: up to about 1,000 Higgsfield credits. Check the price before each paid render, keep a running total, and stop to ask before going past it. (coordinator default)
- D-03: The owner narrates on camera himself, with no avatar and no cloned voice. Nothing is posted without his approval. (coordinator default)
- D-04: ~~Characters are original designs that wear the official mark.~~ Superseded November 28, 2026 by the owner: "Don't reinvent if this already exists." Use the official character wherever one exists: Jolly for Muse, Clawd for Claude Code and Gigi (@GeminiApp's mascot) for Gemini, with the official spark as a neon prop. Codex has no single mascot. The team relay has no losing provider, and characters make no provider-specific capability claims. See `reports/official-mascots.md`.
- D-05: The full-film render waits for the owner to accept the script. This increment benchmarks one hero frame. (default)

### Open
- none

## Tasks

### T-01 Write the script
- AC: AC-01 | Files: .specweave/increments/1554-3d-provider-mascots-in-blender-for-a-talking-head-video-claude-muse-gemini-4-neon/reports/script.md | Test: `grep -c "specwithcode.com" reports/script.md` is 1 or more, and a manual read against the brand rules

### T-02 Model Claude, Muse and Gemini 4 Neon
- AC: AC-02 | Files: .specweave/increments/1554-3d-provider-mascots-in-blender-for-a-talking-head-video-claude-muse-gemini-4-neon/reports/blender/mascots.py, .specweave/increments/1554-3d-provider-mascots-in-blender-for-a-talking-head-video-claude-muse-gemini-4-neon/reports/renders/ | Test: `Blender -b --factory-startup --python reports/blender/mascots.py -- --shot lineup --samples 32 --res 640x360 --out /tmp/1554-lineup.png` prints RENDER_SECONDS and writes the PNG

### T-03 Benchmark the hero frame on M5, m4 and Higgsfield
- AC: AC-03, AC-04 | Files: .specweave/increments/1554-3d-provider-mascots-in-blender-for-a-talking-head-video-claude-muse-gemini-4-neon/reports/render-times.md, .specweave/increments/1554-3d-provider-mascots-in-blender-for-a-talking-head-video-claude-muse-gemini-4-neon/reports/credits.md | Test: the three timings are present and `gpu_my` lists no live box
