<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=antigravity depth=standard repo=repositories/anton-abyzov/specwithcode base=b1d5af0e90708733713892a31c55170012787f39 head=b1d5af0e90708733713892a31c55170012787f39 at=2026-12-21T23:25:38.065Z -->
Verdict: ship

# Review: 1907-watch-dimmed-battery-cutoff
Verdict: ship · risk: low · 4 files · 2 findings (0 critical, 0 high, 0 medium, 2 low)
Reviewer context: fresh session, Gemini 4 Neon (`gemini-4-neon`, Google) reviewing PR #1744 (`086f323426f204053fc3e577ee8b43ee6b95cea7`) at `main` HEAD `b1d5af0e90708733713892a31c55170012787f39`

## Scope and commit check

- Reviewed commit: `b1d5af0e90708733713892a31c55170012787f39` (clean checkout of `/Users/antonabyzov/Projects/github/specweave-umb/repositories/anton-abyzov/specwithcode`).
- Squash-merged PR #1744 commit: `086f323426f204053fc3e577ee8b43ee6b95cea7`. No later commits modified any of the four scoped files (`git log 086f32342..b1d5af0e90708733713892a31c55170012787f39 -- <files>` is empty).
- Verification gate: existing `reports/verify.md` passes (`PASS` on December 21, 2026) with clean HEAD receipt for `b1d5af0e90708733713892a31c55170012787f39`. Full test suites were not re-run per read-only review instructions.

## AC compliance

- **AC-01 (pass):** `apps/ios/SWCKit/Sources/SWCWatchCore/WatchLiveChannel.swift:61-81,102-106,179-215,265-341`. `conserving = !sceneActive || screenDimmed` is decoupled from `canProbe = sceneActive && reachable != false`. Dimming while active (`sceneChanged(active: true, dimmed: true)`) leaves `canProbe` enabled and `linkRevision` unchanged so recovery probes continue, starts `wristDown` quiet cutoff (3 minutes) across normal polling and every recovery backoff/probe/reply/exhaustion path (including stale-audio-only replies after a lost interrupt via `hasDeliverableEvents(_:sent:)` at line 258 and line 330), and slows idle polling to 500 ms (2 Hz) after 10 s via `Self.interval(..., active: !conserving, idlePaceDelay:)`. Covered by `apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchLiveChannelTests.swift:28-34,67-327`.
- **AC-02 (pass):** `apps/ios/SWCKit/Sources/SWCWatchCore/WatchLiveChannel.swift:70-80`. `if conserving != wasConserving` preserves `wristDown` across `dimmed` (`active: true, dimmed: true`) to `inactive` (`active: false, dimmed: true`) without resetting the 3-minute timer. Brightening (`active: true, dimmed: false`) flips `conserving` to `false`, clears `wristDown = nil`, and cancels `pace` immediately. Covered by `WatchLiveChannelTests.swift:75-94,296-302,319`.
- **AC-03 (pass):** `apps/ios/Watch/WatchStore.swift:443-486`. Shared `canStartListening(_:turn:)` checks `self.session === session`, `session.listenTurn == turn`, `phase != .listening`, `phase != .needsYou`, `!session.isSending`, and `conversation?.approval == nil`. Inside `wanted` (lines 460-468), invalid sessions short-circuit before `await self.comesToFront()`, and valid ones re-check after `comesToFront()`. In the `!opened` fallback (lines 475-484), `recorder.cancel()` runs, then `guard await comesToFront(), canStartListening(session, turn: turn) else { return }` before enabling Watch dictation (`session.usesDictation = true; session.listenRequests += 1`).
- **AC-04 (pass):** `apps/ios/Watch/WatchLiveView.swift:28-48,79-81,108,197-214`. Tapping "Start live voice" syncs `run.sceneChanged(phase, dimmed: dimmed)`, sets `started = true`, and calls `run.start(explicit: true)`, which bypasses transient `!active` via `guard (active || explicit), !busy else { return false }`. Both `.task` (line 38) and `.onChange(of: phase, initial: true)` (line 45) sync scene state before calling `run.start()`, and `startsAtOnce` latches `started = true` only when `run.start()` returns `true`, retrying on `.active` while `!started`.
- **AC-05 (pass):** Recorded evidence in `reports/verify.md` and `ledger.jsonl` confirms passing `WatchLiveChannelTests`, watchOS Simulator build, green PR #1744 CI, signed Release archive (`1.0.4 (74)` uploaded valid to App Store Connect), and the allowed hardware blocker (`CoreDeviceError 10003` / `RemotePairingError 1035`).

## Findings

### [low] apps/ios/Watch/WatchStore.swift:451 Entry guard omits `self.session === session` before `recorder.start`

`sayAgain()` (line 295) and `tapMicrophone()` (line 439) dispatch `Task { await startListening(session) }`. If `end()` or a `.closed` push runs before that `Task` starts on the main actor, `startListening` passes line 451 and invokes `recorder.start`, which calls `AVAudioApplication.requestRecordPermission()` before `wanted` immediately rejects the closed session via `canStartListening`. Pre-existing and non-blocking because `wanted` and line 471 prevent opening capture or dictation. Fix: add `self.session === session` to the entry guard at line 451.

### [low] apps/ios/Watch/WatchStore.swift:443 and apps/ios/Watch/WatchLiveView.swift:28 No automated unit tests for AC-03 and AC-04

`apps/ios/Watch/` has no unit test target (tests live only in `SWCKit`), so the `WatchStore.startListening(_:)` permission-denial fallback (AC-03) and `WatchLiveView` explicit-start / `startsAtOnce` latch logic (AC-04) are verified by watchOS Simulator build and static inspection rather than automated tests. Non-blocking given the repo's current target layout; extracting the pure guard/latch logic into `SWCWatchCore` would let `SWCWatchCoreTests` pin both flows.

Nits: `apps/ios/Watch/WatchLiveView.swift:206` logs the same `.scene` trace code (`1`) for dimmed-active and bright-active transitions; `apps/ios/Watch/WatchLiveView.swift:222` says "with your wrist down" even when quiet cutoff fired from a dimmed active display.
