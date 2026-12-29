<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=tidebreak-run/game base=b2c286c7e05c12eeb61326168890a08dec5a844f head=bb15fb83c6457c2114a7ff75c52d4ad0d48fe669 at=2026-12-28T16:48:20.896Z -->
# Review: 2091 Marazul close-up skin, wheel grip, and local music
Verdict: ship · risk: low · 14 files · 4 findings (0 critical, 0 high, 2 medium, 2 low)
Reviewer context: new session (gemini-4-neon reviewing claude-fable-5.2; commit `bb15fb83c6457c2114a7ff75c52d4ad0d48fe669` vs `4fb9163d68`)

## [medium] src/audio/music.ts:82-88 resuming a remembered track leaves `Rotation.#last` stale, allowing back-to-back repeats

In `Music.#start`, when `back` is within 180 s (`const t = back?.track ?? this.#rotation.draw(p)`), `this.#rotation` is never told that `t` is now playing. `Rotation.#last` stays set to whatever track played in the intervening place.

Concrete failure on the D-01 four-track set (`sea` fits `[01-leonida-sunset, 04-easy-coastline]`, `pursuit` fits `[03-hurricane-anthem]`):

1. In `sea`, `01` plays and ends, then `04` is drawn (`bag('sea')` is now empty, `#last` is `04`).
2. Switch to `pursuit` (`#on` saves `sea -> 04`; `draw('pursuit')` sets `#last = 03`).
3. Return to `sea` within 180 s (`#start` resumes `04` from `back`; `#last` remains `03` and `bag('sea')` stays empty).
4. `04` finishes (`src/audio/music.ts:69`) and `draw('sea')` (`src/audio/music.ts:47-52`) refills `[01, 04]`. Because `this.#last` is `03`, `bag.filter(t => t !== this.#last)` keeps both `01` and `04`, giving a 50% chance that `04` immediately replays after `04`. That violates the contract in `src/audio/music.ts:34` and `docs/lanes/audio.md:36` ("never the same one twice in a row").

`tests/audio.check.ts:269-273` does not catch this because after resuming `first` from `pursuit`, it sets `bad = true` instead of `end = true`.

Fix: add a `mark(t: Track) { this.#last = t }` helper on `Rotation` and call it when `#start` resumes `back.track` (do not call `heard(p, t)`, which would refill an empty bag and drop `t` for a full cycle). Add an audio check that ends a resumed track after the bag is empty and asserts the next draw differs.

## [medium] tests/grip.check.ts:34-41 wrap check accepts a straight finger grazing inside the rim and duplicates rim geometry

`tests/grip.check.ts:34-37` includes every mesh vertex of a finger with `d < 0.008` (8 mm outside the rim to 5 mm inside) and computes `wrap = 360 - gap`.

Concrete false-positive geometry: for a car rim (`rim = 14 mm`, outer capture radius `22 mm`), a completely straight finger penetrating 4.9 mm into the rim (`r = 9.1 mm`) cuts a chord spanning `2 * acos(9.1 / 22) = 131 degrees > 110 degrees` (even at `-3 mm`, `120 degrees`). For `runabout` (`rim = 19 mm`, outer capture radius `27 mm`), a straight line at `-4 mm` spans `2 * acos(15 / 27) = 112.6 degrees`. Two disconnected vertex clusters at `-60` and `+60` degrees also score `120 degrees` with nothing touching the middle.

This is visible in the diff: `src/people/hands.ts:29` sets the `helm` little finger to `[56, 15, 19]` (only `34 degrees` combined bend across the middle and tip joints), yet `q2/grip.log` passes (`deepest -5 mm, furthest off 2 mm, least round 112 degrees`). In addition, `tests/grip.check.ts:19,55` hardcodes rim half-thicknesses (`0.014`, `0.019`, `0.017`) that mirror `src/people/seat.ts:87-89` (`RIM + GRIP_IN`) rather than reading the wheel GLB geometry, and only checks straight wheels (`turn = 0`).

Fix: narrow the contact band (for example `d < 0.003`) and require inner-phalanx or angular-bucket coverage across the wrap arc rather than total chord width inside an 8 mm band.

## [low] src/people/draw/materials.ts:91 redundant `tbFlesh` varying duplicates `tbSkin.z`

Line 91 creates `flesh: attribute('eye', 'float').oneMinus().toVarying('tbFlesh')` right above line 94, which already packs `attribute('eye', 'float')` into `on.z` of `tbSkin` specifically to stay inside the 16 inter-stage variable cap (noted at lines 62 and 93). `tests/units.check.mjs:24` replaces fragment shaders with an empty `void main() {}`, so it does not catch varying-budget overflows.

Fix: compute `on` and `eye` before calling `skin(...)`, and pass `flesh: eye.oneMinus()`.

## [low] vite.config.ts:44-45 unchecked `lstatSync(f)` and 0-byte `416` on plain `GET`

Unlike `privateFiles` (`vite.config.ts:20`), `localMusic` calls `lstatSync(f).size` without `{ throwIfNoEntry: false }` and without re-checking `.isFile()`. If a file is deleted or swapped for a symlink between `list()` and `lstatSync(f)`, the handler either throws a 500 or follows the symlink. On a 0-byte audio file, `a = 0` and `b = -1` trigger `416 Range Not Satisfiable` even on a non-Range `GET` (the browser drops it as failed, so playback continues).

Fix: check `const st = lstatSync(f, { throwIfNoEntry: false }); if (!st?.isFile()) return refuse()` and handle `st.size === 0` before the Range check.

## Verification and audit summary

- Evidence reviewed: `q2` (`typecheck`, `check:grip`, `check:seat`, `check:audio` with 28 passed) and `q3` (`check:units` with 479 shaders / 168 materials / max 16 textures on WebGL2, `check:render` with 76 passed, `check:films`) all exited 0 on `bd7de60d32c2ab2f3619d1acab4d364843714d09`. `git diff bd7de60d..bb15fb83` only adds `docs/lanes/2091-handoff.md`.
- Pending gate before `specweave verify`: `q4` (`check:people` and headless music run `/Users/anton/.specwithcode/m4/scratch/2026-12-26-marazul-look/checks-2091/people-music.sh`) has not yet produced logs in `/Users/anton/.specwithcode/m4/scratch/2026-12-26-marazul-look/checks-2091/q4`.
- Security (`vite.config.ts` `/local-music`): allowlist from non-symlink `walk()`, loopback `remoteAddress` + `host` check, `sec-fetch-site: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `apply: 'serve'`, and `import.meta.env.DEV` gate keep local audio off builds and block traversal and cross-origin reads.
- Shader portability (`src/render/shaders/skin.ts`): falling `smoothstep` edges are reversed by `src/render/tsl.ts:82-86` for WebGL2, `texture(o.map).bias(2.5)` shares the sampler on `TextureNode`, no new texture units are added, and all divisors are clamped positive.
- Old-code check: both `tests/grip.check.ts` and the new `tests/audio.check.ts` checks fail against `4fb9163d68`.

Nits: `tests/audio.check.ts` has no unit coverage for the `/local-music` Vite middleware (`vite.config.ts:29-53`), relying on the queued `q4` headless music run.
