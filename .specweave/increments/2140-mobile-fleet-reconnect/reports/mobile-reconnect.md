---
title: Persi mobile launch and reconnection
branch: specweave-studio-f0e4e2e5
tests: 116 Swift and 66 Android JVM passed
tags: [iPhone, iPad, Android, reconnect]
---

# Persi mobile launch and reconnection

[Persi #2281](https://github.com/anton-abyzov/persi/pull/2281) removes three kinds of repeated work. Both native clients decoded saved conversations to fetch machine names, then decoded them again to show the list. Both rewrote the entire machine registry for every unchanged account entry. Android also restarted a connection when an online status arrived during the handshake.

```chart
bars | Registry rewrites per refresh of 22 unchanged machines | writes
Swift before | 22
Swift after | 0
Android before | 22
Android after | 0
```

```chart
bars | Successful decodes on restart with one saved list | decodes
Swift before | 2
Swift after | 1
Android before | 2
Android after | 1
```

```chart
bars | Android online reply during handshake | ticket requests
Before | 2
After | 1
```

These are operation counts, not timings on a physical phone. The tests do not establish a time to first live thread on a cellular connection or prove a live account or push delivery.

## What Theo changed

The [December 31, 2026 post](https://x.com/theo/status/2138793269094146456) reports roughly 18 seconds down to 1.7 seconds for 22 servers. Its [quoted post](https://x.com/theo/status/2138758299894108562) describes a launch improvement. The [author's reply](https://x.com/theo/status/2138793270822203797) says to check T3 Code 2.6.4, open it signed in for at least 30 seconds and reopen it. Visible replies asked about the cause, Android and Nitro. They did not supply an implementation link or evidence of a push notification issue.

The matching [T3 Code change, #70306](https://github.com/pingdotgg/t3code/pull/70306), landed at `07c6a25563a96d0a18eb0ef31a462d84267140c9`. It separately reports 20-machine iPhone 15 Pro trials, a 1.6-second median for the list, and uncertainty about the 45-second foreground comparison. It addresses failed first connections, session restore, rendering, repeated decoding, cache saves and account discovery. [#69944](https://github.com/pingdotgg/t3code/pull/69944) concerned overlapping shell fetches with socket open. Neither result predicts Persi timings.

## Trace and scope

Source links below pin the reviewed code, from base `2b60f89d0098dc1d2e6edac90d971b45b8c660f1` to `183adf3bbdb1eb7d148df14e1378ad9f85d65164`.

- **iPhone and iPad.** [Bootstrap](https://github.com/anton-abyzov/persi/blob/183adf3bbdb1eb7d148df14e1378ad9f85d65164/apps/ios/SWCKit/Sources/SWCSync/LiveEngine.swift#L246-L257) seeds names from the [fleet index](https://github.com/anton-abyzov/persi/blob/183adf3bbdb1eb7d148df14e1378ad9f85d65164/apps/ios/SWCKit/Sources/SWCSync/FleetCache.swift#L95-L102) before connecting. The [later restore](https://github.com/anton-abyzov/persi/blob/183adf3bbdb1eb7d148df14e1378ad9f85d65164/apps/ios/SWCKit/Sources/SWCSync/LiveEngine%2BFleet.swift#L11-L27) fills missing lists and does not replace a live answer. [Discovery](https://github.com/anton-abyzov/persi/blob/183adf3bbdb1eb7d148df14e1378ad9f85d65164/apps/ios/SWCKit/Sources/SWCSync/LiveEngine%2BConnect.swift#L449-L474) joins in-flight refreshes and checks staleness. [The registry actor](https://github.com/anton-abyzov/persi/blob/183adf3bbdb1eb7d148df14e1378ad9f85d65164/apps/ios/SWCKit/Sources/SWCTransport/MachineRegistry.swift#L193-L201) now compares the merged record before saving. [iOS already spared pending handshakes](https://github.com/anton-abyzov/persi/blob/183adf3bbdb1eb7d148df14e1378ad9f85d65164/apps/ios/SWCKit/Sources/SWCTransport/MachineConnection.swift#L265-L289), from [#2163](https://github.com/anton-abyzov/persi/pull/2163).
- **Android.** [Startup](https://github.com/anton-abyzov/persi/blob/183adf3bbdb1eb7d148df14e1378ad9f85d65164/apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveEngine.kt#L344-L390) loads the names index on the IO dispatcher and stamps discovery before suspending. [Restoration](https://github.com/anton-abyzov/persi/blob/183adf3bbdb1eb7d148df14e1378ad9f85d65164/apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveFleet.kt#L37-L63) remains responsible for snapshots. [The registry mutex](https://github.com/anton-abyzov/persi/blob/183adf3bbdb1eb7d148df14e1378ad9f85d65164/apps/android/transport/src/main/kotlin/com/specwithcode/transport/MachineRegistry.kt#L179-L190) protects the no-op check. [Status delivery](https://github.com/anton-abyzov/persi/blob/183adf3bbdb1eb7d148df14e1378ad9f85d65164/apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveConnectSession.kt#L244-L271) now asks the [connection itself](https://github.com/anton-abyzov/persi/blob/183adf3bbdb1eb7d148df14e1378ad9f85d65164/apps/android/transport/src/main/kotlin/com/specwithcode/transport/MachineConnection.kt#L186-L201) to decide under lock. Explicit retries remain forceful. No credential, account, notification or background policy changed.
- **Web and Expo.** [Browser focus and visibility](https://github.com/anton-abyzov/persi/blob/183adf3bbdb1eb7d148df14e1378ad9f85d65164/apps/web/src/connection/platform.ts#L195-L247) and [the older Expo client's ten-second background rule](https://github.com/anton-abyzov/persi/blob/183adf3bbdb1eb7d148df14e1378ad9f85d65164/apps/mobile/src/connection/app-state-wakeups.ts#L3-L19) use the shared [supervisor](https://github.com/anton-abyzov/persi/blob/183adf3bbdb1eb7d148df14e1378ad9f85d65164/packages/client-runtime/src/connection/supervisor.ts#L842-L893). [Shared shell sync](https://github.com/anton-abyzov/persi/blob/183adf3bbdb1eb7d148df14e1378ad9f85d65164/packages/client-runtime/src/state/shell.ts#L428-L482) skips a full load when an authoritative snapshot can resume. Those paths do not call the native registries. This was a source inspection, not a browser timing study.
- **Remaining costs.** Android still [seeds a new socket with a fresh shell](https://github.com/anton-abyzov/persi/blob/183adf3bbdb1eb7d148df14e1378ad9f85d65164/apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveEngine.kt#L863-L886). Both native clients start status checks concurrently but collect the batch before applying hints. A slow status can delay those hints, not the initial independent connections. No change to snapshot freshness or device-removal ordering without device traces.

## Reproduction and evidence

The Swift and Kotlin registry tests use a temporary file with a known timestamp, reset the timestamp for each machine and count replacements. They reopen the registry to check changed records. The Android integration test holds the first ticket at a loopback server until an online answer is applied, releases it and waits for the model to connect. A separate test suspends a retry and verifies that a second hint preserves socket identity.

For offline launches, a temporary counter ran only after a successful snapshot decode. The same tests ran before and after the metadata-only lookup. The counters were then removed. The Swift test `unreachableMachineKeepsItsSavedThreadsAsUnknown` and Android test `aMachinesThreadListSurvivesARestartWhileItIsUnreachable` both restored the saved list. The tests also cover the transition back to live rows and preservation of saved colors.

Original regression failures:

```text
✘ Test rediscoveringAnUnchangedFleetDoesNotRewriteIt() recorded an issue at MachineRegistryTests.swift:24:5: Expectation failed: writes == 0
↳ writes == 0 → false
↳   writes → 22
java.lang.AssertionError: expected:<0> but was:<22>
java.lang.AssertionError: expected:<1> but was:<2>
```

After removing counters, Swift passed 14 transport, 85 sync and 17 presentation tests. Android passed 22 transport and 44 sync tests. No screen layout changed. See the [registry check](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2140-mobile-fleet-reconnect/reports/task-T-01.txt), [connection check](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2140-mobile-fleet-reconnect/reports/task-T-02.txt) and [cold-launch check](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2140-mobile-fleet-reconnect/reports/task-T-03.txt).
