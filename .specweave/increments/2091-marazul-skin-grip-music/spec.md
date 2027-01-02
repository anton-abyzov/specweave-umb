# Marazul close-up skin and hair, a real grip on wheels, and game music

## Problem

In close-ups of the opening film Rio's face looks like wax under white dots, hands do not hold the wheel, and the game has no music. Measured on `a6f3994`: in cars, fingers sink up to 12 mm into the rim and go round it by as little as 57 degrees. In the boat of the film Mara's thumb is 34 mm off the rim.

## Scope

In: the skin shader of people, the hands on car wheels and on the wheel of the runabout, the seat of a boat's driver, music from a folder on the owner's machine on the local development server.

Out: new head models, strand hair, music on a deployed build, any official GTA VI recording (none exists on this machine).

## Acceptance Criteria

- [ ] AC-01: In the shots `asks` and `answers` of the opening at 1920x1080, pores, brows and stubble can be seen, and rain does not read as white dots.
- [ ] AC-02: On four cars and the runabout, for Mara and Rio, every finger lies at most 5 mm inside and 4 mm off the rim, and each finger except the thumb goes round it by at least 110 degrees.
- [ ] AC-03: With `TB_MUSIC_DIR` set, the menu, driving, the sea and a chase each play a fitting track, no track repeats before the others have played, and a build contains no track.
- [ ] AC-04: The skin shader stays within 16 textures on WebGL2, and the frame time does not get measurably worse.

## Approach

The painted skin already holds pores, brows and stubble, so `src/render/shaders/skin.ts` brings that detail out and calms the water, instead of adding noise. `src/people/seat.ts` aims at the middle of the rim (the runabout and the rescue boat publish its outer edge) and moves a boat's driver forward by arm length. Grips are poses in `src/people/hands.ts`, fitted against the finished skin.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 No official GTA VI track was found on this machine → the four tracks in `~/Music/GTA6/originals` play now, own files can be dropped in.

### Open
- none

## Numbering

This increment was planned as 2072 on December 26, 2026 and renumbered to 2091 on December 28, 2026, because `2072-move-thread-between-project-and-chats` holds 2072. The six game commits made before the renumber keep "2072:" in their subjects (`ee9e1bbb` to `f53d6b9e` on branch `look/skin-grip-music`). Later commits use 2091.

## Tasks

### T-01 Skin at film distance
- AC: AC-01, AC-04 | Files: [src/render/shaders/skin.ts, src/people/draw/materials.ts] | Test: `node tools/scene.mjs opening --shots asks,answers`, `npm run check:units`, `npm run check:render`

### T-02 Hands on wheels
- AC: AC-02 | Files: [src/people/hands.ts, src/people/seat.ts, src/people/vehicle.ts, tests/grip.check.ts] | Test: `npm run check:grip`, `npm run check:seat`, `npm run check:people`

### T-03 Music
- AC: AC-03 | Files: [src/audio/music.ts, src/audio/index.ts, src/audio/mixer.ts, vite.config.ts, tests/audio.check.ts, docs/lanes/audio.md] | Test: `npm run check:audio`, a headless run with `TB_MUSIC_DIR`

## Scope change, December 28, 2026

The owner stopped further realism work. Kept: the eight game commits on branch `look/2091-skin-grip-music`, joined with `lane/safari` at `4fb9163d68`. Dropped: more skin tuning and the 1920x1080 renders for AC-01, the frame-time comparison for AC-04, music cues for the film. Still needed before a close: `check:people`, one headless music run for AC-03, a review and `specweave verify`. The handoff note is `docs/lanes/2091-handoff.md` on that branch.

## State, December 28, 2026, evening

Branch `look/2091-skin-grip-music` at `761e0e77`. Green through the checks gate: types, `check:grip`, `check:seat`, `check:audio` (29), `check:units`, `check:render`, `check:films`, and one headless music run for AC-03 (menu, driving, chase and sea each played a track). Red: the `helm` part of `check:people` ("mara: the hollow of the hand is 1.6 cm from the middle of the rim", limit 1.2 cm), where the newer boat seat check and the grip of this increment measure the same hand differently. Review by Gemini 4 Neon: ship, three of four findings repaired. Not closed: verify cannot be green with that part red, and settling it is fitting work the owner stopped.

## State, December 29, 2026

The owner decided the helm conflict: the fitted grip stays, and the `helm` part of `check:people` measures the crease under the fingers (`5fa3f7c7`). The realism lead agreed and takes grip and test together on integration. All eight checks are green on `5fa3f7c7` through the checks gate, review round 2 by Gemini 4 Neon says ship. Branch `look/2091-skin-grip-music` ends at `35690cf` (handoff note). Not verified: the 1920x1080 shots of AC-01 and the frame time of AC-04 after the merge (accepted skips, owner's scope change), and no build was made to show that it holds no track. Known: `tests/grip.check.ts` counts points up to 8 mm off the rim and a straight wheel only. Integration into a release is the realism lead's.
