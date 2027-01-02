<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=tidebreak-run/game base=b2c286c7e05c12eeb61326168890a08dec5a844f head=35690cf064ecc1cd154719e16439d3f888172f01 at=2026-12-29T07:11:42.122Z -->
# Review: 2091 Marazul close-up skin, wheel grip, and local music (round 3)
Verdict: ship · risk: low · 1 file · 3 findings (0 critical, 0 high, 1 medium, 2 low)
Reviewer context: new session (gemini-4-neon reviewing claude-fable-5.2; post-verify delta `5fa3f7c7ee52632b2d406ba392ca6a48ca3282a7..35690cf064ecc1cd154719e16439d3f888172f01` on `look/2091-skin-grip-music` in `tidebreak-run/game`)

## [medium] tests/grip.check.ts:34-41 carried over from rounds 1 and 2: 8 mm wrap band and straight wheel only

Unchanged per the owner's December 28, 2026 decision to stop further pose fitting. Documented as a known limitation in `/Users/anton/Projects/github/specweave-umb/.specweave/increments/2091-marazul-skin-grip-music/spec.md` ("State, December 29, 2026"), `docs/lanes/2091-handoff.md:41`, and `ledger.jsonl:9`. Non-blocking.

## [low] tests/people.check.ts:562-565 carried over from round 2: `helm` mirrors `holdAt`'s `.016` and `.005` offsets

Unchanged per the owner's December 29, 2026 decision to keep the fitted grip and measure the crease under the fingers; the realism lead reviewed `5fa3f7c7` and agreed, and finger-to-rim contact is covered by `check:grip`. Non-blocking.

## [low] /Users/anton/.specwithcode/m4/scratch/2026-12-26-marazul-look/checks-2091/receipt.sh:7-8 checks line count only, so it could pass with a missing check

`receipt.sh:7` checks `[ "$(wc -l < "$Q/SUMMARY" | tr -d ' ')" = 8 ]` and `receipt.sh:8` checks `grep -v ' exit 0 ' "$Q/SUMMARY"`. For `last.sh:6`'s output format (`<name> exit <code> <sec> s`), a red check fails line 8 reliably. However, because `last.sh:6` appends via `tee -a "$OUT/SUMMARY"` and `receipt.sh:7` never checks the set of 8 required check names (`typecheck`, `audio`, `grip`, `seat`, `units`, `render`, `films`, `people`) or deduplicates them, a partial re-run with duplicate green lines (for example, 4 checks run twice without `people`) would have 8 lines matching `' exit 0 '` and exit 0 with a missing check. Neither `last.sh` nor `receipt.sh` verifies that `q7/<name>.log` exists or that the scratch checkout had a clean working tree when `q7/REV` was recorded.

Direct inspection of `q7` confirms the actual run is honest and complete: `q7/SUMMARY` lists all 8 distinct required checks with `exit 0`, every `q7/*.log` file confirms pass (`people.log` ends `people ok, 24 parts in 526.1 s` with `helm` at `0.5 cm`), `q7/REV` is `5fa3f7c7ee52632b2d406ba392ca6a48ca3282a7`, and `/Users/anton/.specwithcode/m4/scratch/2026-12-26-marazul-look/game` is clean at `35690cf064ecc1cd154719e16439d3f888172f01`. Fix (if reused in later increments): match each expected check name explicitly with an anchored regex `^<name> exit 0 [0-9]+ s$` and verify `git status --porcelain` was empty before running checks.

## Scope and verification audit

- **Diff since round 2**: `5fa3f7c7ee52632b2d406ba392ca6a48ca3282a7` is the direct parent of `35690cf064ecc1cd154719e16439d3f888172f01`. `git -C /Users/anton/Projects/github/specweave-umb/tidebreak-run/game diff --stat 5fa3f7c7 35690cf` touches only `docs/lanes/2091-handoff.md` (`9 insertions(+), 11 deletions(-)`). No code or test files changed. The round 2 nit on the stale red `helm` note is resolved.
- **Verification report**: `/Users/anton/Projects/github/specweave-umb/.specweave/increments/2091-marazul-skin-grip-music/reports/verify.md` is `PASS` (December 29, 2026, `2026-12-29T07:08:10.802Z`). Its 4th command runs `receipt.sh` (exit 0) and confirms `35690cf` differs from checked `5fa3f7c7` only under `docs/`.
- **Underlying `q7` logs**: `q7/typecheck.log` (0 bytes, exit 0), `q7/audio.log` (`all 29 audio checks passed`, exit 0), `q7/grip.log` (`ok grip: deepest -5 mm, furthest off 2 mm, least round 112 degrees`, exit 0), `q7/seat.log` (`seats ok: 13 inertias, 9 cabins, 120 bodies`, exit 0), `q7/units.log` (`479 shaders, 168 materials, none reads more than 16 textures on WebGL2`, exit 0), `q7/render.log` (`render: 76 checks passed`, exit 0), `q7/films.log` (`films ok (0.5 s)`, exit 0), and `q7/people.log` (`people ok, 24 parts in 526.1 s`, `helm` mara and rio `0.5 cm` from the middle of the rim, `2.2 cm` from the knob, exit 0).
- **Ledger audit** (`/Users/anton/Projects/github/specweave-umb/.specweave/increments/2091-marazul-skin-grip-music/ledger.jsonl`): no line claims more than the logs show.
  - `T-01` (`ledger.jsonl:7`): counts (`479 shaders, 168 materials, none over 16 textures`, `76 passed`) match `q7/units.log` and `q7/render.log`; `/Users/anton/.specwithcode/m4/scratch/2026-12-26-marazul-look/lab/cmp_rio.png` exists from December 26, 2026 (pre-merge); post-merge drops are stated plainly.
  - `T-02` (`ledger.jsonl:9`): metrics (`deepest 5 mm`, `furthest 2 mm off`, `least round 112 degrees`, Mara and Rio on four cars and both boats `runabout` and `rescue`, `24 parts`, `helm 0.5 cm`) match `q7/grip.log`, `tests/grip.check.ts`, `q7/seat.log`, and `q7/people.log`; the open `grip.check.ts` medium finding is disclosed.
  - `T-03` (`ledger.jsonl:11`): `29 passed` matches `q7/audio.log`; old-player failure matches `q6/audio-on-old-player.log` (`1 FAILED`, `'b' !== 'a'`); headless `TB_MUSIC_DIR` run on `54655a04` (`q5/REV`) matches `q5/music-run.log` (no `src/audio/` or `vite.config.ts` changes between `54655a04` and `35690cf`); explicitly discloses that no production build was run and relies on `apply: 'serve'` in `vite.config.ts:30` (verified, and no music files exist in the branch diff).
  - Accepted skips (`ledger.jsonl:12-13`): `AC-01` (`node tools/scene.mjs opening --shots asks,answers`) and `AC-04` (`frame time comparison`) accurately reflect the owner's December 28, 2026 scope change recorded in `spec.md`.

Nits: `docs/lanes/2091-handoff.md:37` attributes the earlier `helm` failure to `c964ba59`, though `check:people` ran on `54655a04` (`q5`, only `tests/audio.check.ts` differed in `c964ba59`).
