<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=3bd054013578ab048dd0f4e3812f06c57d3377c7 head=2382deef7c8045464db26c15b3af201761aa411d at=2026-12-29T08:35:08.304Z -->
# Review: 2102 PR #2225 fix the update timing workflow
Verdict: ship · risk: low · 8 files · 2 findings (0 critical, 0 high, 0 medium, 2 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity reviewing PR #2225 by Claude Fable 5.2)

Reviewed commit: `2382deef7c8045464db26c15b3af201761aa411d` on branch `2102-fix-update-timing` (`https://github.com/anton-abyzov/persi/pull/2225`, base `84dff15b6a056a7c84c7a7ec53cf9033fc8a1b02`).

Increment: `2102-faster-install-smaller-footprint` (AC-05, AC-08; follow-ups from PR #2202 review).

CI on PR #2225 at `2382deef7c8045464db26c15b3af201761aa411d`: 19 passed, 0 failed, 14 path-filtered checks skipped (including `PR Gate`, `PR Gate (release)`, `PR Gate (typecheck)`, `Security / Workflow security (zizmor)`, `Desktop Windows and Linux`, and `Scripts (macos-15)`). Manual dispatch run `https://github.com/anton-abyzov/persi/actions/runs/52476522500` on this branch succeeded for release `1.3.51` across all three active jobs: NSIS x64 (`9.8 s` on disk, `17.3 s` up, `49.8` of `166.9 MB` fetched), AppImage x64 (`2.3 s` on disk, `5.5 s` up, `38.7` of `184.3 MB` fetched, logging `the old window never answered the install request`), and `.deb` arm64 (`16.6 s` on disk, `20.8 s` up).

## Focus Checks Verified

1. **Release workflow safety (`.github/workflows/release-windows-linux.yml:954-959,1325-1332`, `.github/workflows/update-timing.yml:17-65`)**:
   - **Cannot fail, delay or block a release**: The `gh workflow run update-timing.yml` call sits at the very end of the final step of `publish` (line 1332), after all uploads, feeds, checksums, attestations, and release-note edits finish, and after `gh workflow run release-train.yml`. The step has `continue-on-error: true` (line 1328), so any error leaves `publish`'s job result as `success` (`mac-sums-signature` still runs, and `retry` does not trigger). `gh workflow run` is a single fire-and-forget dispatch POST and does not wait for the dispatched workflow.
   - **Permissions**: `publish` already holds `actions: write` (line 959, used for `release-train.yml`). `update-timing.yml` now declares only `contents: read` (line 31), which covers sparse checkout, `gh release view/list/download` against the public release (including published prereleases before `release-train.yml` promotes them), and `actions/upload-artifact`.
   - **Never a required job**: `update-timing.yml` triggers exclusively on `workflow_dispatch` (no `pull_request`, `push`, `schedule`, `workflow_call`, or `workflow_run`), keeps `continue-on-error: true` on all four measurement jobs, and has no downstream waiter.

2. **macOS differential base integrity (`apps/desktop/src/updates/macDifferentialBase.ts:124-184,290-293`, `apps/desktop/src/updates/DesktopUpdates.ts:901,1173,2025`)**:
   - **Cannot install wrong bytes and preserves full-download fallback**: `applyKeepingWaiting` runs `prepareBase(false)`, keeping an unmapped `update.zip` only when `baseVersion` matches `runningVersion` or a present `pending/` download (`readPendingAppDownload` checks both `update-info.json` and the zip file on disk). Verified against `electron-updater@6.8.9` (`DownloadedUpdateHelper.js:88-131`, `MacUpdater.js:87-120`): across restarts `getValidCachedUpdateFile` verifies the `pending/` file's SHA-512 before reusing it, and if a real download runs against a wrong or corrupt `update.zip`, `MacUpdater.differentialDownloadInstaller` fails SHA-512 verification and falls back to `httpExecutor.download` (full download, also SHA-512 verified). Normal new-version downloads (`DesktopUpdates.ts:901`) still call `differentialDownloads.apply` (`beforeDownload: true`), dropping an unmapped waiting base before fetching a newer release.

3. **Bounded waits cannot report a passing number for an update that did not happen (`scripts/release/update-timing-proof.mjs:179-207,440-460`)**:
   - `until` (lines 179-198) races each `read()` against `sleep(deadline - Date.now() + everyMs)`, throwing on a wedged read and failing with `Timed out after ...` once past the deadline (verified in Node 22 that `Promise.race` absorbs late rejection of the losing `sleep` promise without triggering `unhandledRejection`). `evaluate` (lines 202-204) bounds the CDP `/json` fetch with `AbortSignal.timeout(10_000)`.
   - `run()` (lines 440-459) requires both `onDiskAt !== null` (NSIS registry `DisplayVersion === candidateVersion` or AppImage new file/inode with exact `candidateFile.size`) and `upAt !== null` (a `main window created` trace event strictly after `installStarted`, checked only once `onDiskAt !== null`) before reaching the 5 s cap on `answered` (line 457). Unconditionally after line 458, `platform.verify()` (line 459) checks NSIS `ProductVersion` or AppImage `sha512` against the candidate before writing `timing.json` or calling `reportTiming()`.

4. **Inlined-package scan (`scripts/build-desktop-artifact.ts:4574-4582`)**:
   - Always reads `${chunkPath}.map` whenever present and unions `inlined`, `inlinedPackages`, and `regionCount` with the chunk text scan, closing the PR #2202 finding where a string literal matching the module-comment regex could blind source-map scanning.

## Findings

### [low] apps/desktop/src/updates/DesktopUpdates.ts:1040 gate-open restage still uses `differentialDownloads.apply` and drops an unmapped waiting base
`makeAppActivationControl` is wired with `downloadUpdate: differentialDownloads.apply.pipe(Effect.andThen(electronUpdater.downloadUpdate))` (`DesktopUpdates.ts:1040-1042`). Inside `apps/desktop/src/updates/appActivationControl.ts`, `deps.downloadUpdate` is invoked only from `restageDownloadedUpdate` (`line 128`) when `state.status === "downloaded"` (`line 120`) to restage the waiting cached download for Squirrel.Mac once the app swap gate opens. Because this path still calls `differentialDownloads.apply` (`beforeDownload: true`) rather than `differentialDownloads.applyKeepingWaiting` (`beforeDownload: false`), a macOS update that arrived via a full download while the swap gate was closed still has its hard-linked `update.zip` deleted by `prepareMacDifferentialBase` (`macDifferentialBase.ts:166-175`) and copied back (~195 MB) by `MacUpdater.done` (`MacUpdater.js:112`) during gate-open restaging. No wrong bytes, network re-download, or data loss occurs.

Fix: change `DesktopUpdates.ts:1040` from `differentialDownloads.apply` to `differentialDownloads.applyKeepingWaiting`.

### [low] .github/workflows/release-windows-linux.yml:1332 `shell: bash` (`-e`) skips dispatching `update-timing.yml` if `release-train.yml` dispatch fails
Line 1332 runs both dispatches in one `shell: bash` command separated by `;`: `gh workflow run release-train.yml -R "$GITHUB_REPOSITORY" --ref main; gh workflow run update-timing.yml -R "$GITHUB_REPOSITORY" --ref main -f version="$VERSION"`. GitHub Actions executes `shell: bash` with `-eo pipefail`, so if the `release-train.yml` dispatch returns non-zero (for example a transient API 5xx), bash exits before dispatching `update-timing.yml`. The reverse direction is already safe because `release-train.yml` runs first and `continue-on-error: true` prevents any dispatch failure from affecting `publish`.

Fix: preserve independence on the same line, e.g. `s=0; gh workflow run release-train.yml -R "$GITHUB_REPOSITORY" --ref main || s=$?; gh workflow run update-timing.yml -R "$GITHUB_REPOSITORY" --ref main -f version="$VERSION" || s=$?; exit "$s"`.

Nits: `scripts/release/update-timing-proof.mjs:12-14` header comment still describes the removed `--run-id` artifact path; `.github/workflows/update-timing.yml:74,125,171` still names the step `Fetch the previous release` although it now downloads both candidate and previous releases; `scripts/release/update-timing-proof.mjs:187` leaves losing `sleep(...)` timers ref'd until `process.exit()` (harmless while lines 490 and 493 exit explicitly).
