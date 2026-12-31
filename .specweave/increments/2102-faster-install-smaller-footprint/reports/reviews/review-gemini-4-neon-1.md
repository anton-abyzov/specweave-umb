<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=3bd054013578ab048dd0f4e3812f06c57d3377c7 head=e2077c3ab2ac4ed6ea641d82df74041a88ab2f62 at=2026-12-29T00:30:02.831Z -->
# Review: 2102 PR #2200 (artifact size budget and update timing record)
Verdict: fix first · risk: medium · 12 files · 5 findings (1 high, 3 medium, 1 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity reviewing PR #2200 by Claude Fable 5.2)

Reviewed commit: `e2077c3ab2ac4ed6ea641d82df74041a88ab2f62` on branch `2102-size-budget-update-record` (`https://github.com/anton-abyzov/persi/pull/2200`).
Increment: `2102-faster-install-smaller-footprint` (AC-02, AC-06, D-07, T-02, T-03).

## Findings

### High

1. **`apps/desktop/src/updates/updateTimingRecord.ts:124-133` (`updateFileBytes`) - Multi-file release feeds misclassify every Linux `.deb` full download as `"differential"` and report wrong `bytesTotal` on Windows arm64**
   - **Failure mode**: `updateFileBytes` assumes `electron-updater` always downloads `info.files[0]` and returns `sizes[0]`. Against the live `v1.3.49` GitHub release feeds:
     - `latest-linux.yml`: `files[0]` is `Persi-1.3.49-x86_64.AppImage` (`199,318,122` bytes), `files[1]` is `Persi-1.3.49-amd64.deb` (`172,770,748` bytes). Ratio `172,770,748 / 199,318,122 = 0.8668 <= 0.90` (`DIFFERENTIAL_SHARE` at `apps/desktop/src/updates/updateTimingRecord.ts:19`).
     - `latest-linux-arm64.yml`: `files[0]` is `Persi-1.3.49-arm64.AppImage` (`195,276,452` bytes), `files[1]` is `Persi-1.3.49-arm64.deb` (`164,206,268` bytes). Ratio `164,206,268 / 195,276,452 = 0.8409 <= 0.90`.
     - `latest.yml`: `files[0]` is `Persi-1.3.49-x64.exe` (`178,677,520` bytes), `files[1]` is `Persi-1.3.49-arm64.exe` (`168,452,168` bytes). Windows arm64 records the x64 installer size as `bytesTotal` (ratio `0.9428`, and flips to `"differential"` whenever arm64 is more than 10% smaller than x64).
   - Every full Linux `.deb` update (amd64 and arm64) records the AppImage size as `bytesTotal` and classifies `download` as `"differential"` instead of `"full"`, even though `.deb` updates never perform differential downloads. This directly violates AC-06 ("full or differential ... on macOS, Windows and Linux").
   - Note that `apps/desktop/src/updates/updateTimingRecord.test.ts:189` (`expect(updateFileBytes({ files: [{ size: 10 }, { size: 20 }] })).toBe(10)`) currently locks in this assumption without covering multi-file feeds or `downloadedFile`.
   - **Fix**: `electron-updater@6.8.9` (`AppUpdater.js:593-596`) emits `{ ...updateInfo, downloadedFile: updateFile }` on `update-downloaded`. Match `NodePath.basename(info.downloadedFile)` against `NodePath.basename(file.url)` in `info.files`, fall back to `NodeFS.statSync(info.downloadedFile).size`, and only fall back to `sizes[0]` when `downloadedFile` is absent.

### Medium

2. **`apps/desktop/src/updates/DesktopUpdates.ts:1530` and `apps/desktop/src/updates/appActivationControl.ts:167-169` - Updates installed on normal app quit (`autoInstallOnAppQuit`) are silently dropped**
   - **Failure mode**: `appActivationControl.ts:167-169` enables `autoInstallOnAppQuit` in normal production runs once the swap gate opens (when the local service already runs the target version). If the user quits Persi via Cmd+Q or closing the app instead of clicking "Restart to update", `electron-updater` installs the update without entering `DesktopUpdates.install()`.
   - Because `noteInstallQuit` is only wired at `apps/desktop/src/updates/DesktopUpdates.ts:1530`, `pending.quitAt` remains `null`. On the next start, `configureUpdateTiming` (`apps/desktop/src/updates/updateTimingRecord.ts:228`) exits early and writes no record to `updates[]`.
   - **Fix**: Call `noteInstallQuit(downloadedVersion)` on `before-quit-for-update` (or during `before-quit` when `autoInstallOnAppQuit` is true and a downloaded update is staged), preserving an existing `quitAt` if `DesktopUpdates.install()` already set it.

3. **`apps/desktop/src/updates/DesktopUpdates.ts:1272-1273, 1530-1531` - Failed or stalled `quitAndInstall` leaves stale `pending.quitAt` on disk**
   - **Failure mode**: `DesktopUpdates.ts:1530` persists `pending.quitAt` before calling `electronUpdater.quitAndInstall` (`DesktopUpdates.ts:1531`). When `quitAndInstall` throws (`ElectronUpdaterQuitAndInstallError`, `DesktopUpdates.ts:1548-1550`) or stalls into `recoverOwnStalledInstall` (`DesktopUpdates.ts:1538-1539`), `recoverFailedInstall` (`DesktopUpdates.ts:1272-1273`) clears `updateRestartMarker` and `installAttempt` but leaves `pending.quitAt` in `update-timings.json`.
   - If the app quits and relaunches within 30 minutes (`PENDING_QUIT_TTL_MS`), the next process either writes a bogus `"not-installed"` entry (still on the old version) or attributes up to 30 minutes of normal session time to `swapMs` (if `autoInstallOnAppQuit` installed on quit).
   - **Fix**: Export `clearInstallQuit()` from `updateTimingRecord.ts` (clearing `pending.quitAt` and `pending.stopWorkMs`) and call it inside `recoverFailedInstall` alongside `removeInstallAttempt`.

4. **`apps/desktop/src/updates/restartTrace.ts:55` and `apps/desktop/src/updates/updateTimingRecord.ts:147, 295-298, 318` - Stale `stopWorkMs` leaks from service-only updates or refused restarts**
   - **Failure mode**: `restartTrace.ts:55` calls `noteStopWork(mark.ms)` for every `mark.phase === "prepare"`. Both service-only updates (`apps/web/src/components/serviceUpdateRunFlow.ts:90`, which never quit the app) and app restart attempts later refused by `quietForUpdateQuit` / `beforeQuit` / `commitQuitHolds` (`apps/desktop/src/updates/DesktopUpdates.ts:1475, 1488, 1491`) emit `"prepare"` without quitting.
   - Module-level `stopWorkMs` in `updateTimingRecord.ts:147` has no expiry and is never cleared in `noteInstallQuit` (`line 318`) or on refusal. A later update install that does not emit `"prepare"` (for example an idle auto-install) inherits the stale `stopWorkMs`.
   - **Fix**: Record `{ ms, at }` for `stopWorkMs`, only apply it in `noteInstallQuit` if recorded within a short recent window (for example 10 minutes), and clear `stopWorkMs = null` in `noteInstallQuit` and `clearInstallQuit`.

### Low

5. **`apps/desktop/src/electron/ElectronMacSwapUpdater.ts:345-424` - Unsigned macOS swap updater omits `noteDownloadStarted()` and file size metadata**
   - **Failure mode**: `noteDownloadStarted()` is hooked in `apps/desktop/src/electron/ElectronUpdater.ts:309`, not in `ElectronMacSwapUpdater.ts:345`. Unsigned macOS builds start timing `downloadMs` only on the first >=1% progress event (`updateTimingRecord.ts:261`, `ElectronMacSwapUpdater.ts:377-379`), dropping DNS/TLS/TTFB. Additionally, `ElectronMacSwapUpdater.ts:420-423` emits `update-downloaded` without `files` or `downloadedFile` even though `target.zip.size` is available at line 367, leaving `bytesTotal` and `download` as `null`.
   - **Fix**: Call `noteDownloadStarted()` when `ElectronMacSwapUpdater.ts:download` begins and include `files: [{ url: target.zip.url, size: total || target.zip.size }]` in the `update-downloaded` payload.

## Areas Verified Clean

- **Artifact size budget and release safety (`scripts/artifact-size.ts`, `scripts/build-desktop-artifact.ts`, `scripts/studio-fleet/bundle.mjs`, `scripts/artifact-size.baseline.json`)**:
  - `artifactSizeMode` (`scripts/artifact-size.ts:35-39`) fails only on `GITHUB_EVENT_NAME === "pull_request"` or `STUDIO_ARTIFACT_SIZE_BUDGET=fail`. Release pipelines (`release-macos.yml`, `release-windows-linux.yml`, `scripts/release/release.sh`, unsigned desktop workflows, `jarvis-windows.yml`) all run in `warn` mode and cannot be blocked by size growth.
  - Unpacked folder mapping (`scripts/artifact-size.ts:201-206`) matches `app-builder-lib@26.15.6` (`platformPackager.js:93`): `mac-arm64`, `win-unpacked`, `win-arm64-unpacked`, `linux-unpacked`, and `linux-arm64-unpacked` map cleanly to the 5 `unpacked/*` keys in `scripts/artifact-size.baseline.json`.
  - All 19 baseline keys and byte values match `DESKTOP_ARTIFACT_NAME_TEMPLATE` and `reports/baseline-artifacts-1.3.49.md`.
  - `scripts/studio-fleet/bundle.mjs:33, 329-334` imports `scripts/artifact-size.ts` cleanly under Node `v22.20.0` erasable TypeScript stripping, writes size output to `stderr`, and keeps `stdout` strictly the JSON receipt.
  - No package contents changed.
- **Timing record safety, isolation, and privacy (`apps/desktop/src/updates/updateTimingRecord.ts`)**:
  - All filesystem I/O (`read`/`write`, lines 151-168) is wrapped in `try/catch` with atomic temp+rename and `mode: 0o600`; no hook can throw or block download, quit, or startup.
  - Extra accounts run as separate OS processes with isolated `STUDIO_HOME` (`<baseDir>/accounts/<id>`) and auto-updates disabled (`DesktopUpdates.ts:552`). Multi-window readiness is filtered to the main window (`DesktopAppActivation.ts:396-403`), and first `noteBackendReady` / `noteWindowReady` wins.
  - Startup order verified: `DesktopUpdates.layer` (`apps/desktop/src/main.ts:346`) runs `configureUpdateTiming` before `DesktopWindow.handleBackendReady` (`apps/desktop/src/app/DesktopApp.ts:415`) and `setRendererReady`.
  - Privacy verified: `update-timings.json` stores only versions, platform/arch, ISO timestamp, outcome, byte counts, download kind, and millisecond durations. No file paths, tokens, usernames, URLs, or user content.
- **CI status at review time**: 19 checks passing, 0 failing, 2 still running (`macOS arm64 unpack and launch`, one `Persi Jarvis helper on Windows` job). Both `Linux x64 install and launch` and `Windows x64 install and launch` passed in PR `fail` mode.

Nits: `scripts/studio-fleet/bundle.mjs:333` sends GitHub `::warning`/`::error` annotations to `stderr` (GitHub Actions only parses workflow commands on `stdout`, though keeping `stdout` pure JSON is the right call); `scripts/artifact-size.test.ts:141-163` omits the 3 `server-unpacked/*` keys from its baseline presence check; no integration test exercises `DesktopUpdates` to `updateTimingRecord` wiring.
