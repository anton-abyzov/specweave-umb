# Consolidate mobile and desktop thread status buckets

## Problem

Anton reported on December 20, 2026 that the phone shows a project's threads in different groups from the desktop: an `Idle` group the desktop replaced, no `Failed` group, and a different order.

Audit of `origin/main` at `463cfd508` (paths relative to `repositories/anton-abyzov/specwithcode`; the full audit is in `reports/audit.md`):

- The desktop classifies every thread with one engine, `classifyCanonicalThreadStatus` in `packages/client-runtime/src/state/threadStatusEngine.ts`: 10 states in 9 groups (Needs you, Working, Waiting, Failed, Stopped, Planned, Unknown, Finished, Resolved). Mobile web (`apps/web` under 760px) renders the same Threads pane, so it already matches.
- The iPhone has its own classifier, `ThreadGroups` in `apps/ios/SWCKit/Sources/SWCFeatures/Support/Logic.swift:31-66`, over a 4-value `ThreadActivity`. It shows Needs you, Working, Offline, Idle and a folded Resolved. Failed, stopped, finished, never-run and snoozed threads all land in `Idle`; dependency waits land in `Working`. It never decodes `lifecycleSummary`, `lostBackgroundWork` or pull request watches.
- Android has a copy of the same five groups (`apps/android/app/src/main/kotlin/com/specwithcode/android/ui/home/HomeLogic.kt:63-98`) and disagrees with the iPhone: a failed thread and a held queue count as `Needs you`, which also inflates Home's list and the project badges.
- The shared fixture `packages/shared/src/threadList.cases.json` pins the legacy groups, and `apps/web/src/studio/threadListCases.test.ts` maps the desktop's groups back to them (`legacyIphoneGroup`), so the drift is tested in, not out. No Android test reads it. Android CI runs only for `apps/android/**`, so a change to a shared fixture never runs a Kotlin test.
- Neither native app has a Board. The Board is a desktop and mobile-web view of increments; nothing native exists to align.

The server sends no status group. Every client gets the same raw thread shell, and the classification needs things only a client knows (which machines answer, the clock, the other threads loaded), so each client must classify.

## Scope

In:

- One shared contract the three apps are tested against: `packages/shared/src/threadStatusCases` (wire shells and the state and group the desktop's Threads pane gives each, written by the desktop's own pipeline) and `packages/shared/src/threadStatusGroups.json` (group order, headings, state-to-group map, default fold, failed fold age).
- iPhone and Android: a port of the canonical classifier; the project thread list, sidebar groups and filter chips, row status words and the thread info sheet show the canonical groups in the shared order; `Idle` and `Offline` are gone as groups; `Failed` exists.
- Android's `Needs you` list, counts and badges stop counting failed runs and held queues, as the desktop and iPhone do.
- The 7-day fold of old failures that increment 1984 adds on the desktop, on both phones.
- CI: iOS and Android tests run when the shared files change.
- Before and after iOS Simulator screenshots in `reports/`.

Out, each named in the final report:

- A native Board on iPhone or Android. None exists; building one is a feature of its own.
- `apps/mobile` (Expo). It is unreleased and both native apps replace it.
- The Apple Watch list (Needs you, Recent) and its wire format, CarPlay, Live Activities and the push relay's phase words. They carry no status groups.
- Desktop-internal drift the audit found: the Overview desk has no Failed bucket, Board thread tones still use `idle`, the flag-gated inbox and legacy sidebars use their own words. Listed in `reports/audit.md` as follow-ups.
- Archived threads on the phones. The desktop lists them under Resolved from a separate history read; the phones keep leaving them out.
- Concise-mode chat activity (thread `Concise activity on desktop and mobile`), and the desktop order and fold themselves (increment 1984).

## Acceptance Criteria

- [ ] AC-01: `packages/shared/src/threadStatusCases` holds wire thread shells and, for each listed thread, the canonical state and group. A desktop test fails when the file differs from what the Threads pane's own pipeline (`buildThreadPaneGroups` with the pane's attention, delegation, running-subagent and dependency inputs) gives for those shells. The cases reach all 10 canonical states and include: own run states, usage limits, held queues, requests to the person, plans, report blockers, resolved threads, dependency waits, pull request watches, lost work, snooze and paused goals, delivery receipts (current, pending gate, obligations, expired, superseded), an unreachable machine, and subagents (working, asking, stalled, nested). `packages/shared/src/threadStatusGroups.json` lists the groups in order with headings, the states of each, the groups folded by default and the failed fold age. A desktop test fails when it differs from `CANONICAL_THREAD_GROUPS`, `canonicalStateToGroup`, `threadGroupHeading` or `THREAD_GROUPS_FOLDED_BY_DEFAULT`. `packages/shared/src/threadList.cases.json` uses canonical groups only (no `Idle`), and `threadListCases.test.ts` compares the desktop's group to it directly, with no legacy mapping.
- [ ] AC-02: On the iPhone, a Swift test decodes every shell in `threadStatusCases/` with the app's own wire decoder and gets the expected state and group for every listed thread, and lists exactly the expected threads. A second test fails when the app's group order, headings or state map differ from `threadStatusGroups.json`. On Android, a Kotlin test does the same as the iPhone tests above with the app's own decoder, and a Kotlin test runs `threadList.cases.json`.
- [ ] AC-03: The iPhone's project thread list and one-project sidebar show the canonical groups in the shared order with the shared headings, empty groups hidden. The project list folds Resolved; the sidebar leaves resolved threads out, as the desktop sidebar does by default. No surface shows an `Idle` or `Offline` group. A failed thread is under `Failed`; a thread waiting on subagents, CI or a pull request is under `Waiting`; a thread on an unreachable machine is under `Unknown & offline`. Sidebar filter chips follow the same groups. Android's project thread list shows the same groups, order, headings and fold.
- [ ] AC-04: On both phones a row's status word and the thread info sheet's Status row name the canonical state (Needs you, Working, Waiting, Failed, Stopped, Planned, Paused, Unknown, Finished, Resolved) and never say `Idle`. Existing detail text (the wait reason, the error, "Queue held") stays.
- [ ] AC-05: On both phones the Needs-you count, app badge, notification clearing and Home's Needs you list count exactly the threads whose canonical state is `needs_you`. A failed run or a held queue alone adds nothing. Tests pin this on each platform.
- [ ] AC-06: On both phones the `Failed` group shows as rows the failures at most `failedFoldAfterDays` days old and keeps older ones behind one "N older" line, folded by default; the heading counts all of them; a search shows every failure. With increment 1984 merged, the group order on the phones and in `threadStatusGroups.json` is the desktop's new order.
- [ ] AC-07: A server that omits the newer shell fields (`lifecycleSummary`, `lostBackgroundWork`, `nativeSubagentStatus`, `activeRunActivityAt`, typed `pullRequests`) still decodes on both phones, and classification falls back to the fields present. A test on each platform decodes a shell without them.
- [ ] AC-08: The iOS and Android CI workflows run their tests on a pull request that changes `packages/shared/src/threadStatusCases`, `threadStatusGroups.json` or `threadList.cases.json`. `reports/` holds iOS Simulator screenshots of the project thread list before (from `origin/main`) and after, light and dark, with at least one failed thread visible under `Idle` before and under `Failed` after. `docs/studio/thread-status.md` and `apps/ios/docs/thread-list-parity.md` describe the shared contract and the phones' groups; no doc says the phones use `Idle`.

## Approach

All app paths are under `repositories/anton-abyzov/specwithcode`. One pull request to `main`.

1. **Contract first.** `apps/web/src/studio/threadStatusCases.ts` holds the scenario source and `expectedFor`, which runs the pane's pipeline on decoded wire shells. `threadStatusCases.test.ts` compares it to the JSON and pins the group file. The JSON is the frozen target for both ports.
2. **iPhone.** A new pure module in `SWCSync` ports the engine: the derived runtime and latest run (`presentThreadShell`), `evaluateLifecycleSummary`, the person-request rules already in `ThreadAttention.swift`, delegation (`threadDelegationState`), dependency activity, and the 14-step precedence. `ThreadSummary` gains the canonical state. `ThreadGroups` becomes an ordered list of (group, threads) built from it; `ProjectOverviewView`, `SidebarView`, `ThreadStatusMark`, `ThreadInfoSheet`, `NotificationReconcile` and the labels follow. The wire model decodes the new fields as optional.
3. **Android.** The same port in the `sync` module, with `ThreadGroups.of`, `ProjectOverviewScreen`, the status chip and `needsAttention` following.
4. **Fold.** Each phone folds failures older than the shared age behind "N older".
5. **CI, docs, screenshots.** Shared paths added to both workflows (and to the iOS sparse checkout); the two docs; after screenshots from the same `thread-lists` fixture and UI test as before.
6. **Rebase on 1984** once it merges: the order changes in `threadStatusGroups.json`, and each phone's order test then fails until its constant follows.

Key decisions:

- **Ports tested against one oracle, not a server field.** A server-computed group cannot know which machines the phone reaches or the phone's clock, the stream re-sends only the thread that changed (so a parent's group would go stale when a child finishes), and an old server would leave the legacy classifier in place. The fixture is written by the desktop pipeline itself, so the desktop cannot change a rule without the file changing, and the phones cannot pass without matching the file.
- **Wire shells in the fixture**, not compact descriptors, so each app decodes with its production decoder and no per-platform test builder can drift.
- **The group file is read by tests, not at run time.** Each phone keeps a small constant; its test fails when the constant differs from the file.

Rejected: running the TypeScript engine in JavaScriptCore on the iPhone (no equal on Android); keeping `Offline` as its own group on phones (the desktop folds it into `Unknown & offline`).

Risks:

- The port is about a thousand lines per platform. Any rule the fixture does not cover can still differ; the fixture's coverage is the proof limit.
- Row order inside a group, and which threads a project lists beyond the fixture's cases, keep each phone's existing rules.
- Android has no emulator on this machine; Android proof is unit tests and CI, with no screenshot.

Proof limits: screenshots come from fixtures, not Anton's phone. A phone shows the new groups only after it installs a build made from `main` after the merge.

## Review

One adversarial review round by another model family on the pull request before merge (Review track: Gemini 4 Neon on Copilot High, then Antigravity). `claude-review` and `E2E Live (nightly)` do not block.

## Decisions

### Asked
- none. The order and fold were approved for increment 1984 (Anton, December 20, 2026); this increment follows them.
### Defaulted (change any before sw-do)
- D-01 The phones port the classifier and are held to a shared fixture the desktop writes; no server-computed group (reversible).
- D-02 The phones show all 9 groups with the desktop's headings; `Offline` folds into `Unknown & offline`.
- D-03 The phones mirror the 7-day fold of old failures; the age comes from the shared file.
- D-04 Android stops counting failed runs and held queues as Needs you, matching the desktop and iPhone.
- D-05 A native Board, the Expo app, the Watch and the push relay words are out of scope.
- D-06 The phones still leave archived threads out of the list.
- D-07 The cases are a folder (`index.json` and parts under 1,500 lines each) rather than one file.
- D-08 A phone lists a person's own thread everywhere, where the desktop pane lists it only in a linked project. A subagent's ask under such a thread shows it under `Needs you` on both phones, as the desktop does in a linked project. No desktop case covers this; each phone tests it alone.
- D-09 Both phones rebuild rows when time alone changes a state. Android has no local emulator: its UI proof is the emulator smoke test in CI, and there is no Android screenshot.
### Open
- none

## Tasks

### T-01 Shared cases and group file, with the desktop as oracle
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadStatusCases.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadStatusCases.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadListCases.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/threadStatusCases, repositories/anton-abyzov/specwithcode/packages/shared/src/threadStatusGroups.json, repositories/anton-abyzov/specwithcode/packages/shared/src/threadList.cases.json, repositories/anton-abyzov/specwithcode/packages/shared/package.json | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/studio/threadStatusCases.test.ts apps/web/src/studio/threadListCases.test.ts

### T-02 iPhone classifies and groups as the desktop does
- AC: AC-02, AC-03, AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests, repositories/anton-abyzov/specwithcode/apps/ios/UITests, repositories/anton-abyzov/specwithcode/apps/ios/App | Test: cd repositories/anton-abyzov/specwithcode && swift test --package-path apps/ios/SWCKit

### T-03 Android classifies and groups as the desktop does
- AC: AC-02, AC-03, AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/android/wire, repositories/anton-abyzov/specwithcode/apps/android/sync, repositories/anton-abyzov/specwithcode/apps/android/app | Test: cd repositories/anton-abyzov/specwithcode/apps/android && ./gradlew :wire:test :sync:test :app:testDebugUnitTest

### T-04 CI runs phone tests when the shared files change; docs
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/.github/workflows/android.yml, repositories/anton-abyzov/specwithcode/.github/workflows/ios-device-layout.yml, repositories/anton-abyzov/specwithcode/docs/studio/thread-status.md, repositories/anton-abyzov/specwithcode/apps/ios/docs/thread-list-parity.md, repositories/anton-abyzov/specwithcode/apps/android/docs | Test: cd repositories/anton-abyzov/specwithcode && grep -n "threadStatusCases" .github/workflows/android.yml .github/workflows/ios-device-layout.yml && ! grep -n "Idle and Resolved" apps/ios/docs/thread-list-parity.md

### T-05 Before and after iOS Simulator screenshots, audit report
- AC: AC-08 | Files: .specweave/increments/1985-mobile-desktop-status-parity/reports | Test: ls .specweave/increments/1985-mobile-desktop-status-parity/reports/before/ios-Project-groups-light.png .specweave/increments/1985-mobile-desktop-status-parity/reports/after/ios-Project-groups-light.png

### T-06 Rebase on 1984, pull request, review and merge
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/threadStatusGroups.json | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/studio/threadStatusCases.test.ts
