# Tidebreak Run character studio and Unreal demo

## Problem

The two street rigs have fixed appearances. The owner wants to evaluate photo likeness, wardrobe wear and an Unreal workflow against a live broadcast.

## Scope

Capture the source, document the demonstrated workflow, and prototype two adult leads in the local game. Keep private photos and broadcast material off public surfaces.

## Acceptance Criteria

- [ ] AC-01: Verify replay coverage, timestamps, tool names and instructions against speech and frames.
- [ ] AC-02: Demonstrate two distinct leads with animated outfits, local photo controls and damage in Tidebreak.
- [ ] AC-03: Record Unreal import and playback on M5 and reusable instructions.
- [ ] AC-04: A coat authored from an original reference image fits Mara and Rio.
- [ ] AC-05: The coat tears along a line under load in the browser game, with a frayed edge and loose cloth that keeps moving.
- [ ] AC-06: The coat can be worn in the browser game as an opt-in choice. With it off the game behaves as before, and the existing checks pass.
- [ ] AC-07: A Humanoit authoring session on M5 is recorded with its real steps and limits, without accepting export terms or moving its assets into the game.

### Dropped on December 28, 2026

Anton stopped further realism work and then approved this narrower scope. None of these was shown to work, and none counts as passed:

- From AC-04: the coat simulated as cloth in Unreal 5.9 over game motion, and its rendered film.
- From AC-05: the coat tearing under load in Unreal. The scratch Unreal build opens the tear on a timer, not by load.
- All of the former eighth criterion: the owner's private character wearing the coat in a local render. It was never rendered. Its privacy rule (no likeness file or path in the game, the shared evidence or a public build) stays in force and is part of the independent check.

## Approach

Use MLX locally. Preserve skeleton and interaction contracts. Test an opt-in preview before publishing.

## Decisions

- Asked for a user-selected portrait. Keep it local.
- Use this game project and Astra. Verify Unreal drive availability before claiming engine results.

- December 24, 2026: the owner asked twice to complete the job after the drive and Humanoit questions. Unreal runs from the internal disk (5.9), so no drive is needed. Pairing Humanoit on this Mac is covered by that answer. Its packs are already installed. Export terms are not accepted, because its Epic-based assets may not enter the game anyway.
- The coat work uses the Marazul leads Mara and Rio, because increment 2017 replaced the earlier game. Leon and Inés stay as the first study.
- December 28, 2026: Anton approved closing with the Unreal parts of AC-04 and AC-05 and all of the eighth criterion dropped. T-05 is skipped. T-08 is only the independent check.
- The game work is an opt-in addition in the project's own checkout, because worktrees are off for this project. No deployment is part of this increment.

## Tasks

### T-01 Research and evidence
- AC: AC-01 | Files: .specweave/increments/1899-tidebreak-character-studio/reports/research.md | Test: test -s .specweave/increments/1899-tidebreak-character-studio/reports/research.md

### T-02 Character prototype
- AC: AC-02 | Files: tidebreak-run/public/studio.js, tidebreak-run/public/studio.html, tidebreak-run/public/world.js | Test: cd tidebreak-run && node build.mjs

### T-03 Engine and skill
- AC: AC-03 | Files: tidebreak-run/skills/character-studio/SKILL.md, .specweave/increments/1899-tidebreak-character-studio/reports/unreal.md | Test: test -s .specweave/increments/1899-tidebreak-character-studio/reports/unreal.md

### T-04 Storm coat from a reference image
- AC: AC-04 | Files: tidebreak-run/game/art/people/coat/**, .specweave/increments/1899-tidebreak-character-studio/reports/cloth/garment.md | Test: test -s .specweave/increments/1899-tidebreak-character-studio/reports/cloth/garment.md

### T-05 Unreal cloth and tear film
- AC: AC-04, AC-05 | Files: .specweave/increments/1899-tidebreak-character-studio/reports/cloth/unreal.md | Test: test -s .specweave/increments/1899-tidebreak-character-studio/reports/cloth/unreal.md

### T-06 Cloth and tear in the browser game
- AC: AC-05, AC-06 | Files: tidebreak-run/game/src/people/cloth/**, tidebreak-run/game/tests/cloth.check.ts | Test: test -s .specweave/increments/1899-tidebreak-character-studio/reports/cloth/game.md

### T-07 Humanoit session
- AC: AC-07 | Files: .specweave/increments/1899-tidebreak-character-studio/reports/cloth/humanoit.md | Test: test -s .specweave/increments/1899-tidebreak-character-studio/reports/cloth/humanoit.md

### T-08 Independent check
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07 | Files: tidebreak-run/skills/character-studio/SKILL.md, .specweave/increments/1899-tidebreak-character-studio/reports/cloth/verification.md | Test: test -s .specweave/increments/1899-tidebreak-character-studio/reports/cloth/verification.md

## Local preview release hold

The studio preview lives in the local game checkout. The normal build and portable packager copy its public folder. Keep this checkout out of release and portable publication until the studio is removed from those outputs or approved for distribution after testing. No production deployment or public source update is part of this study.

The source archive and recordings stay local. The browser workflow is a prototype. Humanoit authoring, Unreal playback of the two first leads and broadcast coverage are recorded in `reports/`. See "Dropped on December 28, 2026" for what was never shown.
