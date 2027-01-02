# 2149 Apply T3 Code’s Android performance strategy to Persi

## Problem

[Theo’s January 1, 2027 experiment](https://x.com/theo/status/2139155422548500778) timed real work on a slow Android phone. His [follow-up](https://x.com/theo/status/2139155424616309029) describes 19 linked environments and half a terabyte of history. The table shows a faster last machine and thread open but a later first list. A socket, cached row or splash dismissal cannot establish that a machine is current.

On Persi main at `1da23e93ad`, Android serializes model updates on one engine lane. Each status, config, HTTP seed, stream and device answer can synchronously rebuild the fleet. A cache key includes every machine and every listed thread even for projects that reference no peers. A single unrelated connection can reclassify thousands of unchanged threads. The engine already batches some settings updates. iOS already schedules shell updates.

## Scope

Measure and reduce Android work from launch to a usable list, live catch-up, thread open and resume. Map recent T3 Code changes and open proposals to the native clients and server. Keep the existing route, trust, snapshot and completion-marker contracts. Preserve offline data, invalidation on real dependencies and immediate user actions.

Increment 2140 owns registry rewrites, the duplicate cache read and mid-connect hints. Increment 2148 owns iPhone startup. Do not duplicate either patch. No account changes, release, production data reset or iOS edits.

## Acceptance Criteria

- [ ] AC-01: A 19-machine burst within the existing 50 ms publication interval causes at most one scheduled fleet rebuild. An explicit refresh can flush the newest state immediately without a trailing duplicate.
- [ ] AC-02: When one independent machine connects or adds a thread, the other 18 keep their row instances. The cached result equals a fresh build for moves, remote execution, name and colour changes, removal and time boundaries.
- [ ] AC-03: A saved row or an open socket never counts as fresh. Shell updates keep their order, a marker-capable machine catches up only on its marker, and one slow machine does not prevent other lists or an open chat from updating.
- [ ] AC-04: With a fixed 19-machine workload, reduce the median time to a full current list or the CPU time spent preparing it by at least 20% over the matched baseline. Record first visible rows, full freshness, thread content and resume separately on the physical phone. Report misses and regressions.

## Approach

Trace the post, quotes and merged and proposed changes from the last full review. T3 Code [#70499](https://github.com/pingdotgg/t3code/pull/70499) separates paint from live updates. [#70523](https://github.com/pingdotgg/t3code/pull/70523) replaces a WebSocket bridge that native Kotlin already avoids. [#71297](https://github.com/pingdotgg/t3code/pull/71297) shows redraws can starve connection work. [#70539](https://github.com/pingdotgg/t3code/pull/70539) found no device win from showing rows before full configuration. Keep environment validation intact.

Use the existing engine timer for passive updates and limit per-machine invalidation to inputs actually read by placement and handoff visibility. Compare against a full rebuild, including previously absent destinations. Keep the first saved list and direct actions prompt. Use a reproducible workload with fixed routes and payloads, controlled latencies, no real account, identical builds and separate counts for received and displayed results. Record version, signing, thermal state, run distribution and proof limits. Only use the phone after the release verifier hands it back. Preserve the installed app and all data.

## Decisions

### Defaulted

- Prefer fewer complete projections to increasing every host's request limit. More outstanding replies can increase memory pressure on a 32-bit device.
- Use matched builds with the same reconnect changes on both sides when testing their interaction. Do not attribute another increment's gains to this one.

### Open
- none

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Audit upstream and establish the measurement protocol
- AC: AC-03, AC-04 | Files: .specweave/increments/2149-android-fleet-performance/reports/upstream.md, .specweave/increments/2149-android-fleet-performance/reports/changes, .specweave/increments/2149-android-fleet-performance/reports/benchmark | Test: python3 .specweave/increments/2149-android-fleet-performance/reports/benchmark/check.py

### T-02 Reduce Android fleet rebuilds and preserve remote placement
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveEngine.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveDevices.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveFleet.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/ShellSummaries.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/test/kotlin/com/specwithcode/sync/ShellSummariesCacheTest.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/test/kotlin/com/specwithcode/sync/FleetPublicationTest.kt | Test: cd apps/android && ./gradlew :sync:test --tests '*ShellSummariesCacheTest' --tests '*FleetPublicationTest' --tests '*LiveEngineTest' --tests '*ConnectEngineTest' :app:assembleRelease

### T-03 Compare matched builds on the physical Android phone
- AC: AC-03, AC-04 | Files: .specweave/increments/2149-android-fleet-performance/reports/android.md, .specweave/increments/2149-android-fleet-performance/reports/measurements | Test: python3 .specweave/increments/2149-android-fleet-performance/reports/benchmark/check.py --device-results

### T-04 Check review findings for reconnects, linked projects and clock changes
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/ShellSummaries.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/test/kotlin/com/specwithcode/sync/ShellSummariesCacheTest.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/test/kotlin/com/specwithcode/sync/LiveEngineTest.kt, .specweave/increments/2149-android-fleet-performance/reports/review.md | Test: cd apps/android && ./gradlew --offline :sync:test --tests '*ShellSummariesCacheTest' --tests '*LiveEngineTest'
