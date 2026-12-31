# 2093 Harden process ledger locking and Windows CLI classification

## Problem
Four unowned findings remain in `apps/server/src/process/ProviderProcessLedger.ts` and `apps/server/src/process/providerProcessIdentity.ts` on `anton-abyzov/persi` `main` (`96693581b4a7444ef4c05e64fe2c0ac08bb17307`), all reproduced by failing tests in `ProviderProcessLedgerFollowup.test.ts`:

1. **Shared lock stalls unrelated threads and serializes failed Windows table reads (`ProviderProcessLedger.ts:1467`):** `ensureClearedForThread` takes `recoverySemaphore` whenever `blockedByEntryId.size > 0`, even for threads with no matching or ownerless record, and each waiting Windows open repeats a full `host.readProcesses` timeout instead of sharing one failed read. Under load (for example 14 concurrent Windows opens with an unreadable process table), opens serialize 14 separate reads and can hit the 2-minute session-open timeout.
2. **Lost `stopAttempted` marker on unreadable-file recovery (`ProviderProcessLedger.ts:495`):** When an entry is recovered from `unreadable-file:*` or `unreadable-ledger-directory`, `blockedByEntryId.get(item.entry.id)` is `undefined`, so `stopAttempted: true` is not recorded before `stopTargetBatch`. If that open is cancelled during the grace wait and a second open sees the process alive followed by unreadable post-stop polls, Windows defers instead of blocking.
3. **Windows close race during an open (`ProviderProcessLedger.ts:819`, `:1445`):** If `forgetIfStopped` fails its process-table read and stores a Windows deferral while an open on the same thread is awaiting `host.readProcesses`, the open's final check skips the new deferral even when the open's own readable table shows that process still alive.
4. **Windows `Program Files` CLI runtimes misclassified as desktop apps (`providerProcessIdentity.ts:278`, `:384`):** `dotnet.exe`, `java.exe`, and other CLI runtimes under `Program Files` (for example `C:\Program Files\dotnet\dotnet.exe` and `C:\Program Files\Java\jdk-21\bin\java.exe`) are excluded by `isInstalledAppCommand`, so they are neither recorded as descendants nor stopped during crash recovery.

## Scope
In:
- Let `ensureClearedForThread` skip `recoverySemaphore` when no `reapBeforeRecovery` is active and no blocked record matches the requested thread or is ownerless non-shared.
- Coalesce concurrent failed `host.readProcesses` calls across opens queued behind an in-flight failed read, while keeping subsequent sequential opens reading fresh.
- Publish an `entry` record with `stopAttempted: true` before `stopTargetBatch` even when `blockedByEntryId` has no prior `entry` record for `item.entry.id` (including entries recovered from unreadable files or directories), and deduplicate candidates in `deadToReap`.
- Evaluate newly added matching Windows deferrals (from concurrent `forgetIfStopped`) against the live process table at the end of `ensureClearedForThreadImpl`.
- Exclude Windows CLI runtimes and CLI toolchain directories (`dotnet.exe`, `java.exe`, `go.exe`, `pytest.exe`, and their `Program Files` / `AppData\Local\Programs` CLI folders) from `isInstalledAppCommand` while keeping GUI launchers (`javaw.exe`, `pythonw.exe`) and installed desktop apps (`chrome.exe`, `Persi.exe`, etc.) protected.
- Extract cohesive ledger state/signaling helpers into `providerProcessLedgerState.ts` so every modified file stays under 1,500 lines.
- Add targeted regression tests in `ProviderProcessLedgerFollowup.test.ts`.

Out:
- Reopening or editing increment `2079-crash-orphan-agent-reap` (remains closed and unchanged).
- Changing Decision D-05 (Windows opens remain allowed while the OS process table is unreadable and no repeat live survivor is confirmed).
- Live Windows host execution (`win` is unreachable; Windows behavior is verified with simulated host tests).
- Merging the PR, deploying, or closing this increment.

## Acceptance Criteria
- [x] AC-01: An open for an unrelated thread returns `{ cleared: true }` immediately without waiting on `recoverySemaphore` while another thread holds the lock (when no `reapBeforeRecovery` is running and no shared or ownerless record matches), and concurrent opens waiting behind a failing `host.readProcesses` share that single failed read while later sequential opens perform a fresh read.
- [x] AC-02: On Windows, when an entry recovered from an unreadable ledger file or directory starts a stop attempt and that open is cancelled during the grace wait, `stopAttempted: true` is already recorded so a follow-up open that observes the survivor alive and then hits unreadable post-stop polls returns `{ cleared: false }`.
- [x] AC-03: On Windows, when `forgetIfStopped` records a matching unreadable-table deferral while an open on the same thread is reading a process table that shows the closing process alive, that open stops or blocks on the live survivor instead of returning `{ cleared: true }`.
- [x] AC-04: On Windows, `isInstalledAppCommand` returns `false` for `dotnet.exe`, `java.exe`, and other CLI runtimes under `Program Files` (so `refreshDescendants` records them and `reapBeforeRecovery` stops them), while returning `true` for GUI launchers (`javaw.exe`, `pythonw.exe`) and installed desktop apps (`chrome.exe`, `Persi.exe`).

## Approach
1. Extract `BlockedLedgerRecord`, ledger entry encoding/file helpers, `isWindowsUnreadableDeferral`, `hasRelevantBlockedRecord`, and `stopTargetBatch` from `apps/server/src/process/ProviderProcessLedger.ts` into `apps/server/src/process/providerProcessLedgerState.ts` so `ProviderProcessLedger.ts` stays well below 1,500 lines.
2. In `ProviderProcessLedger.ts`:
   - Track `reapInProgressCount` around `reapBeforeRecoveryImpl`, and check `reapInProgressCount > 0 || hasRelevantBlockedRecord(...)` before acquiring `recoverySemaphore` in `ensureClearedForThread`.
   - Track a monotonic `readEpoch` / `lastFailedReadEpoch` around `host.readProcesses` in `ensureClearedForThreadImpl` and `reapBeforeRecoveryImpl` so concurrent opens queued behind an in-flight failed read share that `undefined` result, while any later sequential open (`entryEpoch > lastFailedReadEpoch`) or any open after a successful read performs a fresh read.
   - In `reapEntrySet`, when `blockedByEntryId.get(item.entry.id)` is `undefined`, insert an `entry` record with `stopAttempted: true` and `unverifiedUnreadableTable: true` before `stopTargetBatch`, updating `initialBlockedById` consistently, and deduplicate `deadToReap` by `entry.id` in `ensureClearedForThreadImpl`.
   - In `ensureClearedForThreadImpl`, track visited entry IDs and inspect newly inserted matching Windows deferrals at the final check against the already-read live `table` (`byPid` for `unobserved-pid`; `resolveLiveTargetsForEntry` + `reapEntrySet` for `entry` when alive in `table`).
3. In `apps/server/src/process/providerProcessIdentity.ts`:
   - Keep `javaw.exe` and `pythonw.exe` protected as Windows GUI launchers.
   - Add `dotnet.exe`, `java.exe`, `javac.exe`, `go.exe`, `pytest.exe`, `ruby.exe`, `perl.exe`, `php.exe`, `cmake.exe`, `ninja.exe`, `msbuild.exe`, `uv.exe`, `pip.exe`, `pip3.exe` to `WINDOWS_CLI_RUNTIME_BASENAMES` and exempt standard Windows CLI toolchain directories (`dotnet`, `go`, `nodejs`, `git`, `powershell`, JDK folders, `AppData/Local/Programs/Python`) from `isInstalledAppCommand` unless the executable is a GUI launcher.
4. Keep all reproduction and edge-case tests in `apps/server/src/process/ProviderProcessLedgerFollowup.test.ts` and verify existing process-ledger tests stay green.

## Decisions
### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Failed-read sharing scope -> epoch-based sharing for opens already queued before a failed `host.readProcesses` finishes (not a wall-clock TTL), so sequential retries immediately read fresh (reversible).
- D-02 Windows CLI classification -> keep `Program Files` desktop-app protection by default while exempting known CLI runtime basenames and CLI toolchain subdirectories, and keeping `javaw.exe`/`pythonw.exe` protected as GUI launchers (reversible).
- D-03 Unobserved/late close deferrals absent from an older snapshot -> only promote/reap late deferrals confirmed alive in the open's `table`; never delete a newly added deferral solely because an older `table` did not contain it (reversible).

### Open
- none

## Tasks

### T-01 Extract ledger helpers and fix lock scope, failed-read sharing, stopAttempted publishing, and close race
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/process/providerProcessLedgerState.ts, repositories/anton-abyzov/specwithcode/apps/server/src/process/ProviderProcessLedger.ts, repositories/anton-abyzov/specwithcode/apps/server/src/process/ProviderProcessLedgerFollowup.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/server exec vp test run src/process/ProviderProcessLedgerFollowup.test.ts src/process/ProviderProcessLedgerWindows.test.ts src/process/ProviderProcessLedger.test.ts src/process/ProviderProcessLedgerFailClosed.test.ts

### T-02 Allow Windows Program Files CLI runtimes (dotnet.exe, java.exe) while keeping desktop apps protected
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/process/providerProcessIdentity.ts, repositories/anton-abyzov/specwithcode/apps/server/src/process/ProviderProcessLedgerFollowup.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/server exec vp test run src/process/ProviderProcessLedgerFollowup.test.ts src/process/ProviderProcessLedgerFailClosed.test.ts src/process/ProviderProcessLedger.test.ts

## Known limits at close (December 29, 2026)

The closing review (`reports/closing-findings.md`) says ship with six low findings. They stay open in the code:

- AC-03 holds when the open's fresh second read of the process table succeeds. If that read fails, the open is allowed, in line with D-05. The tests require this.
- A cancellation during the short save of a stop attempt can lose the stop marker (`ProviderProcessLedger.ts:431`).
- A block recorded during the late table read is seen only by the next open (`ProviderProcessLedger.ts:1410`).
- A desktop app that an agent starts from the `nodejs` or Python `Scripts` folder can be stopped by crash recovery (`providerProcessIdentity.ts:397`).
- Two test gaps: some folder rules and some late-check branches have no test.
- Windows behaviour was only simulated, never run on a real Windows machine.
