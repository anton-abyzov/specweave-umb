# Codex CLI version gating and provider update reliability

## Problem

Two linked failures hit Persi users across the fleet whenever a provider ships a new model alongside a required CLI release (observed December 11, 2026 with `gpt-6.3-astra` and Codex CLI `v0.177.1`):

1. **Model/CLI version skew and sticky sessions**:
   - Upstream `openai/codex` gates `gpt-6.3-astra` behind `minimal_client_version: "0.177.0"`, yet Persi's managed Codex path (`CodexChatGptModels.ts:66-92`, `CodexInstallation.ts:59-102`) pins Codex `0.172.0` while querying `GET https://api.openai.com/v1/models` with no `client_version` filter and synthesizing capabilities via `borrowedCapabilities()`.
   - On M5, switching from `managed` to `existing` (required to view usage limits, which `CodexManagedProvider.ts:34-38` blocks) changed the model catalog to `0.172.0`'s list, where `packages/shared/src/modelLanes.ts:327` reported `"not offered by this account"` instead of a CLI-version gap. All 6 `gpt-6.3-astra` turns on M5 failed with 5/5 reconnects and `"stream disconnected before completion: An error occurred while processing your request."`.
   - After Codex updates on disk, `ProviderSessionManager.ts:2456-2501` keeps reusing the already-running shared `codex app-server` child process because `CodexAdapterV2.ts:7366-7395` (`replaceWhenIdle`) only checks token expiry and subscription changes, never the binary fingerprint.

2. **Fleet-wide provider update failures (`Update command exited with code 1.`), silent log loss, and unclear progress**:
   - On M5, `existing` mode resolved `codex` to Persi's own bundled runtime copy (`/Users/anton/.specwithcode/commands/codex` -> `tools/codex/0.172.0/bin/codex`). Because `tools/codex/` matched no package manager, `CodexDriver.ts` fell back to `codex update`, crashing in **10.4-11.9 ms** on all 3 update clicks today (`15:44:55`, `15:58:19`, `16:04:59` EST).
   - `providerMaintenanceRunner.ts` never logged failed updates or stderr to server logs (`Effect.logWarning`), and `providerStatusCache.ts:155` strips `updateState`, erasing all failure evidence on restart.
   - `providerMaintenanceRunner.ts` hardcoded `"Update command exited with code 1."` while relegating real `stderr` to `updateState.output`, `ProviderUpdateLaunchNotification.logic.ts` dropped `output` from toasts, and `ProviderInstanceCard.tsx` / `ProviderUpdatesAction.tsx` never hydrated live `provider.updateState` or collapsible `Installer output`.
   - Clicking `Update` in `ProviderUpdatePrimaryNotification.tsx` closed the toast immediately and could fire a stale prior `failed` `updateState` before the new `running` push arrived, dropping the real in-flight result.
   - `providerMaintenance.ts` spawned bare `"npm"` (failing or drifting under stripped daemon `PATH`s such as `linux-mini`'s systemd service `/proc/3564523/environ`), `stagedProviderUpdate.ts` capped `execFile` `maxBuffer` at 64 KB and leaked temp `codex-<ver>-XXXXXX` stage directories on failure, and `recordFailedUpdate` discarded `output: null`.

## Scope

In:
- Filter managed Codex `/v1/models` discovery by installed `client_version` / `minimal_client_version` so models requiring a newer Codex CLI are never advertised by an older managed runtime.
- Recycle idle shared `codex app-server` sessions via `replaceWhenIdle` when the resolved Codex binary path, realpath, mtime, size, or wrapper content changes after an update.
- Distinguish "not listed by installed CLI vX (update to vY)" from `"not offered by this account"` in Model Lanes routing when a provider is behind latest.
- Surface a condensed `stderr` failure reason in `providerMaintenanceRunner.ts` and failed update toasts, preserve `output` on staged/thrown failures, log all terminal update outcomes (`Effect.logWarning` / `Effect.logInfo`) durably on the server, raise `stagedProviderUpdate.ts` `maxBuffer` to 2 MB, atomically remove failed stage directories on error, and hydrate `ProviderUpdatesAction` / Settings (`ProviderInstanceCard`) with live `provider.updateState` error details and collapsible `Installer output`.
- Fix the stale-failure race in `ProviderUpdatePrimaryNotification.tsx` via `dispatchedAtIso` filtering and show a live loading toast until completion.
- Harden updater command resolution in `providerMaintenance.ts`: resolve sibling `<npmPrefix>/bin/npm` with `<prefix>/bin` prepended to `PATH`, pass `HOMEBREW_NO_AUTO_UPDATE=1` to Homebrew, restrict `codex update` fallback to standalone installs only (`fallback: false`), and return an explicit `manualUpdateReason` for Persi's bundled `.specwithcode/.../tools/<provider>/` copies.

Out:
- Silent background auto-updating of user CLIs (kept as open Decision D-03 for Anton).
- Touching live Codex auth / switching `setupMode` or upgrading `CodexInstallation.ts` release manifest pins (requires Anton's approval).

## Acceptance Criteria

- [x] AC-01: Managed Codex model discovery passes `client_version` and filters out any `/v1/models` entry whose `minimal_client_version` exceeds the running Codex binary version.
- [x] AC-02: Updating a Codex CLI binary on disk causes `CodexAdapterV2` `replaceWhenIdle` to report a binary-updated replacement reason so idle shared `codex app-server` sessions recycle automatically on the next turn.
- [x] AC-03: Model Lanes routing reports a CLI-update-needed reason instead of `"not offered by this account"` when the provider is behind latest (`versionAdvisory.status === "behind_latest"`) and does not list the lane model.
- [x] AC-04: Failed provider update commands include a concise extracted `stderr`/`stdout` reason in `updateState.message` and failed toasts, log durably with `Effect.logWarning`, staged updates use a 2 MB buffer, preserve `output`, and clean up failed stage dirs on error, and Settings / `ProviderUpdatesAction` display the live `provider.updateState` failure message and collapsible installer output.
- [x] AC-05: Retrying a provider update after a prior failure never fires a stale failure toast from the previous attempt or drops the in-flight attempt's completion, and clicking `Update` keeps a visible running state until completion.
- [x] AC-06: `providerMaintenance.ts` resolves `<npmPrefix>/bin/npm` with `<prefix>/bin` prepended to `PATH` when present, sets `HOMEBREW_NO_AUTO_UPDATE=1` for Homebrew, returns manual-only instead of `codex update` for non-standalone Codex binaries (`fallback: false`), and returns an explicit `manualUpdateReason` for Persi's bundled runtime copy under `.specwithcode/.../tools/<provider>/`.

## Decisions

### Asked
- none

### Defaulted
- D-01: Surface a concise 1-line extracted `stderr` cause in the failed update toast while keeping full output behind expandable `Installer output` in Settings/Updates dialog -> default (reversible).
- D-02: Recycle idle `codex app-server` sessions automatically after a CLI binary update via existing `replaceWhenIdle` rather than killing mid-turn sessions -> default (reversible).

### Open
- D-03 (Policy choice for Anton): Should Persi silently auto-update Persi-owned staged/managed CLIs when idle (with a Settings toggle) and prune old staged releases beyond the last 3 versions, or keep explicit user-triggered updates?
- D-04 (Architecture choice for Anton): Unify M5 onto one Codex source serving both usage and latest models (either install npm/Homebrew/fleet-wrapper Codex on M5 and point Runtime settings at it, or bump `CodexInstallation.ts` + enable usage reading in managed mode).

## Tasks

### T-01 Gate managed Codex model catalog by installed client version and fix lane reason
- AC: AC-01, AC-03 | Status: Done | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexChatGptModels.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexChatGptModels.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/CodexManagedProvider.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelLanes.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelLanes.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelLanesSettings.tsx]

### T-02 Recycle idle Codex app-server sessions when the Codex binary updates on disk
- AC: AC-02 | Status: Done | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/codexBinaryFingerprint.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/codexBinaryFingerprint.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.test.ts]

### T-03 Harden provider update commands, atomic stage cleanup, durable logging, and real failure reasons
- AC: AC-04, AC-06 | Status: Done | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/providerMaintenance.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/providerMaintenance.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/CodexDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/CodexDriver.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/stagedProviderUpdate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/stagedProviderUpdate.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/providerMaintenanceRunner.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/providerMaintenanceRunner.test.ts]

### T-04 Fix stale-failure toast race, keep visible update progress, and hydrate failure output in Settings
- AC: AC-04, AC-05 | Status: Done | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderUpdatePrimaryNotification.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderUpdateLaunchNotification.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderUpdateLaunchNotification.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderUpdatesAction.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderUpdatesAction.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderUpdatesAction.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderInstanceCard.tsx]
