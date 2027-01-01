# 2140 Faster mobile reconnects with many machines

## Problem

Theo's [post](https://x.com/theo/status/2138793269094146456), [launch note](https://x.com/theo/status/2138758299894108562) and [update guide](https://x.com/theo/status/2138793270822203797) concern launching and returning to T3 Code with 22 saved computers. [T3 Code #70306](https://github.com/pingdotgg/t3code/pull/70306) found wasted retries, repeated discovery, cache work and UI churn. The reported seconds are not Persi measurements.

At `2b60f89d00`, the native iPhone and Android engines connect machines independently but persist the entire registry for each unchanged account entry during launch or a stale foreground refresh. With 22 saved computers that means 22 full rewrites. Android also treats an online status as a forced reconnect, cancelling a ticket or socket handshake already underway. Swift's `machineIsOnline` already protects that attempt.

Both engines also read and decode a full saved thread list just to get machine names before connecting, then read it again to populate the list. The names live in a separate fleet index.

## Scope

In: native Swift and Kotlin account rediscovery, Android online hints, and focused regression checks. Inspect the mobile web and older Expo wake paths for comparison. Out: account or credential changes, push registration, background policy, UI redesign, and release changes.

## Acceptance Criteria

- [ ] AC-01: Refreshing 22 unchanged computers replaces the saved machine list zero times on iPhone, iPad and Android.
- [ ] AC-02: New and changed routes and account-only labels survive reopening. Refresh preserves direct names, pairings, paused machines and saved shell positions.
- [ ] AC-03: An Android online reply during a pending connection reaches a live machine with one ticket request. A waiting retry can still start early, without waking a paused or background connection.
- [ ] AC-04: Reading names and colors before connecting opens no thread snapshots. Cold launch still restores offline rows and saved colors before an older machine answer can replace them.

## Approach

Compare the merged record with the current record inside the Swift actor and Kotlin mutex. Keep the existing atomic write for real changes. Measure actual file replacements and reload from disk. Route Android status through a lock-protected transport decision rather than a possibly stale UI status. Exercise the live engine against a local server holding a ticket, and check backoff and background behavior. Leave explicit reconnects and route changes forceful.

Read saved names from the existing metadata index. Leave the only snapshot read in the later fleet restore, where a live answer already takes precedence.

## Decisions

### Asked
- None.
### Defaulted (change any before sw-do)
- Keep per-machine durability for real changes instead of deferring all saves. Do not reuse stale account state or delay UI publication to match another app's architecture.
### Open
- none

## Tasks

### T-01 Avoid redundant native registry writes
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/MachineRegistry.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCTransportTests/MachineRegistryTests.swift, repositories/anton-abyzov/specwithcode/apps/android/transport/src/main/kotlin/com/specwithcode/transport/MachineRegistry.kt, repositories/anton-abyzov/specwithcode/apps/android/transport/src/test/kotlin/com/specwithcode/transport/MachineRegistryTest.kt | Test: swift test --package-path apps/ios/SWCKit --filter MachineRegistryRecoveryTests && cd apps/android && ./gradlew :transport:test --tests '*MachineRegistryTest'

### T-02 Keep pending Android connections alive through online status
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveConnectSession.kt, repositories/anton-abyzov/specwithcode/apps/android/transport/src/main/kotlin/com/specwithcode/transport/MachineConnection.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/test/kotlin/com/specwithcode/sync/ConnectEngineTest.kt, repositories/anton-abyzov/specwithcode/apps/android/transport/src/test/kotlin/com/specwithcode/transport/MachineConnectionTest.kt | Test: cd apps/android && ./gradlew :transport:test --tests '*MachineConnectionTest' :sync:test --tests '*ConnectEngineTest' --tests '*ConnectForegroundRefreshTest'

### T-03 Remove duplicate thread reads before connecting
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/FleetCache.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine.swift, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/FleetCache.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveEngine.kt | Test: swift test --package-path apps/ios/SWCKit --filter FleetEngineTests && cd apps/android && ./gradlew :sync:test --tests '*FleetCacheTest' --tests '*LiveEngineTest.aSavedColourSurvivesAnOlderAnswerThatBeatsTheCacheRead' --tests '*LiveEngineTest.aMachinesThreadListSurvivesARestartWhileItIsUnreachable'
