<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=3bd054013578ab048dd0f4e3812f06c57d3377c7 head=1cdf917a4aa2733ea1d82702de26640935aed859 at=2026-12-29T00:37:35.934Z -->
# Review: 2102 PR #2200 Round 2 (artifact size budget and update timing record)
Verdict: ship · risk: low · 14 files · 3 findings (0 critical, 0 high, 1 medium, 2 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity reviewing PR #2200 round 2 by Claude Fable 5.2)

Reviewed commit: `1cdf917a4aa2733ea1d82702de26640935aed859` on branch `2102-size-budget-update-record` (`https://github.com/anton-abyzov/persi/pull/2200`).
Increment: `2102-faster-install-smaller-footprint` (AC-02, AC-06, D-07, T-02, T-03).

## Round 1 Verification

1. **Finding 1 [high] (`updateFileBytes` on multi-file feeds) — Fixed.** `apps/desktop/src/updates/updateTimingRecord.ts:139-160` matches `baseName(info.downloadedFile)` against `info.files[].url`, falls back to `NodeFS.statSync(downloadedFile).size`, then `files[0]?.size`, and finally `lastProgress?.total` (`line 322`). Verified against `electron-updater@6.8.9` (`DifferentialDownloader.js:54-57`, `FileWithEmbeddedBlockMapDifferentialDownloader.js:10`, `AppUpdater.js:593-596`): every `electron-updater` differential download requires `fileInfo.info.size` in `info.files` and emits `downloadedFile` for the reconstructed full file, so `updateFileBytes(info)` always resolves the full file size and `lastProgress.total` (the differential delta `grandTotal`) is never substituted for `bytesTotal`.
2. **Finding 2 [medium] (updates installed on ordinary quit) — Partially fixed (see Medium Finding 1 below).** `noteAppQuit()` is wired at `apps/desktop/src/app/DesktopLifecycle.ts:139` and preserves `quitToInstall: true` when `DesktopUpdates.install()` already ran; updates installed on an ordinary quit and reopened within 30 minutes are now recorded with `swapMs: null`. Ordinary quits reopened after more than 30 minutes are still dropped and leave a stale `pending` record that can be misrecorded on a later launch.
3. **Finding 3 [medium] (failed or stalled `quitAndInstall` leaving `quitAt`) — Fixed (with minor leftover, see Low Finding 3).** `clearInstallQuit()` is called in `recoverFailedInstall` (`apps/desktop/src/updates/DesktopUpdates.ts:1275`), clearing `quitAt`, `quitToInstall`, and in-memory `stopWork`.
4. **Finding 4 [medium] (stale `stopWorkMs` leak) — Fixed.** `stopWork` is timestamped (`updateTimingRecord.ts:176, 337`), expires after 10 minutes (`STOP_WORK_TTL_MS`, `line 361`), and is cleared on consumption and in `clearInstallQuit()` (`lines 362, 384`).
5. **Finding 5 [low] (`ElectronMacSwapUpdater` start time and file size) — Fixed.** `ElectronMacSwapUpdater.ts:360` calls `noteDownloadStarted()` before fetching, and its `download-progress` events (`lines 367-386`) supply `total` to `bytesTotal` via `updateTimingRecord.ts:322`.
6. **Nit taken.** `scripts/artifact-size.test.ts:160-162` now asserts the three `server-unpacked/*` baseline keys.

## Specific Round 2 Checks

- **`noteAppQuit()` safety in `DesktopLifecycle.ts:139`**: Cannot throw (`read` and `write` swallow errors at `updateTimingRecord.ts:180-197`), does not block quit or alter `event.preventDefault()`, and is safe across processes (extra-account processes use isolated `baseDir` with auto-updates disabled at `DesktopUpdates.ts:553`, `accounts?.quitThroughHub()` returns before `handleBeforeQuit` at `DesktopLifecycle.ts:365-368`, and processes without `DesktopUpdates` have `recorder === null`). Running twice across the two `before-quit` passes refreshes `quitAt` harmlessly on ordinary quits and is a no-op when `quitToInstall` is `true`.
- **Cancelled quit / quit holds**: `apps/desktop/src/window/QuitHold.ts` intercepts `before-input-event` before `app.quit()` so cancelled Cmd+Q holds never emit `before-quit`. Updater quit holds (`DesktopUpdates.ts:1477, 1493`) refuse before `noteInstallQuit()` (`line 1532`). No other `before-quit` listener in `apps/desktop/src/` cancels a quit, and `handleBeforeQuit` destroys windows via `destroyAll`, bypassing renderer `beforeunload`.
- **`quitToInstall` cleared wherever `quitAt` is**: Verified across all sites (`updateTimingRecord.ts:225, 262, 272, 326-327, 388`). No path clears `quitAt` while leaving `quitToInstall: true`.
- **Differential download `progress.total`**: Verified not mistaken for file size in `electron-updater@6.8.9` because `updateFileBytes(info)` runs first and always resolves the full file size for differential downloads.

## Findings

### Medium

1. **`apps/desktop/src/updates/updateTimingRecord.ts:258-265, 377-378` — Ordinary-quit updates reopened after 30 minutes are dropped, and the stale `pending` record is resurrected on a later restart of the new version**
   - **Failure mode**: On an ordinary quit (`noteAppQuit()`, `quitToInstall: false`), `autoInstallOnAppQuit` installs the update without relaunching (`ElectronMacSwapUpdater.ts:257`, `BaseUpdater.js:88`), so users routinely reopen Persi hours later (for example, the next morning). In `configureUpdateTiming`, the `PENDING_QUIT_TTL_MS` (30-minute) check at `line 258` runs before `if (pending.to === active.runningVersion)` at `line 266`. Any ordinary-quit update reopened more than 30 minutes later hits `lines 260-264`, clears `quitAt` and `quitToInstall`, and returns without recording the update — even though ordinary quits already record `swapMs: null` (`line 410`) and do not depend on `processStartedAt - quitAt`.
   - Worse, `lines 260-263` leave `pending` (`from: "1.0.0", to: "2.0.0", quitAt: null, quitToInstall: false`) on disk while the app is already running `2.0.0` (this also happens after a `quitToInstall: true` restart that wakes up after 30 minutes, as seen in `updateTimingRecord.test.ts:134-141`). Because `noteAppQuit()` at `line 377` does not check `file.pending.to === active.runningVersion`, the next time the user quits `2.0.0` and reopens it within 30 minutes, `noteAppQuit()` stamps `quitAt` onto the already-installed `1.0.0 -> 2.0.0` entry and `configureUpdateTiming` records a misdated install using that later launch's `at`, `backendReadyMs`, and `windowReadyMs`.
   - **Fix**: Check `pending.to === active.runningVersion` before applying `PENDING_QUIT_TTL_MS` (using the TTL only to null out `swapMs` when `quitToInstall` is `true`, or clearing `pending: null` whenever `pending.to === active.runningVersion` is skipped), and guard `noteAppQuit()` with `file.pending.to === active.runningVersion` so an already-installed `pending` is never stamped again.

### Low

2. **`apps/desktop/src/updates/updateTimingRecord.ts:73-74, 126-131, 144, 147` — Uncaught `decodeURIComponent` in `baseName` and 200-char `text()` cap on paths/URLs**
   - **Failure mode**: `baseName` calls `decodeURIComponent` without a `try/catch`, and `noteUpdateDownloaded` calls `updateFileBytes(info)` outside any `try/catch` directly before `runEffect(handleUpdateDownloaded(info))` (`DesktopUpdates.ts:2054-2055`). A filename or URL containing a literal `%` not followed by two hex digits throws `URIError` synchronously and drops `handleUpdateDownloaded`. In addition, `text()` caps strings at 200 characters; a custom feed URL or deep cache path exceeding 200 characters is rejected as `null`, skipping filename matching and `statSync`. Standard Persi release asset names avoid both in practice.
   - **Fix**: Wrap `decodeURIComponent` in `try/catch` (and skip URL-decoding local `downloadedFile` paths), and allow longer strings when reading `url` and `downloadedFile`.

3. **`apps/desktop/src/updates/updateTimingRecord.ts:262, 388` — `clearInstallQuit()` and TTL expiry preserve stale `pending.stopWorkMs` on disk**
   - **Failure mode**: `clearInstallQuit()` clears in-memory `stopWork`, `quitAt`, and `quitToInstall`, but leaves `file.pending.stopWorkMs` intact on disk (`line 388`, and likewise `line 262`). If a Restart attempt fails in `quitAndInstall` after writing `stopWorkMs` and the user later installs via an ordinary quit (`noteAppQuit()` spreads `...file.pending`), the ordinary-quit record inherits the failed restart's `stopWorkMs`.
   - **Fix**: Set `stopWorkMs: null` alongside `quitAt: null, quitToInstall: false` at `lines 262` and `388`.

## Verification Evidence

- Local targeted unit tests (`./node_modules/.bin/vp test run scripts/artifact-size.test.ts apps/desktop/src/updates/updateTimingRecord.test.ts apps/desktop/src/app/DesktopLifecycle.test.ts apps/desktop/src/electron/ElectronMacSwapUpdater.test.ts`): 4 files, 52/52 passed.
- PR #2200 CI at review time: 11 passing, 0 failing, 9 pending, 13 skipped.

Nits: `refuseAttempt` (`DesktopUpdates.ts:1471-1476`) does not clear in-memory `stopWork`, so an idle auto-install within 10 minutes of a refused Restart can still pick up that `stopWork` duration.
