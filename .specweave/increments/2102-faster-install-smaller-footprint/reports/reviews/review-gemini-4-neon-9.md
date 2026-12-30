<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=ae5ad315cd32e4ae33ed60b23073824544b14aae head=ae5ad315cd32e4ae33ed60b23073824544b14aae at=2026-12-29T09:04:27.553Z -->
# Review: 2102 Closing review of evidence, spec and ledger
Verdict: ship · risk: low · 5 files · 3 findings (0 critical, 0 high, 0 medium, 3 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity reviewing increment 2102 closing evidence by Claude Fable 5.2)

Reviewed commit: `ae5ad315cd32e4ae33ed60b23073824544b14aae` in `repositories/anton-abyzov/specwithcode` (detached at `origin/main`, containing all five merged PRs of increment 2102: #2200 `191ad1c426`, #2202 `cc542f18ff`, #2201 `cdb005990b`, #2210 `dbc9085705`, #2225 `593a505159`). Verification passed at December 29, 2026 09:00:10 UTC (`reports/verify.md`).

## Findings

### [low] .specweave/increments/2102-faster-install-smaller-footprint/reports/before-after.md:80 Windows x64 baseline differential percentage cites the macOS zip figure (`32.5 %`) instead of Windows x64 (`33.4 %`)

Line 80 states `1.3.48 to 1.3.49 changed 32.5 %` for Windows x64. Both `reports/baseline-artifacts-1.3.49.md:335` (`59,737,814 / 178,677,520 = 33.4 %`) and `reports/baseline-install-update-timing.md:31` record `33.4 %` for `Persi-1.3.49-x64.exe`; `32.5 %` is the macOS `Persi-1.3.49-arm64.zip` figure (`baseline-artifacts-1.3.49.md:334`). The v1.3.51 Windows x64 blockmap diff (`49.8 MB`, `29.9 %`) is verified exact (`49,840,903 / 166,938,888 = 29.86 %`), and no spec target depends on this baseline cell.

Fix: change `32.5 %` to `33.4 %` on line 80.

### [low] .specweave/increments/2102-faster-install-smaller-footprint/reports/before-after.md:58-59 Linux server tarball baseline unpacked sizes are misstated by 0.1 to 0.2 MB

Lines 58 and 59 list `Before MB` as `561.0` for Linux x64 and `561.2` for Linux arm64. In `reports/baseline-artifacts-1.3.49.md:263-264`, Linux x64 unpacked is `561,242,534` bytes (`561.2 MB`) and Linux arm64 unpacked is `561,145,444` bytes (`561.1 MB`). All `After MB` values (`215.1` and `209.7 MB`), exact byte counts (`215,079,961` and `209,700,071`), and percentage reductions (`-61.7 %` and `-62.6 %`) match the actual `v1.3.51` tarballs and exact baseline bytes.

Fix: change `Before MB` on line 58 to `561.2` and on line 59 to `561.1`.

### [low] .specweave/increments/2102-faster-install-smaller-footprint/spec.md:81 open review findings list is stale after PR #2225 merged

Line 81 still says "the three other low findings of the #2202 review are with the packages worker". PR #2225 (`593a505159`, merged December 29, 2026) resolved those three findings (`macDifferentialBase.ts` restage in `stageForInstall`, `build-desktop-artifact.ts` `.map` scan, and `update-timing-proof.mjs` `workflow_run` fetch path), while its own review (`reports/reviews/review-gemini-4-neon-8.md`) recorded two different low findings (`apps/desktop/src/updates/DesktopUpdates.ts:1040` gate-open restage still using `differentialDownloads.apply`, and `.github/workflows/release-windows-linux.yml:1332` `shell: bash` `-e` coupling the two workflow dispatches), and PR #2210 left one low finding (`apps/server/src/homeUsage/scratchRetention.ts:186`). No acceptance criterion is affected.

Fix: update line 81 if `spec.md` is edited before archival.

## Closing Evidence Checked and Verified

1. **Release `v1.3.51` download sizes (`reports/before-after.md:28-44` vs `~/.specwithcode/m4/scratch/2026-12-29-install-footprint-after/artifacts/v1.3.51/` and `reports/baseline-artifacts-1.3.49.md`)**:
   - Checked all 13 release artifacts with `os.path.getsize` / `ls -l`: every byte count, rounded MB, and percentage change matches exactly (`Persi-1.3.51-arm64.dmg` `198,025,738` / `-8.0 %`, `Persi-1.3.51-arm64.zip` `194,308,985` / `-6.5 %`, `Persi-1.3.51-x64.exe` `166,938,888` / `-6.6 %`, `Persi-1.3.51-arm64.exe` `157,517,464` / `-6.5 %`, `Persi-1.3.51-amd64.deb` `159,760,316` / `-7.5 %`, `Persi-1.3.51-arm64.deb` `151,856,304` / `-7.5 %`, `Persi-1.3.51-x86_64.AppImage` `184,281,741` / `-7.5 %`, `Persi-1.3.51-arm64.AppImage` `182,176,637` / `-6.7 %`, `studio-1.3.51-756e00137c83.tar.gz` `106,989,375` / `-36.5 %`, `studio-1.3.51-linux-x64-756e00137c83.tar.gz` `71,621,151` / `-57.5 %`, `studio-1.3.51-linux-arm64-756e00137c83.tar.gz` `69,431,441` / `-58.8 %`, `studio-1.3.51-win32-x64.zip` `115,827,020` / `-2.0 %`, `studio-1.3.51-win32-arm64.zip` `105,006,178` / `-2.2 %`).
   - Verified `hdiutil imageinfo` reports `Format: ULFO` (`UDIF read-only compressed (lzfse)`).
2. **Unpacked sizes, `.map` removal, blockmap diffs and targets (`reports/before-after.md:46-84`)**:
   - Re-derived unpacked sizes read-only with `bsdtar -tvf` (`Persi-1.3.51-x64.exe` `537,484,210`, `Persi-1.3.51-arm64.exe` `520,226,785`, `deb-amd64` `488,211,627`, `deb-arm64` `485,544,671`, `studio-1.3.51` tarballs `305,611,431` / `215,079,961` / `209,700,071`, Windows zips `328,578,714` / `298,172,520`), `squashfs-sizes.py` (AppImages `484,769,351` / `482,471,763`), and `apparent.py` (`Persi.app` `476,386,994` including 112 bytes of symlink targets, `476,386,882` regular files only; both `476.4 MB`). All 12 `After` byte counts match.
   - Confirmed 0 `.map` files in all three POSIX server tarballs.
   - Re-derived blockmap diffs: macOS zip `1.3.50 -> 1.3.51` `69,467,120` bytes (`35.75 %` -> `35.8 %`), Windows x64 `1.3.50 -> 1.3.51` `49,840,903` bytes (`29.86 %` -> `29.9 %`), macOS zip `1.3.49 -> 1.3.50` `63,957,688` bytes (`30.77 %` -> `30.8 %`).
   - Confirmed targets met/missed table (`before-after.md:67-73`) accurately reports both misses (`476.4 MB` vs `475 MB` target; macOS server tarball `107.0 / 305.6 MB` vs `90 / 260 MB` under D-09) and all met targets.
3. **Spec honesty and folded ACs (`spec.md:22-34, 67-82`)**:
   - Checked all 8 folded ACs against "Scope narrowed on December 29, 2026" and `before-after.md`: no ticked criterion hides an unnamed miss, and nothing listed under `before-after.md` "Not measured" (`lines 130-137`) is claimed as verified in `spec.md`.
   - Confirmed both `spec.md:14,78` and `before-after.md:24` state plainly that the goal of halving the data folder is not met.
   - Verified `apps/server/src/rebuildableContent.ts:156` (no `lstat` fallback for `DT_UNKNOWN` in `tree()`), `apps/server/src/storageCleanup.ts:525` (`removalsWithoutApparentSize`), and `apps/server/src/serviceUpdate/ServiceUpdatePreparation.ts` (`1,499` lines) match `spec.md:80-81`.
4. **Ledger and T-15 skip (`ledger.jsonl`, `apps/desktop/src/window/DesktopApplicationMenu.ts:211`, `ProjectCall.ts:76`, `LiveControl.ts:116`)**:
   - Confirmed `T-01` through `T-14` are `done` and `T-15` is `skipped` with reason `"The legacy helper still runs Live Control and the project call display, so it stays."`
   - Confirmed on `ae5ad315cd32` that `DesktopApplicationMenu.ts:211` calls `openLiveControl` and `ProjectCall.ts:76` calls `openCallDisplay`, both routed through `LiveControl.ts:116` to `Resources/voice/persi-live-control` (`MAC_LIVE_CONTROL_NAME`).

Nits: `before-after.md:60` reports `-3.9 %` (from rounded MB) vs `-4.0 %` (from exact bytes `-3.959 %`); `before-after.md:71` reports `11.8 MB` smaller (from rounded `178.7 - 166.9`) vs `11.7 MB` (from exact `11,738,632` bytes); `before-after.md:124` lists `105.3 GiB` total next to rounded chart bars summing to `105.4 GiB` (matches `dependency-prune-blockers.md:54-59`); `spec.md:79` omits AppImage from the CI list already given on line 76.
