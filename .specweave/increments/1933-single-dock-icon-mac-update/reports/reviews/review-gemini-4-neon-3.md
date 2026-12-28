<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=dbeb0fabcf766307ee1a53f1fdd5ca14d3a3d6a6 head=3f1bc97c2e059174d8437c8ab0b5b5040c4b7698 at=2026-12-18T09:14:03.952Z -->
# Review: PR #1795 Round 2 — Single Dock icon on macOS (1933-single-dock-icon-mac-update)
Verdict: ship · risk: low · 6 files · 0 findings · since c367f19717fc · head 3f1bc97c2e05
Reviewer context: fresh session (gemini-4-neon, google) reviewing commit `3f1bc97c2e059174d8437c8ab0b5b5040c4b7698` on branch `1933-single-dock-icon-mac`

## Findings

None. All four Round 1 findings are verified fixed in `3f1bc97c2e059174d8437c8ab0b5b5040c4b7698`.

## Round 1 Verification

- **F1 (high, secondary does not quit in `DesktopClerk.make`) — Resolved.**
  `apps/desktop/src/app/DesktopClerk.ts:144-154` calls `Electron.app.exit(0)` immediately when `macLock === "early"` and `!isPrimaryInstance`. Verified in `apps/desktop/src/main.ts:358-363` that `layerDesktopClerk` completes before `Layer.flatMap` constructs `layerDesktopApplicationRuntime`, and verified empirically against the repo's Electron 44.10.1 binary that pre-ready `app.exit(0)` terminates synchronously before any subsequent statement, microtask, or timer executes. No swap-updater cleanup, shell-environment probe, `before-quit` handler, or `ArtifactAppShims` fiber starts in a secondary macOS process.

- **F2 (medium, `after-install` clears GPU caches and unblocks `whenReady` fibers) — Resolved / Scope confirmed.**
  `apps/desktop/src/app/DesktopClerk.ts:159-162` now gates `DesktopUserData.clearStaleGpuCaches` on `isPrimaryInstance && macLock !== "after-install" && electronVersion !== undefined`, preventing a disk-image or translocated copy from deleting the running primary's GPU caches. Confirmed against `apps/desktop/src/artifactApps/ArtifactAppShims.ts:422-444` that the `ArtifactAppShims` `whenReady` race for a disk-image copy is pre-existing (disk-image copies already ran full startup through `whenReady` before this PR) and is neither introduced nor worsened here; leaving it out of scope is acceptable.

- **F3 (medium, docs claim another Persi home folder runs side by side) — Resolved.**
  `docs/studio/mac-self-install.md:70-72` now accurately states that the profile folder lives under `HOME` (`~/Library/Application Support`), so another `HOME` runs side by side while another Persi home folder under the same `HOME` shares the profile and hands over.

- **F4 (medium, lock-ordering test and `after-install` handover coverage) — Resolved.**
  `apps/desktop/src/app/DesktopClerk.test.ts:47-49`, `148`, `289`, `340-360` now assert `["requestSingleInstanceLock", "exit:0"]` for a secondary macOS instance and bind `macLock.requests = events` in the primary test so `["setPath:userData:/tmp/app-data/SpecWithCode", "createClerkBridge", "requestSingleInstanceLock"]` enforces real call order. `apps/desktop/src/app/macInstanceLock.ts:48-61` extracts `macPrimaryBeforeReady` and `macHandsOverAfterInstall`, wired into `apps/desktop/src/app/DesktopClerk.ts:149` and `apps/desktop/src/app/DesktopApp.ts:646-659`, with both outcomes and non-matching timings covered in `apps/desktop/src/app/macInstanceLock.test.ts:61-90`.

## Round 1 Nits

Agreed to leave untaken. None block shipping (`ARTIFACT_APP_SHIM_LAUNCH_ARGUMENT` reveal during pre-server startup is a pre-existing narrow window; `DesktopLifecycle.relaunch` already exits before relaunch and Chromium unlinks dead-PID locks on macOS; `macInstanceLockTiming` is mocked in `DesktopClerk.test.ts`).

## Verification Notes

- Inspected `git diff c367f19717fca9f702cf848f00c900897245fb8d..3f1bc97c2e059174d8437c8ab0b5b5040c4b7698` across all 6 files in `repositories/anton-abyzov/specwithcode`.
- Checked PR #1795 GitHub checks on `3f1bc97c2e059174d8437c8ab0b5b5040c4b7698`: `PR Gate (packages 1/3)`, `PR Gate (packages 2/3)`, `PR Gate (packages 3/3)`, `No assistant attribution`, and `gitleaks` are green.
