# Stop surviving agent processes before resuming threads after a server crash

## Problem

When the Persi server dies abruptly (`SIGABRT`, `SIGKILL`, OOM), Effect scope finalizers do not run. Local provider processes (`claude`, `codex app-server`, ACP runtimes such as Antigravity/Copilot/Grok/Devin/Muse, `opencode`, `pi`) and their spawned descendants can survive parent death because:

1. `ProviderProcessSupervisor` keeps its descendant ledger only in memory, reaps only inside `Scope.addFinalizer`, and is recording-only on Windows.
2. `OwnedProcessTree` (used by Claude) also tracks process identity and descendants only in memory.
3. On restart, `ProviderRuntimeRecoveryService.reconcile("startup")` assumes all provider processes are already gone, immediately reconciles projection state, and enqueues `provider-runtime.continue` / `provider-runtime.resume-queue` effects; `EffectWorker` starts immediately afterwards and opens replacement provider sessions without verifying old OS processes exited.
4. `LeftoverProcesses` only runs a delayed background sweep (first sweep after 2 minutes, 10-minute minimum process age, `ppid === 1`, skipping active/recent threads, POSIX-only), so it does not stop an orphan before its thread resumes.
5. `OpenCodeServerLedger` covers only OpenCode on POSIX and runs its startup reap asynchronously (`Effect.forkScoped`) rather than blocking thread recovery.

On December 27, 2026 on M5, the Halfturn coordinator reported two overlapping-session cases for thread `thread:delegated-task:command%3Amcp%3A8ce4bf1e-372c-43ee-b7cc-6f679aae31d6%3Adelegate-task%3Ahalfturn-fc-realism-20261224`. Independent read-only verification of both Claude transcripts on M5 confirmed two coupled failure mechanisms:
- **Case 1** (`/Users/anton/.claude/projects/-Users-anton-Projects-halfturn/df16f972-6c4e-48d7-bb87-bbf70341ff27.jsonl`, last timestamp `2026-12-27T23:18:46.274Z`): ~8 minutes after the 6:09 PM EST restart, the old session successfully called `mcp__studio-code__studio_thread_read` at `23:17:51.772Z` and performed 6 `Read` calls.
- **Case 2** (`/Users/anton/.claude/projects/-Users-anton-Projects-halfturn/b9468957-1b28-4507-aa46-2818451375ad.jsonl`, last timestamp `2026-12-27T23:48:43.658Z`): after the 6:46:31 PM EST crash, shell commands failed (`PreToolUse` hook connection closed), while `Read`, `Edit` (`NEXT.md` at `23:47:41Z`), `Write`/`Edit` (`note-from-the-old-session.md` at `23:48:25Z`–`23:48:37Z`), `TaskStop`, and Persi MCP tools (`studio_queue_list` at `23:47:41Z`, `studio_thread_read` at `23:47:48Z`) all succeeded against the restarted server.
- **Second root cause (`McpSessionRegistry` deterministic token reuse):** `McpSessionRegistry.issue` derives bearer tokens deterministically from `(installKey, threadId, providerInstanceId, generation)`. Without calling `McpSessionRegistry.invalidateThread(threadId)` on startup crash/survivor recovery, a surviving pre-crash session keeps valid MCP access and even revives when the replacement run re-issues the same token.

Both OS process survival and MCP bearer token reuse are directly reproduced and regression-tested with synthetic parent-loss tests.

## Scope

In:
- Persistent, cross-platform (`darwin`, `linux`, `win32`) provider process ledger (`ProviderProcessLedger`) stored atomically under `<stateDir>/provider-processes/` recording owner server identity (`pid`, `startTime`), provider root (`pid`, `startTime`, `pgid`, `command`), `ownsRootGroup`, observed process groups and descendants, `threadId`, `shared`, and `providerInstanceId`.
- Wiring `ProviderProcessSupervisor` (on POSIX and Windows) and provider adapters (`ClaudeAdapterV2`, `CodexAdapterV2`, `AcpAdapterV2`, `AcpClientTerminals`, `PiAdapterV2`, `OpenCodeAdapterV2`, `OpenCodeServerOwner`, `OpenCode2Server`, `OpenCodeDriver`) so every supervised provider process and ACP terminal command is persisted on spawn, updated as descendants appear, and forgotten only after confirmed exit.
- Blocking startup recovery gate in `ProviderRuntimeRecoveryService.reconcile("startup")` (and update-resume paths) that finds surviving provider processes and descendants from dead prior server instances, stops them (`SIGTERM` -> grace -> `SIGKILL` on POSIX; pure-.NET PowerShell 5.1 `Win32_Process` CIM DMTF UTC FILETIME verification and `[System.Diagnostics.Process]::GetProcessById` termination on Windows), and confirms exit before any thread resumes.
- Fail-closed behavior on unconfirmed exits: keep the ledger record, withhold `provider-runtime.continue` / `provider-runtime.resume-queue`, cancel pre-existing unsettled continuation/resume effects for blocked threads, and refuse replacement `ProviderSessionManager.open(...)` until the surviving process is confirmed gone. On POSIX (and on Windows whenever the process table is readable and confirms a surviving process, a ledger file cannot be decoded, or a prior stop attempt still observes the process alive), recovery fails closed; on Windows when the OS process table itself is unreadable or times out without confirming a surviving process, recovery defers enforcement (retaining the ledger entry on disk and logging a warning so restricted Windows hosts are not permanently locked out of opening sessions) and re-enforces fail-closed once a readable table confirms a survivor.
- Strict safety invariants: verify process identity beyond PID (OS start time, UID, command) to defeat PID reuse; never touch live peer servers, copied `stateDir` entries, the new server, its ancestors/process group, or unrelated/external processes; leave normal shutdown and app-update drains clean and fast.
- Synthetic parent-loss reproduction test and unit/integration coverage for crash path, stubborn `SIGTERM`-ignoring processes, PID reuse, shared provider processes, unconfirmed exits, normal shutdown, app update, and Windows host logic (including live Windows PowerShell 5.1 verification).

Out:
- Changing live Persi service processes, screen reservations, or production SQLite state.
- Merging, deploying, or restarting Persi (stopped at PR + review + checks for owner review; PR #2142 and Windows fix PR #2162 were subsequently merged after review and CI verification).
- Touching PR #2134 files (`ProjectionStore.ts`, `ProviderTurnStartService.ts`, `ProviderTurnStartService.test.ts`, `TurnStartReads.test.ts`, `turnStartHandoffs.ts`).
- Changing `LeftoverProcesses` periodic telemetry heuristics beyond ensuring compatibility.

## Acceptance Criteria

- [x] AC-01: Synthetic parent-loss reproduction proves that without startup ledger reaping, a detached stand-in provider process (and descendant) outlives a `SIGKILL`ed parent server and continues writing; with the fix, startup recovery stops both and confirms exit before resuming the thread.
- [x] AC-02: `ProviderProcessLedger` persists root, owner, process groups, descendants, `threadId`, `shared`, and `providerInstanceId` atomically under `<stateDir>/provider-processes/`, verifies process identity using OS start time + command (+ UID on POSIX) on macOS, Linux, and Windows, and never signals a PID-reused unrelated process, a live peer server's entries, a copied `stateDir`'s entries, or the current server/ancestors/PGID.
- [x] AC-03: Startup recovery escalates from gentle stop (`SIGTERM`) to forced stop (`SIGKILL`) for processes that ignore `SIGTERM`, handles escaped descendants, and handles shared provider processes (`shared: true`, including non-detached `codex app-server` and `opencode` 2.x) without signalling the server's own process group.
- [x] AC-04: Recovery fails closed (keeps the ledger record, withholds and cancels `provider-runtime.continue` / `provider-runtime.resume-queue` effects for affected threads or matching `providerInstanceId` / all threads for shared entries, and refuses replacement `ProviderSessionManager.open` until cleared) whenever a surviving process is confirmed alive and not yet exited, a ledger file is unreadable/undecodable, or on POSIX the process table cannot be read while dead-owner entries exist. On Windows, if the OS process table is unreadable or times out without confirming a surviving process (including on a first post-stop poll before any poll confirms the process still alive), recovery defers blocking (retains the ledger entry on disk, logs a warning, and allows session opens while the table stays unreadable) and enforces fail-closed as soon as a readable table confirms a surviving process or a repeat stop attempt observes it still alive.
- [x] AC-05: Normal shutdown and app-update drains close scopes, confirm process exit, and delete ledger entries so the next startup performs a fast no-op and never touches healthy or non-Persi processes.
- [x] AC-06: All targeted tests (`ProviderProcessLedger.test.ts`, synthetic crash recovery test, `ProviderProcessSupervisor.test.ts`, `ProviderRuntimeRecoveryService.test.ts`, `ProviderSessionManager.test.ts`, `providerSpawnSites.test.ts`, `OpenCodeServerLedger.test.ts`, `serverRuntimeStartup.test.ts`) and required repo checks pass, and independent Review-track review findings are verified and resolved.

## Approach

1. **`apps/server/src/process/ProviderProcessLedger.ts` (new)**:
   - Implement as an Effect `Context.Reference` with a safe no-op default (matching `ProviderProcessSupervisor` and `ProcessOwnerRegistry`) so unrelated unit tests need no extra layers, plus a live `layer` wired in `apps/server/src/server.ts` alongside `ProviderProcessSupervisor.layer`.
   - Atomic JSON entries under `<stateDir>/provider-processes/<entryId>.json` via `writeFileStringAtomically`.
   - Cross-platform process observation & termination behind an injectable `ProviderProcessHost` interface so macOS (`ps`), Linux (`/proc`), and Windows (pure-.NET PowerShell 5.1 `Win32_Process` WMI query with explicit CIM DMTF UTC offset parsing to FILETIME and `[System.Diagnostics.Process]::GetProcessById` kill, `-ExecutionPolicy Bypass -InputFormat None -EncodedCommand`, zero `Import-Module`) are both live-capable and deterministically unit-testable.
   - `track(...)` records owner + root identity immediately and returns a handle with `updateDescendants(descendants, groups)` and `forgetIfStopped()`.
   - `reapBeforeRecovery({ recoveringThreadIds })` validates `stateDir`, skips entries owned by a live peer server, reaps dead-owner entries (and on POSIX, when `recoveringThreadIds` is non-empty and no live peer server exists, runs a secondary env-tagged scan for `SPECWEAVE_STUDIO_PROCESS_OWNER === ownOwnerId` + `SPECWEAVE_STUDIO_THREAD_ID`), deletes confirmed-gone entries, retains unconfirmed entries on disk and in memory (failing closed on POSIX and whenever Windows confirms a surviving process or cannot decode a ledger file, while deferring unreadable-table entries on Windows until a readable table is available), and returns `ReapRecoveryResult` with `isBlocked(threadId, providerInstanceId)`.
   - `ensureClearedForThread({ threadId, providerInstanceId })` is an O(1) no-op when no unconfirmed entries remain; otherwise re-verifies/re-reaps matching unconfirmed entries and fails closed with an error if still alive/unverifiable (or defers unreadable-table-only entries on Windows while logging a warning).
2. **`apps/server/src/process/ProviderProcessSupervisor.ts`**:
   - Add optional `providerInstanceId?: string` to `ProviderProcessOwner`.
   - Wire `ProviderProcessLedger` on POSIX **and** Windows (so Windows also persists root/descendants and forgets on confirmed exit).
   - Sync newly observed descendants/groups from `sampleAll` into the entry's `updateDescendants`.
   - On scope finalizer, call `forgetIfStopped()` after `reap(ledger)` so entries are removed only when confirmed stopped.
3. **Provider adapters & terminals**:
   - Pass `{ threadId, providerInstanceId, shared? }` accurately from `ClaudeAdapterV2.ts`, `CodexAdapterV2.ts`, `AcpAdapterV2.ts`, `PiAdapterV2.ts`, `OpenCodeAdapterV2.ts`, `OpenCodeServerOwner.ts`, `OpenCode2Server.ts`, `OpenCodeDriver.ts`.
   - In `ClaudeAdapterV2.ts`, keep supervision scope open until `retryTreeEnd` completes when `endOwnedTree` falls back to background retry.
   - In `AcpClientTerminals.ts`, supervise spawned terminal child processes with `{ threadId }` from `sessionEnvironment?.SPECWEAVE_STUDIO_THREAD_ID`.
4. **`apps/server/src/orchestration-v2/ProviderRuntimeRecoveryService.ts` & `ProviderSessionManager.ts` & `server.ts`**:
   - Permanently retire pre-crash MCP bearer tokens via `McpSessionRegistry.invalidateThread(threadId)` during `reconcile("startup")` for all recovering threads and any threads with stopped or blocked ledger survivors, while leaving clean update restarts (no recovering threads, no ledger survivors) untouched.
   - Call `providerProcessLedger.reapBeforeRecovery({ recoveringThreadIds })` at the start of `reconcile("startup")` before reconciling projections or enqueuing continuation/resume effects.
   - For blocked threads, reconcile DB state (stop sessions, cancel runs, hold queued runs), withhold `provider-runtime.continue` and `provider-runtime.resume-queue`, and cancel pre-existing unsettled `provider-runtime.continue` / `provider-runtime.resume-queue` effects for those threads.
   - Guard `continueUpdateInterruptedRuns` and `requeueUpdateCancelledRuns` against blocked threads.
   - Guard `ProviderSessionManager.open` with `providerProcessLedger.ensureClearedForThread(...)` before calling adapter `openSession`.
   - Provide `ProviderProcessLedger.layer` in `apps/server/src/server.ts`.

### Rejected Alternatives
- Relying on `LeftoverProcesses`: its 2-minute startup delay, 10-minute minimum age, active/recent thread exclusions, and POSIX-only implementation make it unsuitable as a pre-resume safety gate.
- Using `OpenCodeServerLedger` as-is: OpenCode-only, POSIX-only, forks `reapOrphans` asynchronously without blocking recovery, and does not track descendants or fail-closed resume blocks.
- Killing by PID alone: unsafe against OS PID reuse after server death.

### Risks
- False positive kill of an unrelated process -> mitigated by matching PID + OS start time + command (+ UID on POSIX), excluding `protectedPids`/current PGID/system apps, and only signalling `-pgid` when a live member matches a recorded process identity.
- Shared server (`codex app-server`, `opencode 2.x`) surviving -> mitigated by recording `shared: true` + `providerInstanceId` and blocking all threads on that provider instance (or all threads if unknown) until confirmed gone.

## Decisions

### Asked
- D-01: Do not merge, deploy, or restart yet; leave live Persi service and screen reservations untouched; coordinate heavy checks with M5 coordinator (`project-coordinator:aed6d625-728f-47fa-a2be-fca0b276b965`) and stop after PR, independent review, and checks with release timing/scope/rollback report → user.
- D-02: No new software installed without naming software and source and stopping for approval → user (none needed).

### Defaulted (change any before sw-do)
- D-03: Persist ledger entries as atomic JSON files under `<stateDir>/provider-processes/` rather than SQLite, so writes never contend with `statev2.sqlite` during spawn or crash and work identically before SQLite recovery begins (reversible).
- D-04: Expose `ProviderProcessLedger` as a `Context.Reference` with a no-op default (matching `ProviderProcessSupervisor`) and provide its live layer in `server.ts` (reversible).
- D-05: Windows PowerShell 5.1 pure-.NET WMI/DMTF query and unreadable-table deferral (PR #2162, merged at `061ce52d81`, verified by `Windows Tests` run `52247070595` and `Desktop Windows and Linux` run `52248680842`): replace module-autoloaded `Get-CimInstance`/`Get-Process` with pure-.NET `[System.Management.ManagementObjectSearcher]` (explicit CIM DMTF UTC offset parsing) and `[System.Diagnostics.Process]::GetProcessById`, and defer blocking on Windows when the OS process table is unreadable/timed out without confirming a surviving process so restricted Windows installs are not permanently locked out while preserving crash protection whenever the process table is readable.

### Open
- none

## Tasks

### T-01 Reproduce parent-loss orphan survival and implement ProviderProcessLedger
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/process/ProviderProcessLedger.ts, repositories/anton-abyzov/specwithcode/apps/server/src/process/ProviderProcessLedger.test.ts | Test: pnpm --dir /Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-d07ef16d/repositories/anton-abyzov/specwithcode --filter @specweave-studio/server exec vitest run src/process/ProviderProcessLedger.test.ts

### T-02 Wire ProviderProcessLedger into ProviderProcessSupervisor and provider adapters/terminals
- AC: AC-02, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/process/ProviderProcessSupervisor.ts, repositories/anton-abyzov/specwithcode/apps/server/src/process/ProviderProcessSupervisor.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/PiAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/OpenCodeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/OpenCodeServerOwner.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/opencode2/OpenCode2Server.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/OpenCodeDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AcpClientTerminals.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts | Test: pnpm --dir /Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-d07ef16d/repositories/anton-abyzov/specwithcode --filter @specweave-studio/server exec vitest run src/process/ProviderProcessSupervisor.test.ts src/provider/providerSpawnSites.test.ts

### T-03 Gate startup recovery and replacement session opens on confirmed process exit
- AC: AC-01, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderRuntimeRecoveryService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderRuntimeRecoveryService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderSessionManager.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderSessionManager.test.ts | Test: pnpm --dir /Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-d07ef16d/repositories/anton-abyzov/specwithcode --filter @specweave-studio/server exec vitest run src/orchestration-v2/ProviderRuntimeRecoveryService.test.ts src/orchestration-v2/ProviderSessionManager.test.ts

### T-04 Add synthetic crash-recovery integration test, open PR, run Review-track review and gated checks
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/process/ProviderProcessLedger.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderRuntimeRecoveryService.test.ts | Test: pnpm --dir /Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-d07ef16d/repositories/anton-abyzov/specwithcode --filter @specweave-studio/server exec vitest run src/process/ProviderProcessLedger.test.ts src/process/ProviderProcessSupervisor.test.ts src/orchestration-v2/ProviderRuntimeRecoveryService.test.ts src/orchestration-v2/ProviderSessionManager.test.ts src/provider/providerSpawnSites.test.ts src/provider/OpenCodeServerLedger.test.ts src/serverRuntimeStartup.test.ts
