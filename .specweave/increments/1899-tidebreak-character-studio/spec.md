# Tidebreak Run character studio and Unreal demo

## Problem

The two street rigs have fixed appearances. The owner wants to evaluate photo likeness, wardrobe wear and an Unreal workflow against a live broadcast.

## Scope

Capture the source, document the demonstrated workflow, and prototype two adult leads in the local game. Keep private photos and broadcast material off public surfaces.

## Acceptance Criteria

- [ ] AC-01: Verify replay coverage, timestamps, tool names and instructions against speech and frames.
- [ ] AC-02: Demonstrate two distinct leads with animated outfits, local photo controls and damage in Tidebreak.
- [ ] AC-03: Record Unreal import and playback on M5 and reusable instructions.

## Approach

Use MLX locally. Preserve skeleton and interaction contracts. Test an opt-in preview before publishing.

## Decisions

- Asked for a user-selected portrait. Keep it local.
- Use this game project and Astra. Verify Unreal drive availability before claiming engine results.

## Tasks

### T-01 Research and evidence
- AC: AC-01 | Files: .specweave/increments/1899-tidebreak-character-studio/reports/research.md | Test: test -s .specweave/increments/1899-tidebreak-character-studio/reports/research.md

### T-02 Character prototype
- AC: AC-02 | Files: tidebreak-run/public/studio.js, tidebreak-run/public/studio.html, tidebreak-run/public/world.js | Test: cd tidebreak-run && node build.mjs

### T-03 Engine and skill
- AC: AC-03 | Files: tidebreak-run/skills/character-studio/SKILL.md, .specweave/increments/1899-tidebreak-character-studio/reports/unreal.md | Test: test -s .specweave/increments/1899-tidebreak-character-studio/reports/unreal.md

## Local preview release hold

The studio preview lives in the local game checkout. The normal build and portable packager copy its public folder. Keep this checkout out of release and portable publication until the studio is removed from those outputs or approved for distribution after testing. No production deployment or public source update is part of this study.

The source archive and recordings stay local. The browser workflow is a prototype. Humanoit authoring, Unreal playback and final broadcast coverage remain open.
