# Fix Antigravity additional project folder permissions and error diagnostics

## Problem

On December 14, 2026 on M5, switching thread `Abyzovs family films and photo albums` (in project `Persi`, which has `additionalFolders: ["/Users/anton/Projects/github/specweave-umb"]`) from Codex (`gpt-6.3-astra`) to Antigravity (`gemini-4-neon`) failed immediately even though the thread already had `runtimeMode: "full-access"`, `interactionMode: "default"`, and no restrictive sandbox or approval overrides.

Two defects combined:
1. `ProjectEnvironmentRuntime.ts`, `ProjectProviderCompatibility.ts`, and `coordinatorRecovery.ts` hardcoded `driver === "acpRegistry" && fullAccessAcpProjectFolders(runtimePolicy)`, excluding `driver === "antigravity"` even though Antigravity runs on ACP (`makeAcpAdapterV2`). In addition, `AntigravityAdapterV2` only allowed `[cwd, attachmentsDir]` in its ACP client filesystem roots (`antigravityClientFileRoots`) and did not propagate `projectAdditionalDirectories` to `AcpSessionRuntime` session activation/restarts.
2. `ProviderFailure.ts` ignored `ProjectEnvironmentError.detail` for `unsupported_provider` and emitted a single cryptic message ("For ACP, select Full access without a restrictive sandbox or approval override..."), never naming which permission, mode, or override was actually missing.

## Scope

In:
- Recognize `antigravity` alongside `acpRegistry` for Full-access additional project folders via a shared `@specweave-studio/contracts` helper (`providerSupportsFullAccessProjectFolders`).
- Propagate `projectAdditionalDirectories` into `AcpAdapterV2` client policy context, `AntigravityAdapterV2` client filesystem allowed roots (preserving credential-store protection and unapproved-path containment), and `AcpSessionRuntime` `loadSession` / `resumeSession` / `forkSession` `additionalDirectories`.
- Replace vague "For ACP" error copy with a shared plain-language Persi diagnostic helper (`projectFolderAccessErrorMessage`) naming the exact missing permission, active mode, Plan mode, approval/sandbox override, or unsupported provider, and honor trusted `ProjectEnvironmentError.detail` in `ProviderFailure.ts` and `ProjectWorkspaceError.detail`.
- Unit and integration regression tests covering Antigravity with additional project folders (Full access allowed, non-Full-access/Plan/overrides rejected with specific plain-language errors, switching from Codex to Antigravity, and Antigravity client file access to approved additional folders).

Out:
- Granting non-Full-access Antigravity sessions OS-level folder sandboxing (Antigravity remains Full-access-only for additional project folders, matching `acpRegistry`, because its shell tool is not OS-sandboxed to `additionalDirectories`).
- Changing non-ACP drivers (`grok`, `cursor`, `opencode`, `pi`), which continue to fail closed.
- Urgent release or forcing a live restart on M5 (ships in the regular 6-hour scheduled release).

## Acceptance Criteria

- [ ] AC-01: `providerSupportsFullAccessProjectFolders` in `packages/contracts/src/projectEnvironment.ts` accepts `"acpRegistry"` and `"antigravity"`, and `ProjectEnvironmentRuntime`, `ProjectProviderCompatibility`, and `coordinatorRecovery` allow Antigravity to run turns with additional project folders (and worktree own-folder access) whenever `fullAccessAcpProjectFolders(runtimePolicy)` is true.
- [ ] AC-02: `projectFolderAccessErrorMessage` in `packages/contracts/src/projectEnvironment.ts` produces plain-language Persi messages (no "For ACP" jargon and no "SpecWithCode" branding) naming the exact blocking condition: current permission mode vs Full access, Plan mode active, specific approval or sandbox override, Codex external sandbox override, or provider lacking additional-folder support. `ProjectEnvironmentRuntime`, `ProviderFailure`, `ProjectCoordinatorService`, `ProjectWorkspaceError`, and `coordinatorRecovery` surface these specific messages while preserving spoofed-error protection in `ProviderFailure`.
- [ ] AC-03: `AcpAdapterV2`, `AntigravityAdapterV2`, and `AcpSessionRuntime` pass `projectAdditionalDirectories` into Antigravity client filesystem allowed roots and ACP session activation/respawn `additionalDirectories`, allowing reads/writes inside approved additional folders while still rejecting unapproved paths and protected credential stores.
- [ ] AC-04: Regression tests cover Antigravity with additional folders (including Codex-to-Antigravity switch under Full access), every permission-mismatch diagnostic message, and Antigravity client filesystem access to approved additional folders; `specweave-studio checks run` passes cleanly inside `specweave-studio checks copy`.

- [ ] AC-05: A personal coordinator with an approved extra folder accepts an explicit Antigravity pick under unrestricted Full access. With narrow conversations on, automatic candidates still require no-shell enforcement. A restricted project refuses the same pick. Changing or removing an approved folder updates both native session context and client file access.

- [ ] AC-06: A new native session receives approved folders before the server records the turn and its context handoff. The prompt, attempt, snapshot and fork use the same native ID. A failed or pending activation gives no new client file access. A downgrade removes additional roots even on a same-session resume.

## Approach

1. `packages/contracts/src/projectEnvironment.ts` & `packages/contracts/src/projectWorkspace.ts`:
   - Export `providerSupportsFullAccessProjectFolders(driver)` returning `driver === "acpRegistry" || driver === "antigravity"`.
   - Export `projectFolderAccessErrorMessage(input)` mapping `runtimeMode` values to Persi UI labels (`Supervised`, `Auto-accept edits`, `Auto`, `Full access`), diagnosing Plan mode, approval/sandbox overrides, Codex external sandbox, or unsupported providers in plain user-facing language.
   - Update `ProjectWorkspaceError` so `unsupported_provider` uses `this.detail` when provided and falls back to plain Persi copy without "ACP" jargon.
2. `apps/server/src/project/ProjectEnvironmentRuntime.ts`, `ProjectProviderCompatibility.ts`, `ProjectCoordinatorService.ts`, `apps/server/src/orchestration-v2/ProviderFailure.ts`, `apps/web/src/components/studio/coordinatorRecovery.ts`:
   - Replace hardcoded `driver === "acpRegistry"` folder-policy checks with `providerSupportsFullAccessProjectFolders(driver)`.
   - Pass `detail: projectFolderAccessErrorMessage(...)` on `ProjectEnvironmentError` and `ProjectWorkspaceError` when throwing `unsupported_provider`.
   - In `ProviderFailure.ts`, prefer trusted `detail` from genuine `isProjectEnvironmentError(cause)` instances for `unsupported_provider`, falling back to clean plain-language copy for untrusted/bare objects.
3. `apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.ts`, `AntigravityAdapterV2.ts`, `apps/server/src/provider/acp/AcpSessionRuntime.ts`:
   - Track `latestProjectAdditionalDirectories` in `AcpAdapterV2`, expose it in `clientPolicyContext`, pass it to `clientFileSystem.readTextFile` / `writeTextFile`, include it in `makeRuntimeInput` and `activateSession` options, and forward `additionalDirectories` in `AcpSessionRuntime` `loadSession` / `resumeSession` / `forkSession`.
   - In `AntigravityAdapterV2`, include `additionalDirectories` in `antigravityClientFileRoots` and merge `input.additionalDirectories` with `attachmentsDir` in `makeRuntime`.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Keep Antigravity under `fullAccessAcpProjectFolders` (Full access + Default mode without restrictive overrides) rather than `providerEnforcesProjectFolders`, because Antigravity shell commands have client-boundary enforcement rather than an OS sandbox confining shell access to `additionalDirectories`. Reversible.
- D-02: Keep `ProviderFailure` trusting `detail` only when `isProjectEnvironmentError(cause)` is true, so spoofed plain objects cannot inject arbitrary error text. Reversible.
### Open
- none

## Tasks

### T-01 Add contracts helpers for Antigravity full-access folders and plain-language diagnostics
- AC: AC-01, AC-02 | Files: [repositories/anton-abyzov/specwithcode/packages/contracts/src/projectEnvironment.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/projectWorkspace.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/projectFolderPolicy.test.ts] | Test: node node_modules/vite-plus/bin/vp test run packages/contracts/src/projectFolderPolicy.test.ts

### T-02 Wire Antigravity folder support and specific diagnostics across server runtime, compatibility, failure formatting, and coordinator UI
- AC: AC-01, AC-02, AC-04, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectEnvironmentRuntime.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectProviderCompatibility.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectCoordinatorService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectCoordinatorService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFailure.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/coordinatorRecovery.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectEnvironmentRuntime.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectProviderCompatibility.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFailure.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/coordinatorRecovery.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/CoordinatorModelPicker.test.tsx] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectCoordinatorService.test.ts apps/server/src/project/ProjectEnvironmentRuntime.test.ts apps/server/src/project/ProjectProviderCompatibility.test.ts apps/server/src/orchestration-v2/ProviderFailure.test.ts && (cd apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/coordinatorRecovery.test.ts src/components/studio/shell/CoordinatorModelPicker.test.tsx)

### T-03 Propagate projectAdditionalDirectories into Antigravity client filesystem roots and ACP session activation
- AC: AC-03, AC-04, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AntigravityAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AcpSessionRuntime.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AntigravityAdapterV2.test.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Adapters/AntigravityAdapterV2.test.ts

### T-04 Bind fresh Antigravity sessions before handoff delivery and commit file grants only after successful activation
- AC: AC-03, AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AntigravityAdapterV2.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectEnvironmentRuntime.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectEnvironmentRuntime.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderAdapter.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AcpSessionRuntime.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Adapters/AntigravityAdapterV2.test.ts apps/server/src/project/ProjectEnvironmentRuntime.test.ts apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts

### T-05 Keep bound sessions and coordinator history intact during folder changes
- AC: AC-03, AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AntigravityAdapterV2.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Adapters/AntigravityAdapterV2.test.ts apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts
