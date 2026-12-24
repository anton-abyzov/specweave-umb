<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=xai depth=standard repo=repositories/anton-abyzov/specwithcode base=07b820abb0e0b2f470dd669fedf998ec0006cf2b head=07b820abb0e0b2f470dd669fedf998ec0006cf2b at=2026-12-24T16:49:18.917Z -->
# Review: 1990-apple-watch-app (closing delta review, round 7)
Verdict: ship · risk: low · 1 watch-scoped file changed (`WatchBridge.swift`) · 0 new findings (4 medium, 3 low carried from round 6)
Reviewer context: fresh session, Gemini 4 Neon (`gemini-4-neon`, Google) reviewing `/Users/antonabyzov/Projects/github/specweave-umb/repositories/anton-abyzov/specwithcode` delta `b1d5af0e90708733713892a31c55170012787f39..07b820abb0e0b2f470dd669fedf998ec0006cf2b`

## Scope and delta check

- Reviewed repository: `/Users/antonabyzov/Projects/github/specweave-umb/repositories/anton-abyzov/specwithcode` at `main` HEAD `07b820abb0e0b2f470dd669fedf998ec0006cf2b`.
- Previous review baseline: Round 6 (`review-gemini-4-neon-6.md`, verdict `ship`) at reachable commit `b1d5af0e90708733713892a31c55170012787f39`.
- Verification gate: `reports/verify.md` is `PASS` on December 24, 2026, with clean HEAD receipt `07b820abb0e0b2f470dd669fedf998ec0006cf2b.json` (`verify:pr -- --jobs 1 --no-server` and `test:server:sharded -- --shards 6`, 0 failed, plus umbrella self-tests).
- Delta inspected: `git diff b1d5af0e90708733713892a31c55170012787f39 07b820abb0e0b2f470dd669fedf998ec0006cf2b -- apps/ios/Watch apps/ios/SWCKit apps/ios/Tools/watch.sh` (plus `apps/ios/App`, `apps/ios/WatchWidgets`, `apps/ios/project*.yml`, `apps/ios/Makefile`, `apps/ios/README.md`).
- Unchanged watch targets and core: zero changes in `apps/ios/Watch`, `apps/ios/WatchWidgets`, `apps/ios/Tools/watch.sh`, `apps/ios/App`, `apps/ios/SWCKit/Sources/SWCWatchCore`, `apps/ios/SWCKit/Tests/SWCWatchCoreTests`, `apps/ios/SWCKit/Tests/SWCSyncTests/WatchBridgeTests.swift`, `apps/ios/project.yml`, `apps/ios/project-watch.yml`, and `apps/ios/Makefile`.
- Changed watch-scoped file: `apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift` (+11, -3 lines in commit `3ba800713`, increment 1985 canonical thread status), together with its backing `SWCSync` status/seat helpers (`ThreadAttention.swift`, `AppModel.swift`, `ShellSummaries.swift`, `ThreadStatusEngine.swift`, `StatusAttention.swift`, `AideLink.swift`, `LiveEngine.swift`, `TranscriptMapper.swift`, `FixtureEngine.swift`).

## New findings in delta

None. Zero critical, high, medium, or low regressions were introduced between `b1d5af0e90708733713892a31c55170012787f39` and `07b820abb0e0b2f470dd669fedf998ec0006cf2b`.

### Delta verification summary

- `apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:423-443`: `currentThreads()` now delegates to `static func current(_ threads: [ThreadSummary]) -> [ThreadSummary]` with identical deduplication rank and sort order, filtering `!$0.isResolved`. Because `ThreadSummary.isResolved` (`AppModel.swift:359`) now follows `state == .resolved` (`CanonicalThreadState`), a settled timestamp without an explicit Resolve stays in Recent and a request arriving after Resolve reopens to `.needsYou` rather than staying hidden.
- `apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:454-465`: `row(_ thread: ThreadSummary)` visibility opened to `static func` for direct unit testing. `needsYou` reads `thread.needsAttention` (`ThreadAttention.swift:9`, `state == .needsYou`), and `working` reads `thread.countsAsWorking` (`ThreadAttention.swift:14`, `state == .working || state == .waiting`) so threads waiting on subagents or CI show as active on the watch's two-state working flag. Hand-built fixture rows with `canonicalState == nil` preserve legacy behavior via `ThreadSummary.legacyState` (`AppModel.swift:368-376`).
- `apps/ios/SWCKit/Tests/SWCFeaturesTests/ResolvedAndCountsTests.swift:22-80,145-169`: adds direct coverage for `WatchBridge.current` (resolved hidden, settled-time-only visible, ask-after-resolve shown under Needs you) and `WatchBridge.row` (`working` true for `.working` and `.waiting`).
- `apps/ios/SWCKit/Sources/SWCSync/AideLink.swift:157-160`: `talkSeat` keeps the phone's chosen or last Persi seat while `seat.awaiting` (reconnect verdict pending or backgrounded); `WatchBridge.snapshot()` (`WatchBridge.swift:395-397`) and `chatTarget(.aide)` (`WatchBridge.swift:552-554`) continue to route Persi first through `model.aide` and `model.isAideSeat(ref)` without breaking AC-01 or AC-04.
- `apps/ios/SWCKit/Sources/SWCSync/TranscriptMapper.swift:28-30`: sets presentation-only `coordinatorReceipt = .progress` on standalone progress messages; unmodified rows remain in `session.rows` for `WatchBridge.conversation()`.

## AC-01 to AC-07 compliance check on delta

- **AC-01 (Home and offline):** Pass. Needs you / Recent filtering and working state align with canonical desktop status; offline behavior is unchanged.
- **AC-02 (Session and follow-up):** Pass. No changes to session flow, dictation, spoken replies, End behavior, or recent-thread follow-ups.
- **AC-03 (Approvals):** Pass. No changes to approval/question/access-request handling in `WatchBridge.swift:255-277,484-490,519-543` or Watch views.
- **AC-04 (Settings and routing):** Pass. Persi-first routing and settings are intact; `AideLink.talkSeat` stability preserves the chosen Persi seat across slow reconnects.
- **AC-05 (Safety and build):** Pass. No tokens or keys added to Watch targets; `Makefile`, `project.yml`, `project-watch.yml`, and `#if SWC_WATCH` guards are untouched.
- **AC-06 (Heard, voice and motion):** Pass. No changes to `VoiceText.swift`, `HeardView.swift`, `Haptics.swift`, `StateMark.swift`, or motion/voice code.
- **AC-07 (Tests):** Pass. `SWCWatchCoreTests` and `WatchBridgeTests` are untouched; `ResolvedAndCountsTests` adds Watch bridge coverage for canonical states; `verify.md` is green at `07b820abb0e0`.
- **AC-08 (Real watch):** Accepted skip (unchanged, not reviewed).

## Carried-over non-blocking findings from Round 6

None of the 4 medium and 3 low follow-up items from `review-gemini-4-neon-6.md` were modified in this delta; they remain non-blocking follow-ups (note line shift in `WatchBridge.swift`):

- **[medium]** `apps/ios/SWCKit/Sources/SWCWatchCore/WatchWire.swift:294`: `WatchLimits.audioBytes` (`60_000`) expands past WatchConnectivity's 64 KiB limit under Base64 JSON encoding.
- **[medium]** `apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:222`: `.snapshot` reply bundles `snapshot()` and `conversation()` without a combined byte cap.
- **[medium]** `apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift:555-557` (was `547-549`): `chatTarget(.project)` checks `!$0.paused` without excluding `archived` or `isAutomated`.
- **[medium]** `apps/ios/Watch/WatchStore.swift:550-551`: failure haptic fires `.replied` alongside or instead of `.failed`, and direct refusals play no haptic.
- **[low]** `apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Sessions.swift:609,660`: duplicate optimistic "Sending" row on coordinator retry after iPhone relaunch (open from Round 4).
- **[low]** `apps/ios/SWCKit/Sources/SWCWatchCore/VoiceText.swift:9-23`: minor product vocabulary drift from desktop vocabulary.
- **[low]** `apps/ios/SWCKit/Tests/SWCSyncTests/WatchBridgeTests.swift:342-354,407` and `apps/ios/Tools/watch.sh:57`: missing worst-case wire-size cap assertions and `question` fixture in `watch.sh`.
