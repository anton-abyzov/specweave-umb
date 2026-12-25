<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=../../../.specwithcode/m4/scratch/2026-12-24-renderer-cpu/app-paced base=85a529ecfb1365eecf8622fa74462171cfdb296a head=3a9d6b8714821228b98b41e8ea06190aca2ffc40 at=2026-12-25T09:07:05.546Z -->
# Review: Persi PR 2052 (round 2)
Verdict: ship
Reviewer context: fresh session, Gemini 4 Neon on Antigravity reviewing Claude Opus 5.6.

Reviewed `85a529ecfb1365eecf8622fa74462171cfdb296a..3a9d6b8714821228b98b41e8ea06190aca2ffc40` (change since round 1: `15b21893bef8bf6d31a11897cdd36cb6a47835d8..3a9d6b8714821228b98b41e8ea06190aca2ffc40`). Two files. No critical, high, or medium findings; 1 low finding.

## [low] `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/app-paced/apps/server/src/orchestration-v2/ShellSnapshotCache.ts:325-329` Interruption retry wraps `Lead` as well as `Join`

A caller enters `get` with `maxAgeMs` set and takes the `Lead` branch in `sharedRead`. If `read` itself fails with a pure interrupt cause (for example `Effect.interrupt` or awaiting an interrupted internal deferred or fiber while the caller fiber itself is not externally interrupted), `sharedRead` fails with `Cause.hasInterruptsOnly` true and no `_interruptedCause` on the caller fiber. Both `Effect.catchCauseIf(Cause.hasInterruptsOnly, ...)` handlers in `get` catch it, running `read` three times (first `shared`, second `shared`, then `readAndStore`) instead of propagating the interrupt.

Separately, if a caller calls `cache.get({ maxAgeMs })` inside `Effect.uninterruptible` and `read` re-enables `Effect.interruptible`, an external `Fiber.interrupt(caller)` leaves `fiber.interruptible` false at `catchCauseIf`, so `get` runs a retry read for an already-interrupted caller before the outer `Effect.uninterruptible` exits with interruption.

Neither case triggers with the current production callbacks (`ProjectionStore.ts` and `nodeSqliteClient.ts` only use `Effect.uninterruptibleMask` and do not emit `Effect.interrupt` from `read` or `refresh`).

Fix: keep the interruption retry bound on `case "Join"` (wrapping only `Deferred.await(decision.flight.result)` with a retry budget in `sharedRead`, falling back to `readAndStore` after two joined-flight interruptions).

## Checks

All 13 tests in `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/app-paced/apps/server/src/orchestration-v2/ShellSnapshotCache.test.ts` passed (`vp test run`, 372 ms). Only this file ran.

1. Order vs counters and purge guard (`ShellSnapshotCache.ts:78-79, 155-158, 169, 227-238, 277, 313, 328, 334-341, 357-362`): `generation`, `commits`, and `readsStarted` are strictly non-decreasing (with `order` strictly increasing) and captured synchronously in `startRead()`. Whenever `a.order < b.order`, `a.generation <= b.generation` and `a.commits <= b.commits` hold, so `order` and the counters cannot disagree. `reset` increments `generation`, sets `lastReset = generation`, and clears `entries` and `flights`; any pre-purge read (shared, exact, or private fallback) has `started.generation < lastReset` and skips storing at line 227.
2. Interruption and failure handling (`ShellSnapshotCache.ts:255-303, 321-331`, checked against `effect@4.0.1` `internal/core.js:338-368` and `internal/effect.js:114, 1982-2033` plus runtime probes): for any normal interruptible caller, `Fiber.interrupt(caller)` sets `_interruptedCause` and skips both `catchCauseIf` handlers across `Cached`, `Join`, `ReadAfter`, and `Lead`; it neither swallows the caller's interruption nor runs a read for a gone caller. `Cause.hasInterruptsOnly` returns false for typed failures (`Fail`), defects (`Die`), combined causes, and empty causes, so real failures never retry.
3. Private fallback isolation (`ShellSnapshotCache.ts:212-240, 327-331`, `ProjectionStore.ts:8327-8460`): exact reads (`maxAgeMs === undefined`) already run `readAndStore` outside `flights`. The fallback evaluates `startRead()` and `entries.get(key)` synchronously when triggered, preserving unique `order`, `started.generation >= base.generation`, and `shows(started, asked)`. Concurrent `refreshShellSnapshot` calls sharing a `base` do not mutate `previous` or `shellSnapshotBases`. Storing checks `lastReset` and `previous.order < started.order`, and `Effect.map(view)` still runs after the fallback so `unsettledOnly: true` callers store the full-location snapshot and receive the filtered view.
4. Test coverage (`ShellSnapshotCache.test.ts:249-366`):
   - `waiting callers share one read however many writes land meanwhile` proves 4 `maxAgeMs: 0` callers behind a stale flight share 1 refresh while another write lands during it, and a later caller sees the later write.
   - `a read that finishes late never replaces one that started after it` proves late read 1 never overwrites read 2 at equal clock time, both with equal counters (`writes = 0`) and advancing counters (`writes = 1`).
   - `waiting sweeps share one new read when the running read is interrupted` uses `startImmediately: true` so all 3 followers join read 1 before `leader` is interrupted and proves 1 new read (`reads() === 2`) serves all 3 waiting sweeps.
   - `a waiting sweep reads alone once two reads it shared were cut short` proves `last` finishes with read 4 after two interrupted shared reads where sharing a third read (read 3 = `Effect.never`) would wait forever. Minor caveat: `third` also hits its second cut, so `flights` is empty when `last` runs read 4, and the test relies on `Deferred` observer order and the preceding test to cover 1-cut sharing.
