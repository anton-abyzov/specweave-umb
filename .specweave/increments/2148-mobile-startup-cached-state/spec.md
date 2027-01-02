# Optimize Persi mobile startup, cached state, and first-paint rendering

## Problem

On iPhone, cold-starting Persi leaves the user behind blank frames, a full-screen `"Connecting to your machines"` spinner, and then a thread loading spinner for 2–5+ seconds before their last screen and conversation appear. Reproducible baseline measurements on unmodified `main` (`1da23e93ad`, iPhone 17 Pro iOS 27.2 Simulator + `SWCKit` `StartupBenchmarkTests`) pinpoint seven compounding bottlenecks:

1. **No persisted thread transcript cache**: `FleetCache` stores `fleet.json` and `shells/<env>.json`, but never persists conversation projections (`retainedThreads` is in-memory only). Every cold start blocks last-conversation visibility on full network connect + `subscribeThread` (`last_state_visible_ms = 2479.10 ms` under simulated 2s WAN; >5s on simulator when coordinator subscription serializes behind `subscribeShell`).
2. **Frame 0 always flashes `LoadingView`**: `LiveEngine.start(model:)` leaves `model.machines = []` and defers all disk hydration to an async `Task`, so Frame 0 has `0` machines, `0` threads, and `loaded = false`, flashing `"Connecting to your machines"` on every launch.
3. **Serial bootstrap + duplicate shell decodes + main-actor Keychain IPC**: `LiveEngine.bootstrap()` decodes `FleetCache` shell JSON twice per machine, calls Keychain APIs on `@MainActor`, and blocks `startConnect()` until `bootstrap()` completes (`cold_start_fleet_visible_ms = 205.69 ms`).
4. **Coordinator cold-start waterfall + wire date parse bottleneck**: `MachineEntry.project(_:)` / `thread(_:)` ignore `cachedSnapshot`, forcing coordinator `subscribeThread` to wait for `subscribeShell` before subscribing. Meanwhile `WireCoding.parseDate(_:)` locks a global `NSLock` around `ISO8601DateFormatter`, taking `82.93 ms` out of `98.31 ms` (84%) to decode a 1,000-thread `ShellSnapshot`.
5. **Jarring pre-connection cues**: The composer status banner glitches/overlaps during connecting transitions (`"Connecting…ailable. Your draft is kept."`), briefly flashes `"Showing saved messages. Live updates resume..."` even when `machineOnline` has already turned `true` during initial catch-up, and leaves cached pending approval/access cards interactive before live reconciliation.
6. **First-paint & interactive rendering bottlenecks**: `MarkdownInline.parse` instantiates a new `NSDataDetector(types: .link)` on `@MainActor` for every single paragraph/list/heading/table cell (`11.79 ms` for 60 blocks — exceeding an 8.33 ms 120 Hz frame), `MarkdownInline` cache cliff-evicts at 600 entries, `MarkdownTableView.visibleLength` runs regex per cell per body pass, and `ChatScreen.body` recomputes `TranscriptFolding.conversation` / `pendingAccesses` and observes `router.drafts` inside the same body as the transcript.
7. **Cache privacy & backup safety gaps**: While `FleetCache` already wrote files with `.completeFileProtectionUntilFirstUserAuthentication`, it wrote into `Application Support` without setting `isExcludedFromBackup = true` and lacked full thread/launch cache-wipe hooks on Connect sign-out / account deletion / device revocation / machine removal.

## Scope

In:
- Lock-free pure-Swift ISO-8601 UTC date parsing and formatting in `SWCWire/Core.swift` (with `ISO8601DateFormatter` fallback for non-UTC offsets).
- Bounded, privacy-safe disk persistence for recent thread transcripts (`ThreadSnapshotCache`) and a compact synchronous Frame-0 launch bundle (`LaunchSnapshot`, `<= 64 KiB`), with iOS `.completeFileProtectionUntilFirstUserAuthentication`, `isExcludedFromBackup = true` across all cache directories and rewritten files (`FleetCache`, `ThreadSnapshotCache`, `LaunchSnapshot`), bounded LRU/size/item/TTL eviction, generation-guarded async wipes, and complete cleanup on machine removal, Connect sign-out / account deletion / device revocation, and thread deletion.
- Synchronous Frame-0 pre-hydration in `LiveEngine.start(model:)` + `AppBootstrap.makeModel()`, parallel off-main-actor `bootstrap()` without duplicate shell reads, concurrent `startConnect()`, cached-shell fallback for `resolveCoordinator` (only `.known(id)` — never firing `coordinator.start` from cache) and `refreshMeta`, display-only cache hydration (`afterSequence: nil` so live sync always reconciles cleanly with server ground truth), first-load debounce bypass, `OSSignposter` startup milestones, and faster Clerk restore polling + Connect wakeup.
- Non-jarring pre-connection status cues (`.contentTransition(.identity)` on composer status, suppressing online stale banner, disabling stale approval/access controls) and first-paint/rendering optimizations in `Weave/Markdown/MarkdownText.swift`, `Weave/Components/ComposerBar.swift`, `SWCFeatures/Chat/TranscriptRowView.swift`, `SWCFeatures/Chat/ChatComposerControl.swift`, and `SWCFeatures/Chat/ChatView.swift`.
- Reproducible before/after benchmarks (`StartupBenchmarkTests`), unit/privacy/reconciliation/differential tests, and iPhone 17 Pro Simulator before/after screenshots saved under `reports/`.

Out:
- Android (`apps/android/`) startup caching and `FleetCache.kt` changes (tracked as a follow-up increment so iOS ships and verifies cleanly without mixing Gradle/Android CI scope).
- Offline outgoing message send queueing or server-side WebSocket protocol changes.
- Rewriting SwiftUI chat lists into custom `UICollectionView`.

## Acceptance Criteria

- [x] AC-01: Cold-starting with cached state hydrates machines, fleet projects/recent threads, and the last-opened thread/coordinator conversation synchronously before Frame 0 (`frame0_machines > 0`, `frame0_loaded == true`, `frame0_rows > 0`, `last_state_visible_ms < 25 ms`, zero `"Connecting to your machines"` flash), while preserving existing `ConnectingGrace` invariants (`ConnectingGraceTests` green).
- [x] AC-02: `ThreadSnapshotCache` enforces deterministic bounds (<=24 threads LRU, <=80 visible turn items preserving open requests, <=256 KiB per snapshot file stripping oversized >8 KiB tool/inline payloads, <=4 MiB total, 14-day TTL) and privacy/security safety (`.completeFileProtectionUntilFirstUserAuthentication` on iOS, `isExcludedFromBackup = true` on `FleetCache`, `ThreadSnapshotCache`, and `LaunchSnapshot`; full cleanup on machine removal, Connect sign-out/account-deletion/device-revocation, and thread deletion).
- [x] AC-03: Once live WebSocket connects, stale-while-revalidate reconciles the live `ThreadProjection` and `ShellSnapshot` cleanly without duplicate rows, content blanking, jarring status banner flicker, or scroll jumps; coordinator `subscribeThread` starts immediately on socket open using cached shell metadata without waiting for `subscribeShell`, and `ClerkConnectAccount` / Connect wakeup minimizes post-launch connect delay.
- [x] AC-04: Wire date decoding (`WireCoding.parseDate`) and `ShellSnapshot` decode are >=4x faster on 1,000-thread payloads (`wire_date_parse_2000_ms` and `wire_shell_decode_1000_threads_ms`), with full RFC3339/ISO-8601 compatibility verified by unit tests.
- [x] AC-05: First-paint rendering improves measurably: shared lazily-initialized `NSDataDetector` with conservative pre-filter and `NSCache` in `MarkdownInline`, zero-regex single-pass `MarkdownTableView.visibleLength`, and memoized `TranscriptFolding` + isolated composer draft observation in `ChatView` (`markdown_inline_60_blocks_cold_ms` reduced >=2x, zero per-keystroke transcript re-folding).
- [x] AC-06: Reproducible before/after benchmark report and iPhone 17 Pro Simulator cold-start screenshots are recorded under `.specweave/increments/2148-mobile-startup-cached-state/reports/`, full `SWCKit` tests and iOS simulator tests pass via `persi checks run`, and reviewed PR merges with green required CI.

## Approach

1. **`SWCWire/Core.swift`**: Add a lock-free pure-Swift ASCII parser and UTC millisecond formatter for canonical UTC ISO-8601 / RFC3339 timestamps (`YYYY-MM-DDTHH:MM:SS[.fff...]Z`), falling back to the locked `ISO8601DateFormatter` only for non-UTC offsets or unusual formats.
2. **`SWCSync/FleetCache.swift`, `ThreadSnapshotCache.swift`, `LaunchSnapshot.swift`**:
   - Centralize `CacheFilePolicy` so cache directories, subdirectories, and rewritten files set `isExcludedFromBackup = true` and `.completeFileProtectionUntilFirstUserAuthentication` (iOS), and fail safely before first unlock.
   - Add `FleetCache.preload(environmentIds:)`, in-memory decoded snapshot cache, and `removeCachedSnapshot(for:)` / `clearCachedSnapshots(for:)` preserving `dismissed`/`home`.
   - Implement `ThreadSnapshotCache` storing bounded, sanitized `CachedThreadSnapshot` JSON files (`Fleet/threads/<env>/<thread>.json`) + lightweight LRU index (`Fleet/threads/index.json`) with generation-guarded wipes and `prune(environmentId:keepingThreadIds:)`.
   - Implement `LaunchSnapshot` (`Fleet/launch.json`, `<= 64 KiB`) capturing the minimal startup bundle (fleet metadata, trimmed machine shells, and the last opened target's trimmed cached thread snapshot) written atomically off-main-actor and read synchronously in <10 ms during `LiveEngine.start(model:)`, filtered strictly against `machines.json`.
3. **`SWCSync/LiveEngine*.swift`, `SWCFeatures/AppBootstrap.swift`, `SWCFeatures/Navigation/Router.swift`, `App/ClerkConnectAccount.swift`**:
   - Synchronously pre-hydrate `LiveEngine` + `AppModel` from `LaunchSnapshot` in `LiveEngine.start(model:)` (keeping `isLoading = true`, `settlingUntil` armed, and deferring socket activation until `bootstrap()` so `ConnectingGraceTests` stay green), and immediately apply `router.applyRestore(in: model)` in `AppBootstrap.makeModel()` when machines are already hydrated so Frame 0 mounts directly into the restored `ChatView`.
   - Parallelize `bootstrap()` off `@MainActor` (Keychain lookup + concurrent `FleetCache.preload`) and start `startConnect()` concurrently.
   - Add `MachineEntry.effectiveProject(_:)` / `effectiveThread(_:)` falling back to `cachedSnapshot` for `resolveCoordinator` (only `.known(id)`, never `.needsStart`) and `refreshMeta` (keeping `isGone` strictly tied to live `snapshot`).
   - Treat cached projections as display-only (`ThreadSync` stays fresh so live subscribe always fetches a clean bounded snapshot with `afterSequence: nil`), bypass the 50 ms `publishInterval` debounce on first load, emit `OSSignposter` milestones, persist `ThreadSnapshotCache` + `LaunchSnapshot` on synchronized catch-up / turn completion / close (never per streaming delta), and purge caches on machine removal, Connect sign-out/device-revocation, and deleted threads.
   - Speed up `ClerkConnectAccount.load()` initial polling (15 ms -> 50 ms -> 100 ms, checking `session != nil || isLoaded`) and wake Connect machines in backoff when Clerk restore completes with a signed-in user.
4. **`Weave/Markdown/MarkdownText.swift`, `Weave/Components/ComposerBar.swift`, `SWCFeatures/Chat/{TranscriptRowView,ChatComposerControl,ChatView}.swift`**:
   - Replace per-call `NSDataDetector` creation with a shared lazily-initialized detector guarded by a conservative UTF-8 link pre-filter (verified with 0 false negatives against raw `NSDataDetector`) and replace the cliff-evicting dictionary with `NSCache`.
   - Replace regex allocation in `MarkdownTableView.visibleLength` with a zero-allocation single-pass scanner verified equivalent against the reference regex.
   - Add `.contentTransition(.identity)` to `ComposerBar` blocked status, suppress the post-connect `"Showing saved messages. Live updates resume..."` banner flash when `session.machineOnline` is already `true`, and disable stale approval/access actions until live reconciliation completes.
   - Memoize `TranscriptFolding.conversation` and `pendingAccesses` keyed on `ChatSession.rowsRevision` and isolate composer draft/dictation/attachment state into `ChatComposerControl` so keystrokes never re-evaluate the transcript body.

## Decisions

### Asked
- none (user prompt and addendum fully specified requirements and priorities)

### Defaulted (change any before sw-do)
- D-01: Storage format for `ThreadSnapshotCache` and `LaunchSnapshot` → `WireCoding` JSON + lock-free UTC ISO-8601 date parser instead of `PropertyListEncoder` (because `ThreadProjection` contains `JSONValue.null` which `PropertyListEncoder` rejects) or SQLite (keeps zero-dependency footprint and shares exact wire `Codable` types).
- D-02: Synchronous Frame-0 pre-hydration → Compact `<= 64 KiB` `LaunchSnapshot` (`Fleet/launch.json`) read once in `LiveEngine.start(model:)` filtered against `machines.json`, rather than synchronously decoding all machines' full `FleetCache` shell files on the main thread (keeps Frame-0 disk I/O <10 ms even with large fleets).
- D-03: Scope boundary → Focus this increment on iOS (`SWCWire`, `SWCSync`, `SWCFeatures`, `Weave`, `App`) and defer Android parity to a follow-up increment so iOS benchmarks, simulator captures, and CI verification stay tight and isolated.
- D-04: Cache bounds & reconciliation → Max 24 threads (LRU), max 80 visible turn items per thread (always keeping pending approval/question/access requests), max 8 KiB per tool output payload, max 256 KiB per thread file, max 4 MiB total, 14-day TTL; cached projections are display-only (`afterSequence: nil` on live subscribe) so deleted/trimmed items never leave ghost state.

### Open
- none

## Tasks

### T-01 Lock-free fast ISO-8601 UTC date parsing in SWCWire
- AC: AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWire/Core.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCWireTests/WireDateParsingTests.swift] | Test: `swift test --package-path repositories/anton-abyzov/specwithcode/apps/ios/SWCKit --filter WireDateParsingTests`

### T-02 Bounded, privacy-safe ThreadSnapshotCache, LaunchSnapshot, and FleetCache backup exclusion
- AC: AC-02 | Files: [repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/FleetCache.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/ThreadSnapshotCache.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LaunchSnapshot.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/ThreadSnapshotCacheTests.swift] | Test: `swift test --package-path repositories/anton-abyzov/specwithcode/apps/ios/SWCKit --filter ThreadSnapshotCacheTests`

### T-03 Frame-0 hydration, parallel bootstrap, fast coordinator sync, and Clerk/Connect acceleration
- AC: AC-01, AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/MachineRegistry.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/AppModel.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Sessions.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Fleet.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Settings.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Connect.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/AppBootstrap.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Navigation/Router.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/ClerkConnectAccount.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/StartupHydrationTests.swift] | Test: `swift test --package-path repositories/anton-abyzov/specwithcode/apps/ios/SWCKit --filter "ConnectingGraceTests|StartupHydrationTests"`

### T-04 First-paint Markdown rendering, ChatView memoization/draft isolation, and non-jarring pre-connection cues
- AC: AC-03, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownText.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Components/ComposerBar.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/TranscriptRowView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatComposerControl.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/MarkdownRenderPerfTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/StartupBenchmarkTests.swift] | Test: `SWC_PERF=1 swift test --package-path repositories/anton-abyzov/specwithcode/apps/ios/SWCKit --filter "StartupBenchmarkTests|MarkdownRenderPerfTests"`

### T-05 Full verification, after benchmarks, and iPhone Simulator visual evidence
- AC: AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/StartupBenchmarkTests.swift, .specweave/increments/2148-mobile-startup-cached-state/reports/benchmark-report.md] | Test: `SWC_PERF=1 swift test --package-path repositories/anton-abyzov/specwithcode/apps/ios/SWCKit`
