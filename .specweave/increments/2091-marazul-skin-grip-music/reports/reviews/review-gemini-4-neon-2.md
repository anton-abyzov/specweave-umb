<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=tidebreak-run/game base=b2c286c7e05c12eeb61326168890a08dec5a844f head=5fa3f7c7ee52632b2d406ba392ca6a48ca3282a7 at=2026-12-29T07:03:27.810Z -->
# Review: 2091 Marazul close-up skin, wheel grip, and local music (round 2)
Verdict: ship · risk: low · 6 files · 2 findings (0 critical, 0 high, 1 medium, 1 low)
Reviewer context: new session (gemini-4-neon reviewing claude-fable-5.2; delta `bb15fb83c6457c2114a7ff75c52d4ad0d48fe669..5fa3f7c7ee52632b2d406ba392ca6a48ca3282a7` on `look/2091-skin-grip-music` in `tidebreak-run/game`)

## [medium] tests/grip.check.ts:34-41 carried over from round 1: 8 mm wrap band and straight wheel only

Unchanged since round 1, per the owner's December 28, 2026 decision to stop further pose fitting. Documented as a known limitation in `docs/lanes/2091-handoff.md:43`. Remains non-blocking.

## [low] tests/people.check.ts:562-565 `helm` mirrors `holdAt`'s `.016` and `.005` offsets rather than measuring finger joints

In commit `5fa3f7c7`, `part('helm')` changed `hollow(J.handL, 1)` to `hollow(J.handL, 1, .016, .005)`, adding `ahead = 0.016` along hand local `+X` and subtracting `out = 0.005` along hand local `+Y`.

Checking the algebra against `src/people/seat.ts:195-201` (`holdAt`, `case 'wheel'`) and `src/people/seat.ts:225-229` (`handTurn`):

1. `handTurn(g.f, g.n, 0, Hq)` sets left-hand local `+X = normalize(g.f)` and local `+Y = normalize(-g.n + (g.n · X) X) = -n_perp_hat` (so `-Y = +n_perp_hat`).
2. `holdAt` sets `g.p = P_rim - 0.016 * f_hat - 0.005 * n_hat` on radius `st.radius - 0.014 - 0.005` (`GRIP_IN.runabout = 0.005`).
3. `reach()` (`src/people/reach.ts:35`) solves `w.p[handL] + Hq * PALM = g.p`.
4. `hollow(J.handL, 1, .016, .005)` therefore evaluates `g.p + 0.016 * X - 0.005 * Y = P_rim + 0.005 * (n_perp_hat - n_hat)`.

What it still proves: the test is not a full tautology. It exercises the live runabout on water (`seatNow`, `boatBerth` `NEARER`/`slide`, trunk lean, `put()`/`reach()` IK, `handTurn` axis signs, and boat-to-world transform) and measures against `st.radius - 0.014` without duplicating `GRIP_IN.runabout`, yielding `0.5 cm` for both Mara and Rio in `q7/people.log` (limit `1.2 cm`) with `r.miss < 0.005`. Anatomically, `(PALM[0] + 0.016, PALM[1] - 0.005, PALM[2]) = (0.101, -0.035, 0.010)` also sits under the proximal phalanges just distal to the finger MCP knuckles (`x = 0.088-0.092 m` in `src/people/skeleton.ts:29-30`) for a 38 mm boat rim.

Where it mirrors the code: copying `.016` and `.005` verbatim from `src/people/seat.ts:201` algebraically cancels `holdAt`'s helm offset. On its own, `part('helm')` cannot detect a wrong `holdAt` offset or an uncurled finger pose; independent proof that fingers actually lie on the rim rests on `tests/grip.check.ts`.

Fix (if tightened later without refitting poses): measure actual finger bone joints (`J.fingersL + 3..14` in `d.a.world`, as `part('book')` does at `tests/people.check.ts:516`) against the rim torus instead of re-applying `seat.ts:201`'s constants.

## Round 1 findings status

- Closed `[medium]` `src/audio/music.ts:82-88`: fixed in `54655a04` (`Rotation.mark` at `src/audio/music.ts:43`, called on `back` resume at `src/audio/music.ts:85`). Does not alter `#left` bags; prevents back-to-back repeats when a resumed track ends an empty bag. Deterministic regression test added in `tests/audio.check.ts:275-280` (rewritten in `c964ba59` with `rolls = [0, 0, 0, .99]` and `k === 4`). Verified failing on the old player (`'b' !== 'a'` in `/Users/anton/.specwithcode/m4/scratch/2026-12-26-marazul-look/checks-2091/q6/audio-on-old-player.log`) and passing on the fix (`all 29 audio checks passed` in `q6/audio.log` and `q7/audio.log`).
- Carried over `[medium]` `tests/grip.check.ts:34-41`: not changed per December 28 scope cut; documented in `docs/lanes/2091-handoff.md:43`.
- Closed `[low]` `src/people/draw/materials.ts:91`: fixed in `54655a04` (`src/people/draw/materials.ts:93-94`). `on` (`tbSkin`) and `eye = on.z` are computed before `skin(...)`, passing `flesh: eye.oneMinus()` and removing the redundant `tbFlesh` varying. All `o.flesh` uses in `src/render/shaders/skin.ts:120,126,128,130` are fragment-stage.
- Closed `[low]` `vite.config.ts:44-45`: fixed in `54655a04` (`vite.config.ts:44-45`). `lstatSync(f, { throwIfNoEntry: false })` and `!st?.isFile()` return 404 if a file vanishes or becomes a symlink after `list()`, and `if (!st.size)` returns an empty `200` with `Content-Length: 0` instead of `416` on plain `GET`.

## Checks reviewed

- `/Users/anton/.specwithcode/m4/scratch/2026-12-26-marazul-look/checks-2091/q7/REV`: `5fa3f7c7ee52632b2d406ba392ca6a48ca3282a7`.
- `/Users/anton/.specwithcode/m4/scratch/2026-12-26-marazul-look/checks-2091/q7/SUMMARY`: `typecheck` (exit 0), `audio` (exit 0, 29 passed), `grip` (exit 0, deepest -5 mm, furthest off 2 mm, least round 112 degrees), `seat` (exit 0, 9 cabins, 120 bodies), `units` (exit 0, 479 shaders, 168 materials, max 16 textures on WebGL2), `render` (exit 0, 76 passed), `films` (exit 0).
- `/Users/anton/.specwithcode/m4/scratch/2026-12-26-marazul-look/checks-2091/q7/people.log`: `check:people` was still running its final `contact` shards (`cars2`, `shoved`) at the end of this review; `SUMMARY` does not yet have a `people` exit line. All 23 non-contact parts already passed, including `helm` (`ok helm mara 0.5 cm from the middle of the rim, 2.2 cm from the knob, rio 0.5 cm from the middle of the rim, 2.2 cm from the knob (0.7 s)`), along with `contact` shards through `scan1`. Wait for `people exit 0` in `q7/SUMMARY` before `specweave verify`.
- `/Users/anton/.specwithcode/m4/scratch/2026-12-26-marazul-look/checks-2091/q5/music-run.log`: headless run with `TB_MUSIC_DIR` confirmed menu (`04-easy-coastline`), cruise (`01-leonida-sunset`), pursuit (`03-hurricane-anthem`), cruise resume (`01-leonida-sunset`), sea (`01-leonida-sunset`), tension (`02-windsor-night-drive`), win (`03-hurricane-anthem`), Range `206` (`bytes 100-199/3808412`), outside-folder `404`, and cross-site `404`.

Nits: `docs/lanes/2091-handoff.md:19,31,37-39,47` still reports `helm` as red on `c964ba59` because it was written before `5fa3f7c7`; `vite.config.ts:45` returns `200` without `Content-Type` even for a `Range` request on a 0-byte file (harmless since empty audio fails decode).
