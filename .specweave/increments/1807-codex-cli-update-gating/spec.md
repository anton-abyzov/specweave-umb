# Codex CLI version gating and provider update reliability

## Problem

Two linked failures hit Persi users whenever a provider ships a new model alongside a required CLI release (observed December 11, 2026 with `gpt-6.3-astra` and Codex CLI `v0.177.1`):

1. **Model/CLI version skew and sticky sessions**:
   - Upstream `openai/codex` gates `gpt-6.3-astra` behind `minimal_client_version: "0.177.0"`, yet Persi's managed Codex path (`CodexChatGptModels.ts:66-92`, `CodexInstallation.ts:59-102`) pins Codex `0.172.0` while querying `GET https://api.openai.com/v1/models` with no `client_version` filter and synthesizing capabilities via `borrowedCapabilities()`.
   - Shared Model Lanes and synced thread selections target `gpt-6.3-astra` on machines whose Codex CLI is still `< 0.177.0`, where `packages/shared/src/modelLanes.ts:327` reports `"not offered by this account"` instead of a CLI-version gap.
   - After Codex updates on disk, `ProviderSessionManager.ts:2456-2501` keeps reusing the already-running shared `codex app-server` child process because `CodexAdapterV2.ts:7366-7395` (`replaceWhenIdle`) only checks token expiry and subscription changes, never the binary fingerprint. Existing threads keep hitting `Provider error after 5/5 retries: stream disconnected before completion` while brand-new chats succeed.

2. **Opaque provider update failures (`Update command exited with code 1.`) and unclear progress**:
   - `providerMaintenanceRunner.ts:221-229` hardcodes `"Update command exited with code 1."` while relegating real `stderr` to `updateState.output`. `ProviderUpdateLaunchNotification.logic.ts:606-612` drops `output` from the toast, and `ProviderSettingsPanel.tsx` / `ProviderInstanceCard.tsx` never render `provider.updateState` or `output`, making the toast's `Settings` button a dead end.
   - Clicking `Update` in `ProviderUpdatePrimaryNotification.tsx:374` closes the toast immediately while `shouldShowPrimaryProviderUpdateToast` suppresses `"running"` views. Worse, `ProviderUpdatePrimaryNotification.tsx:301-324` reads stale prior `failed` `updateState` before the new `"running"` push arrives, immediately popping a fake failure toast and nulling `activeToastRef.current` so the real in-flight result is dropped.
   - `providerMaintenance.ts:485-556` spawns bare `"npm"`, `"pnpm"`, `"bun"`, `"yarn"`, `"volta"`, and `"vp"` instead of resolving the owning package manager beside the install prefix (unlike Homebrew at line 572), falls back to `codex update` even for non-standalone Codex binaries (`CodexDriver.ts:97-107`, `providerMaintenance.ts:480-484`), and `stagedProviderUpdate.ts:24` caps `execFile` `maxBuffer` at 64 KB while `recordFailedUpdate` discards `output: null`.

## Scope

In:
- Filter managed Codex `/v1/models` discovery by installed `client_version` / `minimal_client_version` so models requiring a newer Codex CLI are never advertised by an older managed runtime.
- Recycle idle shared `codex app-server` sessions via `replaceWhenIdle` when the resolved Codex binary path, realpath, or mtime changes after an update.
- Distinguish "CLI update required" from `"not offered by this account"` in Model Lanes routing when a provider is behind latest.
- Surface a condensed `stderr` failure reason in `providerMaintenanceRunner.ts` and failed update toasts, preserve `output` on staged/thrown failures (and raise `stagedProviderUpdate.ts` `maxBuffer`), and hydrate `ProviderUpdatesAction` / Settings with live `provider.updateState` error details and collapsible output.
- Fix the stale-failure race in `ProviderUpdatePrimaryNotification.tsx`, keep visible in-progress status when an update starts, and treat duplicate clicks while running as attaching to progress rather than failing.
- Harden updater command resolution in `providerMaintenance.ts` (resolve sibling `npm` inside `npmPrefix`, add non-interactive/low-noise flags for `npm` and `brew`, restrict `codex update` fallback to standalone installs only).

Out:
- Silent background auto-updating of user CLIs (kept as an explicit open policy decision for Anton).
- Rewriting `CodexInstallation.ts` release manifest hosting or adding automatic downloads for non-managed CLIs.

## Acceptance Criteria

- [ ] AC-01: Managed Codex model discovery passes `client_version` and filters out any `/v1/models` entry whose `minimal_client_version` exceeds the running Codex binary version.
- [ ] AC-02: Updating a Codex CLI binary on disk causes `CodexAdapterV2` `replaceWhenIdle` to report a binary-updated replacement reason so idle shared `codex app-server` sessions recycle automatically on the next turn.
- [ ] AC-03: Model Lanes routing reports a CLI-update-needed reason instead of `"not offered by this account"` when the provider is behind latest (`versionAdvisory.status === "behind_latest"`) and does not list the lane model.
- [ ] AC-04: Failed provider update commands include a concise extracted `stderr`/`stdout` reason in `updateState.message` and failed toasts, staged updates use at least a 2 MB buffer and preserve `output` on error, and Settings / `ProviderUpdatesAction` display the live `provider.updateState` failure message and collapsible installer output.
- [ ] AC-05: Retrying a provider update after a prior failure never fires a stale failure toast from the previous attempt or drops the in-flight attempt's completion, and clicking `Update` keeps a visible running state until completion.
- [ ] AC-06: `providerMaintenance.ts` resolves `<npmPrefix>/bin/npm` when present, passes `--no-audit --no-fund` to npm and `HOMEBREW_NO_AUTO_UPDATE=1` to Homebrew, and returns manual-only instead of `codex update` for non-standalone Codex binaries outside known package managers.

## Approach

1. **Part A (Version skew & sticky session fixes)**:
   - `repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexChatGptModels.ts` and `CodexManagedProvider.ts`: pass installed version to `/v1/models` (`?client_version=<version>`) and filter out entries whose `minimal_client_version` is newer than the installed binary.
   - `repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.ts`: capture a lightweight binary fingerprint (resolved path + realpath + mtimeMs) at `openSession` and return a replacement reason from `replaceWhenIdle` when the fingerprint changes.
   - `repositories/anton-abyzov/specwithcode/packages/shared/src/modelLanes.ts` and `apps/web/src/components/settings/ModelLanesSettings.tsx`: distinguish `"update CLI to check availability (vX -> vY)"` when `provider.versionAdvisory?.status === "behind_latest"`.
2. **Part B (Updater reliability, observability & progress clarity)**:
   - `repositories/anton-abyzov/specwithcode/apps/server/src/provider/providerMaintenance.ts`: resolve owning `npm` binary under `npmPrefix` (falling back to `"npm"`), add `--no-audit --no-fund` for npm and `HOMEBREW_NO_AUTO_UPDATE=1` for brew, and prevent non-standalone Codex installs from falling back to `codex update` (set `standaloneOnly` or omit fallback when `isCommandPath` is specified for Codex).
   - `repositories/anton-abyzov/specwithcode/apps/server/src/provider/stagedProviderUpdate.ts` and `providerMaintenanceRunner.ts`: increase `execFile` `maxBuffer` to 2 MB, capture stderr/stdout on thrown `execFile` errors into `ProviderMaintenanceCommandError.output`, and summarize the first meaningful error line into `failureMessage(result)` so toasts never show only `"Update command exited with code 1."`.
   - `repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderUpdatePrimaryNotification.tsx`, `ProviderUpdateLaunchNotification.logic.ts`, and `ProviderUpdatesAction.tsx`: track attempt start timestamp (`dispatchedAtIso`) so stale prior `failed` states never fire a fake failure toast, show an in-progress toast/indicator while running, and hydrate `ProviderUpdatesAction` rows from live `provider.updateState` so clicking `Settings` shows the failed reason and expandable `Installer output`.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01: Surface a concise 1-line extracted `stderr` cause in the failed update toast while keeping full output behind expandable `Installer output` in Settings/Updates dialog -> default (reversible).
- D-02: Recycle idle `codex app-server` sessions automatically after a CLI binary update via existing `replaceWhenIdle` rather than killing mid-turn sessions -> default (reversible).

### Open
- D-03 (Policy choice for Anton): Should Persi silently auto-update provider CLIs (either all eligible CLIs or only Persi-owned staged/managed CLIs) when idle, or keep explicit user-triggered updates plus inline `"Update Codex & retry"` recovery prompts? Recommended default: auto-update only Persi-managed/staged runtimes when idle (with a Settings toggle), keep explicit user confirmation for user-owned Homebrew/npm installs, and add inline `"Update & retry"` on stale-CLI model failures.

## Tasks

### T-01 Gate managed Codex model catalog by installed client version and fix lane reason
- AC: AC-01, AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexChatGptModels.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexChatGptModels.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/CodexManagedProvider.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelLanes.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelLanes.test.ts] | Test: `pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/server exec vitest run src/provider/CodexChatGptModels.test.ts && pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/shared exec vitest run src/modelLanes.test.ts`

### T-02 Recycle idle Codex app-server sessions when the Codex binary updates on disk
- AC: AC-02 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.test.ts] | Test: `pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/server exec vitest run src/orchestration-v2/Adapters/CodexAdapterV2.test.ts -t "replaceWhenIdle"`

### T-03 Harden provider update commands and surface real failure reasons and output
- AC: AC-04, AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/providerMaintenance.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/providerMaintenance.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/stagedProviderUpdate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/stagedProviderUpdate.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/providerMaintenanceRunner.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/providerMaintenanceRunner.test.ts] | Test: `pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/server exec vitest run src/provider/providerMaintenance.test.ts src/provider/stagedProviderUpdate.test.ts src/provider/providerMaintenanceRunner.test.ts`

### T-04 Fix stale-failure toast race, keep visible update progress, and hydrate failure output in Settings
- AC: AC-04, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderUpdatePrimaryNotification.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderUpdateLaunchNotification.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderUpdateLaunchNotification.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderUpdatesAction.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderUpdatesAction.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderUpdatesAction.test.tsx] | Test: `pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/web exec vitest run src/components/ProviderUpdateLaunchNotification.logic.test.ts src/components/ProviderUpdatesAction.test.tsx`
