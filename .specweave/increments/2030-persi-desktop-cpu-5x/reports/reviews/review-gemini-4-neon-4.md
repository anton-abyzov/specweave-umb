<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=ca649b6ec8f475e420e81b5d3ac0fddbba1f83fd head=22b876b7a7a1efc98c22457e919e397f67247950 at=2026-12-25T03:23:28.506Z -->
# Review: PR #2032 (2030-persi-desktop-cpu-5x T-06, AC-04, D-03)
Verdict: fix first · risk: medium · 7 files · 4 findings (0 critical, 2 high, 1 medium, 1 low)
Reviewer context: new session (Gemini Neon on Antigravity, cross-family review of Claude Opus 5.6 PR)
Reviewed commit: `22b876b7a7a1efc98c22457e919e397f67247950` (base `ca649b6ec8f475e420e81b5d3ac0fddbba1f83fd`)

## Findings

### 1. [high] Visible window waits up to 5 seconds after returning from hidden when nothing was held

Location: `packages/client-runtime/src/state/backgroundGate.ts:29-32,52-54` and `apps/web/src/state/listGate.ts:8-12`

Failure sequence:

1. While the window is hidden (`document.hidden === true`), a running thread emits a progress update at `t = 10_000 ms`. `flush()` publishes it and sets `nextAt = shownAt + 5_000` (`15_000 ms`). `held` is now empty.
2. At `t = 10_100 ms`, the user switches back to the window (`document.hidden === false`). The `visibilitychange` listener in `apps/web/src/state/listGate.ts:10-12` calls `listGate.release()`, which invokes `flush()`.
3. Because `held.size === 0`, `flush()` returns early at `packages/client-runtime/src/state/backgroundGate.ts:32` without updating `nextAt`, which stays at `15_000 ms`.
4. At `t = 10_200 ms`, while the window is visible, the next progress update arrives and calls `hold()`. `hold()` computes `wait = nextAt - performance.now() = 4_800 ms` and schedules `setTimeout(flush, 4800)`.
5. All lists freeze progress updates for up to 5 seconds while visible, breaking D-03 (1 second while visible, 5 seconds while hidden).

Smallest fix: Store `lastShownAt` and `earnedMs` on flush instead of baking `restMs()` into `nextAt`, compute `deadline = lastShownAt + Math.min(LONGEST_REST_MS, Math.max(restMs(), earnedMs))` when scheduling, and reset `lastShownAt = Number.NEGATIVE_INFINITY` in `release()` when `held.size === 0`.

Proof: Proved by executable test (`prove_gate.mjs` TEST 1 against `packages/client-runtime/src/state/backgroundGate.ts`): `scheduledDelayMs: 4800` at `t = 10_200` with `hidden = false`.

### 2. [high] Slow-render backoff is bypassed when an update arrives before `queueMicrotask(rest)`, and fast urgent flushes overwrite prior earned rest

Location: `packages/client-runtime/src/state/backgroundGate.ts:35-55`

Failure sequence:

1. At `t = 10_000 ms`, `flush()` publishes inside `Atom.batch`, notifying React `useSyncExternalStore` listeners so React schedules its synchronous microtask render.
2. Synchronously at line 44, `rest()` runs before React renders (`shownAt - startedAt` is near 0), sets `nextAt = 11_000 ms`, and queues `queueMicrotask(rest)` at line 46.
3. Before microtasks drain (for example, a second WebSocket frame handled in the same turn, or a state write during React render/layout before the `rest` microtask runs), another progress update arrives and calls `hold()`. `hold()` sees `timer === undefined` and schedules `setTimeout(flush, 1000)` for `t = 11_000 ms`.
4. React then runs a slow 400 ms render (finishing at `t = 10_400 ms`), and `queueMicrotask(rest)` computes `earned = 3_600 ms` and sets `nextAt = 14_000 ms`.
5. `rest()` does not reschedule the existing `timer`, and `flush()` does not check `nextAt` when triggered by `timer`. At `t = 11_000 ms`, the timer fires and flushes 3,000 ms early, defeating `REST_PER_RENDER = 9` backoff.
6. Separately, if a fast urgent flush (`gate.now()`) runs at `t = 10_405 ms`, line 39 overwrites `nextAt` downward from `14_000 ms` to `11_405 ms` instead of taking `Math.max`. In addition, because `Atom.batch` has no `try/finally` and `nextAt` is not bumped before publishing, a synchronous `hold()` inside `Atom.batch` recurses into `flush()`, and a throwing subscriber skips `rest()` completely.

Smallest fix: Point `setTimeout` at a timer callback that re-checks `const wait = deadline() - performance.now(); if (wait > 0) { timer = setTimeout(onTimer, wait); return; } flush();`. Wrap `Atom.batch` in `try { ... } finally { rest(); queueMicrotask(rest); }`, keep `nextAt` monotonic with `Math.max`, and bump `nextAt` (or set a flushing flag) before `Atom.batch` so re-entrant `hold()` queues instead of recursing.

Proof: Proved by executable tests (`prove_gate2.mjs` TEST 2, TEST 3, TEST 5, and TEST 6c against `packages/client-runtime/src/state/backgroundGate.ts`): TEST 2 flushed at `t = 11_000` instead of `14_000` (3,000 ms early after a 400 ms render), TEST 3 lowered `nextAt` from `14_000` to `11_405` after a 1 ms urgent flush, TEST 5 flushed re-entrantly inside `Atom.batch`, and TEST 6c skipped `rest()` on throw.

### 3. [medium] `drop(key)` leaves a pending `setTimeout` active when `held` becomes empty

Location: `packages/client-runtime/src/state/backgroundGate.ts:60-62`

Failure sequence:

1. A progress update is held via `gate.hold(key, publish)`, scheduling a `setTimeout` for up to 5,000 ms while hidden.
2. Every gated atom holding an update unmounts (environment removal, view teardown, or `registry.dispose()`), or the source reverts to `shown` (`next === shown` at line 85).
3. `gate.drop(key)` deletes `key` from `held` so `held.size === 0`, but never cancels `timer`.
4. The pending timer remains scheduled until expiry, retaining the gate closure and leaking an active timer after `registry.dispose()`.

Smallest fix: In `drop(key)`, after `held.delete(key)`, add `if (held.size === 0 && timer !== undefined) { clearTimeout(timer); timer = undefined; }`.

Proof: Proved by executable test (`prove_gate2.mjs` TEST 4 against `packages/client-runtime/src/state/backgroundGate.ts`): `timersBeforeDispose: 1`, `timersAfterDispose: 1` (`leakedDelayMs: 5000`).

### 4. [low] `plainThreadMentions.ts` scans 3-character prefix buckets at mid-word positions and skips the `WeakMap` cache when `exclude` is non-empty

Location: `apps/web/src/studio/plainThreadMentions.ts:129-139,168`

Failure sequence:

1. In `linkProse`, every character index `at` calls `index.get(startKey(folded, at))?.find(...)` before checking `WORD_CHAR.test(prose[at - 1])` inside `isMention`. When many titles share a 3-character prefix such as `"Fix "` or `"The "`, ordinary words like `"prefix"`, `"suffix"`, `"fixture"`, or `"other"` trigger full linear scans of that bucket even though they can never match at a mid-word start.
2. In `linkPlainThreadMentions` at line 168, any call with a non-empty `exclude` set bypasses `mentionIndex(threads)` and rebuilds and sorts the entire index on every call (no production caller passes `exclude` today, only tests, though the docstring expects coordinator pages to pass it).

Smallest fix: Skip mid-word starts before the bucket lookup with `if (at > 0 && WORD_CHAR.test(prose[at - 1])) continue;`. For `exclude`, look up `mentionIndex(threads)` and check `!exclude.has(candidate.id)` during candidate matching (duplicate titles are already dropped to `null` before `exclude` in `buildMentionIndex`).

Proof: Proved by benchmarks (`bench_mentions.mjs` and `task-141.log`) and code trace. With 500 `"Fix ..."` titles and 22 KB of prose containing mid-word `"fix"` words, scanning took 13.77 ms (versus 4.86 ms for similar-length word-boundary prose). With 2,000 `"The ..."` titles and 50 KB of `"the "` prose, scanning took 3,082 ms (still 47x faster than the old regex at 143,877 ms).

## Checked and clean

- **Attention-asking changes never wait (`packages/client-runtime/src/state/threadShell.ts:63-99`)**: Audited all 80 fields of `OrchestrationV2ThreadShell` (`packages/contracts/src/orchestrationV2.ts:2483-2658`) and tested `sameApartFromProgress` via `Schema.toEquivalence` across all 73 non-omitted fields (`status`, `activityRunStatus`, `pendingRuntimeRequest`, `hasActionableProposedPlan`, `reportedBlocker`, `reportedWait`, `lastError`, `lastErrorClass`, `usageLimitResetAt`, `heldQueuedCount`, `lostBackgroundWork`, `pendingBackgroundTasks`, `snoozedUntil`, `snoozedAt`, `settledOverride`, `settledAt`, `unsettledAt`, `lifecycleSummary`, `lastVisitedAt`, `title`, `archivedAt`, `deletedAt`, `pinnedAt`, `pinOrderKey`, `activeOrderKey`, `pullRequests`, `lineage`, `forkedFrom`, `executionState`, `limitRecovery`, `latestRunCompletedAt`). Audited all usages of the 7 omitted fields (`updatedAt`, `activeRunActivityAt`, `activeWork`, `latestVisibleMessage`, `planProgress`, `itemCount`, `visibleItemCount`) across `apps/web/src/`, `packages/client-runtime/src/`, and `packages/shared/src/`; `sameThreadWait` covers `activeWork?.waitThreadId` and `activeWork?.kind === "thread"`.
- **No lost updates or time-travel (`packages/client-runtime/src/state/backgroundGate.ts:67-91`)**: Verified via code trace against `effect/reactivity` `AtomRegistry.js` and Node tests that `publish()` always reads fresh `get.once(source)`, thread removal and snapshot clearing flush immediately (`shown.length !== next.length`), environment removal drops the gate entry via `get.addFinalizer` while `AtomRegistry` ignores `setSelf` on disposed nodes, remounting reads fresh state, and a second `AtomRegistry` gets its own `key` and `shown`.
- **List agreement and click actions (`packages/client-runtime/src/state/threadShell.ts:144-365`, `apps/web/src/state/threads.ts`)**: Audited every web consumer of `environmentThreadShells.*`. All list, sidebar, overview, board, and attention atoms read `listedThreadsAtom` / `listedThreadIndexAtom`, while single-thread reads (`threadShellAtom`, `environmentThreadsAtom`) stay live. Click handlers (`NextNeedsYouShortcut.tsx:171`, `useComposerAppCommands.ts:77`, `useThreadActions.ts:140,482`, `useProjectPaneSelection.ts:364,377`) depend on non-progress fields that flush synchronously.
- **Clock jumps and throttled timers**: `backgroundGate.ts` uses monotonic `performance.now()` rather than `Date.now()`, clamps earned rest to `LONGEST_REST_MS` (5,000 ms) even across sleep during a flush, and does not burst after OS timer throttling.
- **Title lookup equivalence (`apps/web/src/studio/plainThreadMentions.ts`)**: Verified across all 1,114,112 Unicode code points (`0x0000..0x10FFFF`) that `fold(ch).length === ch.length` holds for every code point. Differential tests against `ca649b6ec8:apps/web/src/studio/plainThreadMentions.ts` confirmed matching behavior on overlapping titles, quotes, cues, periods, surrogate pairs, and `startKey` hash collisions, with cleaner handling of Greek final/medial sigma (`ς`/`σ`) and only a negligible edge-case difference when two live threads have NFC `"İstanbul"` and NFD `"i\u0307stanbul"`.
- **Focused existing tests**: `packages/client-runtime/src/state/threadShell.test.ts` (9/9 passed) and `apps/web/src/studio/plainThreadMentions.test.ts` (8/8 passed).

## Not checked

- Full repository test suites, full web production build (`vite build`), repo-wide typecheck, lint, and live desktop Electron runtime CPU/FPS profiling under real streaming workloads.
