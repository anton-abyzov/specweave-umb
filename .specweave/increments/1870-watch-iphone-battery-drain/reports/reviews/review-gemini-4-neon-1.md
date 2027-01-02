<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=openai depth=deep repo=repositories/anton-abyzov/specwithcode base=dc8dc56cb98dd75825de712fc30dba1cb7a7fd9a head=163f5875be63b8fa3365e11cca238c83e7f950ce at=2026-12-29T14:07:53.549Z -->
# Review: 1870 PR #2233 — Watch mark rests while dimmed
Verdict: ship · risk: low · 7 files · 2 findings (0 critical, 0 high, 0 medium, 2 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity, cross-family review of Claude Opus 5.6)

Reviewed commit: `163f5875be63b8fa3365e11cca238c83e7f950ce` (`1870-watch-still-when-dimmed`, base `origin/main` `dc8dc56cb9`, PR #2233).

## Verification
- Ran `swift test --filter "WatchPowerTests|WatchPCMTests"` on an archived copy of `apps/ios/SWCKit` at `163f5875be63b8fa3365e11cca238c83e7f950ce`: 9/9 tests passed (6 in `WatchPowerTests`, 3 in `WatchPCMTests`, 0 compiler warnings in touched files).
- Verified behaviour equivalence across `apps/ios/App/WatchLink.swift`, `apps/ios/Watch/StateMark.swift`, `apps/ios/Watch/WatchStore.swift`, `apps/ios/Watch/Recorder.swift`, and `.github/workflows/ios-device-layout.yml`:
  - `storeContext`: equal-snapshot path (`nil`), `immediate: true` bypass, failed hand-over (`contextTime = nil` -> `.zero`), and queued context wait (`Task.sleep(for: wait, clock: .continuous)` cannot wake before `contextTime + 30 s`) preserve existing behaviour.
  - Dimmed/inactive Watch: `RootView` syncs `store.isInFront` (`initial: true`), which updates `recorder.showsLevel`; `MicrophoneRecorder.showsLevel.didSet` zeroes `level` once when non-zero, and `WatchMotion.level(power:seen: false)` returns `nil` so `follow()` performs zero `@Observable` mutations while keeping recording, metering, pause detection, and patience timeout intact; raising the wrist restores live levels on the next 80 ms tick.
  - CI filter in `.github/workflows/ios-device-layout.yml:83` matches both `WatchPowerTests` and `WatchPCMTests`.
- Real-device Watch behaviour remains unproven (documented in PR description).

## [low] apps/ios/Watch/Recorder.swift:83 redundant level writes during steady foreground silence
In `follow()`, `if let level = WatchMotion.level(power: power, seen: self.showsLevel) { self.level = level }` assigns `self.level` unconditionally every 80 ms whenever `showsLevel` is `true`. When `accessibilityReduceMotion` is enabled (so `StateMark`'s `TimelineView` is paused) and the input stays clamped at `0` (`power <= -50 dB`) or `1` (`power >= -10 dB`), `@Observable` still fires mutations and invalidates `SessionView`/`StateMark` at 12.5 Hz. Pre-existing in foreground and does not affect dimmed or inactive states. Fix: guard with `if let level = WatchMotion.level(power: power, seen: self.showsLevel), level != self.level { self.level = level }` (matching the `level != 0` guard on line 27).

## [low] apps/ios/SWCKit/Tests/SWCWatchCoreTests/WatchPowerTests.swift:43 equal-snapshot test only runs outside the 30 s window
`WatchContextPace.wait(from: old, to: old, elapsed: .seconds(90)) == nil` checks the equal-snapshot path only after the 30 s window has expired. If a future refactor evaluated `elapsed < window` before `old == new` and returned `window - elapsed`, equal snapshots arriving inside the 30 s window would queue a redundant context update instead of returning `nil` and cancelling `queuedContext`, while this test would still pass. Fix: also assert `WatchContextPace.wait(from: old, to: old, elapsed: .seconds(10)) == nil`.

Nits: `WatchPower.swift:43-48` does not clamp negative `elapsed` (unreachable with monotonic `ContinuousClock`); `WatchPowerTests.swift:22-24` tests `-80`, `-30`, `0` which does not pin the 40 dB span (`-40 -> 0.25` or `-20 -> 0.75` would).
