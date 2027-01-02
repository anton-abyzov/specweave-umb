<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=openai depth=deep repo=tidebreak-run/game base=b2c286c7e05c12eeb61326168890a08dec5a844f head=ae22f2525ab8042ccc59cb8461d7bf3fbec5f160 at=2026-12-29T15:58:26.796Z -->
# Review: 2017-tidebreak-realism-rebuild (round 3)
Verdict: ship · risk: low · 21 files · 2 findings (0 critical, 0 high, 0 medium, 2 low)
Reviewer context: fresh cross-family session (gemini-4-neon reviewing claude-opus-5-6)
Reviewed commit: ae22f2525ab8042ccc59cb8461d7bf3fbec5f160 (tidebreak-run/game diff `f88fa18002..ae22f2525a`; umbrella HEAD `3d4345d17d16c0e876c9922b999cafeda72c448a`; `reports/verify.md` at 2026-12-29T15:52:58.952Z)

## Findings

### [low] scripts/tidebreak-suites.mjs:42 silently skips missing step suites
`const steps = ['step', 'step-query', 'step-cars', 'step-contact'].filter(name => existsSync(\`tests/${name}.check.ts\`))` drops any missing file instead of failing (unlike `tidebreak-run/game/tools/check-all.mjs:17`, which records `MISSING` and exits 1). Concrete failing case: if `tests/step-cars.check.ts` is deleted or renamed while `package.json` `prove:step` still expects it, `tidebreak-suites.mjs` runs 65 suites and exits 0 (`65 of 65 passed`). At `ae22f2525a` all four `tests/step*.check.ts` files exist and passed in `reports/verify.md`, so increment 2017 is unaffected. Fix: remove the `existsSync` filter (or record a `MISSING` failure) so a missing step suite fails the run.

### [low] scripts/tidebreak-suites.mjs:19,29 detached child groups can outlive timeouts
Each child runs with `{ detached: true }` (`scripts/tidebreak-suites.mjs:19`). On per-suite timeout (`LIMIT = 20 * 60_000`), line 29 sends only `SIGTERM` to `-child.pid` with no `SIGKILL` fallback, and the parent installs no `SIGTERM`/`SIGINT` handler to forward termination to active child groups. Concrete failing case: if a suite ignores `SIGTERM` or `specweave verify --timeout` kills the parent runner early, up to 8 detached `npm`/`tsx` process groups can remain running on the shared M5 machine (and on Windows `process.kill(-child.pid, 'SIGTERM')` throws and is swallowed). Neither case produces a false pass (`late ? 'TIMEOUT'` overrides exit 0 after `SIGTERM`, and an outer timeout fails `specweave verify`). Fix: track active child PIDs, escalate `SIGTERM` to `SIGKILL` after a short grace period, and clean up active child groups on parent `SIGTERM`/`SIGINT`.

## Verification of review items

### A. Umbrella HEAD (`3d4345d17d16c0e876c9922b999cafeda72c448a`) and `scripts/tidebreak-suites.mjs`
- **No false pass on failure, timeout, or crash:** non-zero exits (`code !== 0`), signal crashes (`code === null`), spawn errors (`finish(null)`), and timeouts (`late ? 'TIMEOUT'`) all classify as non-`pass` and exit 1.
- **Suite completeness vs `tools/check-all.mjs`, `package.json`, and `tests/story.check.ts`:** runs all 66 suites — 2 sequential timed suites (`check:cars`, `check:people`), 5 slow suites (`check:rivals`, `check:leads`, `check:net`, `check:push`, `check:mission`), all 31 jobs covering all 32 `parts` in `tests/story.check.ts:767-769` (replacing `check:story`), all 4 `prove:step` checks (`step`, `step-query`, `step-cars`, `step-contact`, which `tools/check-all.mjs` does not run), plus `typecheck` and the remaining 23 `check:*` scripts. `check:contact` is omitted directly because `tests/people.check.ts:596-602` runs `tests/contact.check.ts` via `spawnSync` and asserts `result.status === 0`. Non-`check:*` scripts (`build`, `built:geometry`, `net:soak`, `net:browsers`, `net:worker`) are excluded here just as in `tools/check-all.mjs`.
- **Effect on other increments and SpecWeave commands:** `workspace.repos` (`tidebreak-game` at `tidebreak-run/game`, prefix `TBG`) and `testing.ownerCommands["tidebreak-run/game"]` only apply when an increment's task `Files` name `tidebreak-run/game` or `tidebreak-run/game/...` (`strict-close.ts:88-142`, `closure-gate.ts:248-314`). Only active `2017` and paused `2056` match; completed legacy `tidebreak-run` increments are unaffected. Missing `tidebreak-run/game` folders and absent `sync` blocks are handled cleanly by `workspace/context.ts:40-49`, `umbrella-detector.ts:523`, `import-coordinator.ts:925`, `template-creator.ts:387-405`, and `tests/strict-owner-verification.sh` (`validateSyncTargets` only returns a non-blocking warning string).

### B. `reports/verify.md` and `spec.md` alignment
- `reports/verify.md` and `reports/verify.json` (2026-12-29T15:52:58.952Z) record `PASS` (`strictClose.errors: []`, `ledgerMalformed: 0`): 3 umbrella `testing.commands`, `node ../../scripts/tidebreak-suites.mjs` in `tidebreak-run/game` (exit 0, 1307 s, `66 of 66 passed` at `ae22f2525ab8`), and explicit `reports/closing/receipt.sh` (exit 0).
- `spec.md` matches: `AC-01`, `AC-03` (narrowed), `AC-04`, `AC-05`, `AC-06`, and `AC-08` are ticked (`[x]`, `met`); `AC-02` and `AC-07` are unticked (`[ ]`, `mixed`) with matching `accept-skip` records in `ledger.jsonl`. No known failure is described as passed: old `AC-03`, old `AC-09`/T-18 full contact scan (`forklift` and `pier_lifebuoy` at 4.4 cm), `AC-02` frame time and day/dusk pictures, `AC-07` untested hearing/reactions, and the double-tap `enter` back-seat bug remain explicitly documented as failed or unproven.

### C. Game code diff (`git diff f88fa18002..ae22f2525a`)
- Re-inspected all 19 changed files (294 insertions, 68 deletions) in `tidebreak-run/game`. Round 2 conclusions stand unchanged with 0 findings on the game code at `ae22f2525ab8042ccc59cb8461d7bf3fbec5f160`.

## Nits
- `scripts/tidebreak-suites.mjs:36-38`: splitting `jobs = [...]` on `", "` and slicing `(1, -1)` is brittle to formatting changes (it fails loudly via `TypeError` rather than falsely passing, but matching quoted literals with `/'[^']+'/g` would be more resilient).

## Not checked
- Read-only review per instructions: no test suites, builds, browsers, or simulations were executed; pass claims rely on `reports/verify.md`, `reports/verify.json`, `reports/closing/`, and source inspection.
- Visual inspection of rendered frames, WebGPU captures, and `/private/private.glb` renders was not performed.
