# 2032 Outdated delivery record is a note, not a status

## Problem

A delivery record covers one turn. When the thread runs another turn the record is "superseded"; when its `validUntil` passes it is "expired". Every status engine then returns Unknown ("Receipt superseded" / "Receipt expired") before it checks whether the thread is waiting, stalled, failed or finished. On December 24, 2026 Anton's Board held 65 rows in "Unknown & offline", then 26 again hours after a clean-up of all of them: every routine run, follow-up message or reply refills the column. The row hides its real state, and the label does not say what to do.

Evidence: `packages/client-runtime/src/state/threadStatusEngine.ts:644-661` on `main` at `459a2f08c8`; the same rule in the dependency-node classifier (`:810-815`), `apps/web/src/components/Sidebar.logic.ts:1147-1153`, `apps/mobile/src/features/threads/threadListV2.ts:266-272`, iOS `ThreadStatusEngine.swift:158` and `StatusDependencies.swift:140`, Android `ThreadStatusEngine.kt:183` and `StatusDependencies.kt:142`. Reports: `.specweave/reports/threads/2026-12-24-m5-unknown-offline-group-cleanup.md`, and on m4 `.specweave/reports/threads/2026-12-24-unknown-offline-board-column.md`.

## Scope

In: the status ladder on desktop and web (canonical engine, sidebar, Board, Overview), the Expo mobile list, the iOS and Android engines, the dependency-node classifiers, the shared status cases, the rules document.

Out: the server's automatic resolving (see D-02), the chat delivery banner, the "Unknown" obligation kind and offline machines (both stay in "Unknown & offline"), a "Resolve all" or "Check again" action, automatic re-checking of a thread after each turn.

## Acceptance Criteria

- [ ] AC-01: A thread whose only record is superseded or expired, with a completed latest run and no live wait, shows as Finished ("Finished, not resolved"), not Unknown, on desktop, web sidebar, Board, Overview, Expo mobile, iOS and Android
- [ ] AC-02: A thread with a superseded or expired record and a live wait (child work, dependency, pull request watch, background work) shows as Waiting with the live wait's label; with stalled child work or lost work it shows as Failed
- [ ] AC-03: The desktop status carries the outdated record as a note that names who recorded it and whether it is from an earlier turn or expired; the note never replaces the real state's label, detail or reason
- [ ] AC-04: An outdated record never marks a thread ready to resolve and never resolves it: `readyToResolve` stays false unless pull request or plan evidence says otherwise, obligations in an outdated record are not shown as Needs you or Waiting, and no server path settles a thread from one
- [ ] AC-05: A dependency node whose record is superseded or expired is classified as if it had no record (waiting, paused, planned or completed by its runs), not unknown
- [ ] AC-06: A record with an obligation of kind "unknown" on the current turn, and a thread on an unreachable machine, still show under "Unknown & offline"
- [ ] AC-07: The shared status cases are regenerated from the desktop engine and the iOS and Android engines pass them unchanged in structure

## Approach

Rule: an outdated record is treated as no record for status, plus a note.

1. `packages/client-runtime/src/state/threadStatusEngine.ts`: delete the two Unknown branches at `:644-661`. Add `recordNote: { kind: "expired" | "superseded"; reportedBy: string; text: string } | null` to `CanonicalThreadStatus` (default null in `makeStatus`) and fill it on every status returned after the lifecycle block when the evaluation is `expired` or `superseded`. Remove `expired_receipt` and `superseded_receipt` from `IdleReasonKind` if nothing else uses them. In `classifyDependencyShellStatus` drop `expired` and `superseded` from the unknown branch (`:810-815`) and the two detail strings at `:866-867`. Update the ladder comment at `:503-505`. `evaluateLifecycleSummary` keeps returning `expired` / `superseded` so callers can build the note.
2. Web: `Sidebar.logic.ts:1147-1153` drops `expired` / `superseded` from the unknown branch so the row falls to waiting or ready. Board and Overview read the canonical status; where the row's detail or tooltip is rendered, append `recordNote.text` (`shellModel.ts`, `overviewModel.ts`).
3. Expo mobile: `threadListV2.ts:266-272` drops the two kinds from the unknown branch; the detail strings at `:365-370` stay as the row's secondary note without changing the status.
4. Regenerate `packages/shared/src/threadStatusCases/*.json` with `UPDATE_THREAD_STATUS_CASES=1`, then format. Add two scenarios in `apps/web/src/studio/threadStatusCases.ts`: an outdated record with a live wait (expects waiting) and with stalled child work (expects failed).
5. iOS: `ThreadStatusEngine.swift:158` and `StatusDependencies.swift:140` drop `.expired` / `.superseded` from the unknown case. Android: `ThreadStatusEngine.kt:183` and `StatusDependencies.kt:142` the same; `ThreadStatusTimeTest.aReceiptExpiringWakesThePhone` expects Finished after expiry.
6. `docs/studio/thread-status.md` lines 17, 42, 50 and 85 state the new rule.

Rejected: a new "Check again" group (more surface, still hides the real state); clearing the record on the server when a new run starts (loses goal obligations' history and is a data change on every machine); showing obligations from an outdated record (they describe an earlier turn and may be done).

Risks: rows that showed Unknown move to Finished or Waiting, which changes Board tone and urgency rank; the three stale scenarios in `04.json` change expectation, so iOS and Android must land in the same pull request; "unknown" must stay reachable in the shared cases (offline and unknown-obligation scenarios keep it).

## Decisions

### Asked
- none (the coordinator's brief fixes the rule: outdated record becomes a note, real state shows, no proof of delivery, no resolve by itself)

### Defaulted (change any before sw-do)
- D-01 Where the note lives: a new `recordNote` field on the canonical status, shown in the row's tooltip or detail. The label and group come from the real state (reversible).
- D-02 Automatic resolving stays as it is on the server. Evidence: `ThreadSettlementService.ts:279-287,348-351` and `Orchestrator.ts:13537-13568` never settle from a superseded or expired record, which is what the brief requires. A stored record, even outdated, keeps the thread out of merge-based resolving ("A merge cannot override an open delivery obligation"); lifting that would let an old merge resolve a thread whose record listed open obligations for a turn that has since been superseded. Merge-based resolving is also opt-in (`sidebarAutoSettleOnMerge`). So a thread with an outdated record resolves by fresh evidence or by hand, and shows as "Finished, not resolved" meanwhile.
- D-03 Obligations in an outdated record (including one that asks the person) are not shown: the thread falls through to its real state. Goal obligations keep working as today (they are checked before currency).

### Open
- none

## Tasks

### T-01 Desktop engine: real state plus note
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadStatusEngine.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadStatusEngine.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadLifecycleStatus.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/state/threadStatusEngine.test.ts packages/client-runtime/src/state/threadLifecycleStatus.test.ts

### T-02 Web sidebar, Board and Overview
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/Sidebar.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/Sidebar.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/overviewModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/overviewModel.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/Sidebar.logic.test.ts apps/web/src/studio/overviewModel.test.ts

### T-03 Shared status cases
- AC: AC-07, AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadStatusCases.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/threadStatusCases/ | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/studio/threadStatusCases.test.ts

### T-04 Expo mobile list
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/threadListV2.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/threadListV2.test.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/thread-list-v2-items.test.tsx, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/useMobileLifecycleNow.test.tsx | Test: cd apps/mobile && node ../../node_modules/vite-plus/bin/vp test run --config ../../vite.config.ts src/features/threads/threadListV2.test.ts src/features/threads/thread-list-v2-items.test.tsx src/features/threads/useMobileLifecycleNow.test.tsx

### T-05 iOS engine
- AC: AC-01, AC-02, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/ThreadStatusEngine.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/StatusDependencies.swift | Test: cd apps/ios/SWCKit && swift test --filter 'ThreadStatusCasesTests|CanonicalStatusTests'

### T-06 Android engine
- AC: AC-01, AC-02, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/ThreadStatusEngine.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/StatusDependencies.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/test/kotlin/com/specwithcode/sync/ThreadStatusTimeTest.kt | Test: cd apps/android && ./gradlew --console=plain :sync:test --tests com.specwithcode.sync.ThreadStatusCasesTest --tests com.specwithcode.sync.ThreadStatusTimeTest

### T-07 Server: pin that an outdated record never resolves
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadSettlementService.test.ts | Test: npm --prefix apps/server test -- src/orchestration-v2/ThreadSettlementService.test.ts

### T-08 Rules document
- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/docs/studio/thread-status.md | Test: grep -c "Receipt superseded" docs/studio/thread-status.md | grep -qx 0
