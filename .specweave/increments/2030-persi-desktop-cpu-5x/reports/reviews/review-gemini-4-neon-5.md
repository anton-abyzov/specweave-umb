<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=e250c67c70cebe8d076f659cfcae3a67e3d71b35 head=2b086ad4ab1d9a0e47bffaad4afcc5b91c12b48e at=2026-12-25T03:37:38.672Z -->
# Review: PR #2032 Round 2 (2030-persi-desktop-cpu-5x T-06, AC-04, D-03)
Verdict: ship · risk: low · 4 files · 0 findings (0 critical, 0 high)
Reviewer context: new session (Gemini Neon on Antigravity, cross-family review of Claude Opus 5.6 PR)
Reviewed commit: `2b086ad4ab1d9a0e47bffaad4afcc5b91c12b48e` (diff from round 1 `22b876b7a7a1efc98c22457e919e397f67247950`, base `ca649b6ec8f475e420e81b5d3ac0fddbba1f83fd`)

## Findings

None. All four findings from round 1 (`review-gemini-4-neon-4.md`) are resolved in `2b086ad4ab1d9a0e47bffaad4afcc5b91c12b48e`, and no regressions were found in the four changed files.

## Checked and clean

- **Round 1 finding 1 closed (`packages/client-runtime/src/state/backgroundGate.ts:28-30,58-63,77-80`)**: `release()` resets both `shownAt` and `restedAt` to `Number.NEGATIVE_INFINITY` before `flush()`, and `showWhenRested()` computes `Math.max(restedAt, shownAt + restMs()) - performance.now()` dynamically. Verified by proof test (`verify_round2.ts` TEST 1) that returning from hidden with `held` empty shows the next progress update immediately and paces subsequent visible updates at 1,000 ms, and (TEST 7) that hiding the window mid-timer extends the wait to 5,000 ms on timer expiry.
- **Round 1 finding 2 closed (`packages/client-runtime/src/state/backgroundGate.ts:40-63`)**: `setTimeout` now invokes `showWhenRested`, which re-checks `Math.max(restedAt, shownAt + restMs()) - performance.now()` and reschedules when a microtask render earned more rest. `restedAt` is monotonic via `Math.max`, `rest()` and `queueMicrotask(rest)` run in `finally`, and `shownAt` is set before `Atom.batch`. Verified by proof tests (`verify_round2_fix.ts` TEST 2, `verify_round2.ts` TEST 3, TEST 5, TEST 6): a 400 ms microtask render delays a pre-microtask `hold()` until `t = 14_000` (+3,600 ms rest), a fast urgent `now()` at `t = 10_405` preserves `restedAt = 14_000`, re-entrant `hold()` during `Atom.batch` defers instead of recursing, and a throwing subscriber still records rest in `finally`.
- **Round 1 finding 3 closed (`packages/client-runtime/src/state/backgroundGate.ts:31-34,73-76`)**: `drop(key)` calls `stopWaiting()` whenever `held.size === 0`. Verified by proof tests (`verify_round2_fix.ts` TEST 4 and TEST 4b) that both `registry.dispose()` and reverting `source` to `shown` cancel the pending `setTimeout` (`timersAfterDispose: 0`, `timersAfterRevert: 0`).
- **Round 1 finding 4 closed (`apps/web/src/studio/plainThreadMentions.ts:67-93,109-140,160-180`)**: `linkProse` skips mid-word starts (`at > 0 && WORD_CHAR.test(prose[at - 1]!)`) before scanning bucket candidates, and `linkPlainThreadMentions` reuses the `WeakMap`-cached `mentionIndex(threads)` while filtering `!exclude.has(candidate.id)` during matching. Duplicate-title collapsing still happens prior to `exclude` in `buildMentionIndex`. Verified via benchmarks and 20,000-text differential fuzzing (`verify_mentions.ts`): mid-word prose scanning sped up 3.7x (4.727 ms to 1.283 ms), repeated calls with non-empty `exclude` sped up 7.3x (46.41 ms to 6.353 ms), and the only difference vs base `ca649b6ec8` across adversarial and fuzzed inputs is the intended fix where a mid-word match no longer consumes and hides a valid following title.
- **Focused test suites**: `packages/client-runtime/src/state/threadShell.test.ts` (9/9 passed) and `apps/web/src/studio/plainThreadMentions.test.ts` (8/8 passed) on Node v22.20.0.
- **Read-only checkout**: Confirmed `git status --short` is clean in `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/app-paced` at `2b086ad4ab1d9a0e47bffaad4afcc5b91c12b48e`.

## Not checked

- Code outside `git diff 22b876b7a7..2b086ad4ab` that round 1 already passed, full repository test suites, full web production build (`vite build`), repo-wide typecheck, lint, and live desktop Electron runtime CPU/FPS profiling.

Nits: in `backgroundGate.ts:42-46,77-80` a same-tick `release()` called before a prior `flush()` microtask drains lets that microtask overwrite `shownAt`/`restedAt` (cannot happen via browser `visibilitychange` in `listGate.ts:10-12`), and in `backgroundGate.ts:41-55` a re-entrant `hold()` inside a synchronous `Atom.batch` longer than `restMs()` would still recurse (no current subscriber writes back synchronously).
