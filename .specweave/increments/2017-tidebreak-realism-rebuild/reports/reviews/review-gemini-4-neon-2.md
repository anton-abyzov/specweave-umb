<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=openai depth=deep repo=. base=b07f96e0bceb03b2d22a8134b363a3389a003978 head=ae22f2525ab8042ccc59cb8461d7bf3fbec5f160 at=2026-12-29T15:07:27.897Z -->
# Review: 2017-tidebreak-realism-rebuild (round 2)
Verdict: ship · risk: low · 3 files · 0 findings (0 critical, 0 high, 0 medium, 0 low)
Reviewer context: fresh cross-family session (gemini-4-neon reviewing claude-opus-5-6)
Reviewed commit: ae22f2525ab8042ccc59cb8461d7bf3fbec5f160 (game diff `a2cf98c2d9..ae22f2525a` plus uncommitted spec edits in `2017-tidebreak-realism-rebuild/spec.md` and `2056-marazul-living-world/spec.md`)

## Findings
None. All round 1 findings are resolved or withdrawn, and the narrowed spec matches the saved evidence without claiming any known failure as passed.

## Round 1 disposition and verification

### 1. High (round 1): AC-06 two-player three-route evidence and `tests/net.check.ts` diff (`a2cf98c2d9..ae22f2525a`) — resolved
The test-only diff in `tidebreak-run/game/tests/net.check.ts` is honest, uses only player-available inputs, and does not hide an AC-06-blocking game fault:
- `Walker.walk` (`tests/net.check.ts:1164-1186`) rotates `ctx.input.script.move` sideways and slightly back (`c = -0.2`, `n = side * 0.98`, unit magnitude) for 0.9 s when blocked for more than 20 ticks by a person within 0.75 m ahead. The world-space `ahead` transform matches `Playtest.walk` (`src/mission/playtest.ts:66`), mutates no game state, and represents ordinary movement around solid NPCs introduced by T-18.
- `Driver.use` (`tests/net.check.ts:1221-1231`, `1453`) retries `super.use` up to 4 times only when `this.grips` incremented during the hold, preventing time spent struggling free of a guard's grip from counting against `Playtest.use`'s hold timeout (`src/mission/playtest.ts:85-86`). It uses only normal `interact` input.
- `Driver.stow` (`tests/net.check.ts:1384-1385`) stops pressing `enter` once `c.seats.includes(actor.me.id)`, matching single-press boarding in `Playtest.board` (`src/mission/playtest.ts:93-97`) instead of re-pressing every 0.25 s during the walk-to-door phase. The underlying double-tap defect (a second `enter` press while walking to seat 0 sees `c.seats[0] === me.id` as occupied in `src/cars/service.ts:356` and `src/player/control.ts:252,321`, cancelling the seat-0 walk at `src/people/vehicle.ts:155` and boarding back seat 2) is a real minor UX bug, not a blocker for completing the heist, and is transparently documented in `2017-tidebreak-realism-rebuild/spec.md:41` and carried forward in `2056-marazul-living-world/spec.md:61`.
- Saved logs confirm all three uncut two-player routes pass at `ae22f2525a` (`reports/closing/two-players/side.log` 8,000 CR, `east.log` 8,000 CR, `west.log` 7,000 CR per player, all `journey ok`) alongside `reports/closing/two-players/check-net.log` (`net ok in 99.5 s`, exit 0), and `reports/closing/two-players-before/` confirms the three pre-fix failures reproduced identically on `a2cf98c2d9` and live `4fb9163d68`.

### 2. Medium (round 1): `tidebreak-run/game/src/ai/helm.ts:53` `this.#side &&` guard — withdrawn
History (`git show 741ae44` and `e75c2f6`) confirms `error = off + this.#bend` was the standing forward steering law and the opposite-sign override was introduced for committed turn-arounds (`#side`). Because removing `this.#side &&` empirically regressed story launches and no concrete failing game scenario is established against the candidate suites, this finding is dropped.

### 3. Low (round 1): generated clip count and legacy evidence links — resolved
- `spec.md:33` now accounts for all 39 SprongMotion-100K generated clips across all five packs (6 vaults/climbs, 13 falls/heavy hits, 3 balance, 15 gestures/stops, 2 idles), matching `docs/assets/movement.tsv`.
- `spec.md:83` now dates the linked legacy logs to December 24, 2026 (`d306b24` or earlier), points candidate runs to `reports/closing/`, and notes that the fourth solo run (`live.log`) was not repeated.

## Spec compliance check
- Ticked criteria `AC-01`, `AC-03` (narrowed), `AC-04`, `AC-05`, `AC-06`, and `AC-08` are supported by the candidate logs at `a2cf98c2d9` (`66 of 66 passed`, `reports/closing/{drive,pier,full,front,west,gpu}.log`) and `ae22f2525a` (`reports/closing/two-players/{side,east,west,check-net}.log`).
- Unchecked `AC-02` and `AC-07` have matching `accept-skip` records in `ledger.jsonl` and explicit limitation statements in `spec.md:32,34`.
- Split/failed items (old `AC-03` generated clips and old `AC-09`/T-18 full contact scan with `forklift` and `pier_lifebuoy` at 4.4 cm vs 3 cm limit, non-solid quay ladder grab rails, and arm wall overlap) are explicitly described as failed/split in `spec.md:33,35` and tracked in `2056-marazul-living-world/spec.md:37,45,59`.

## Nits
- `.specweave/increments/2017-tidebreak-realism-rebuild/spec.md:41`: mentioning that the back-seat double-press fault is carried in `2056-marazul-living-world/spec.md:61` would match the cross-reference style in the table above.

## Not checked
- Read-only review per instructions: no tests, builds, browsers, or simulations were executed; all pass claims rely on inspecting source/test diffs and saved logs at `a2cf98c2d9` and `ae22f2525a`.
- Visual inspection of rendered frames, WebGPU captures, and `/private/private.glb` renders was not performed.
