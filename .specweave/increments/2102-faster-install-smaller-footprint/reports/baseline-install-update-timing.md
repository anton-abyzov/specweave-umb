# Baseline: install and update time per OS

Date: December 28, 2026. Source: app repository at `origin/main` `66dab9b3a9`. Machine: M5 (Apple silicon, signed release build in `/Applications/Persi.app`, running 1.3.49). Read-only study: no code changed, nothing installed, no update or release triggered.

Paths below are relative to `repositories/anton-abyzov/specwithcode/` unless they start with `~`. Short names: **BDA** = `scripts/build-desktop-artifact.ts`, **DU** = `apps/desktop/src/updates/DesktopUpdates.ts`, **EU** = `apps/desktop/src/electron/ElectronUpdater.ts`, **MSU** = `apps/desktop/src/electron/ElectronMacSwapUpdater.ts`, **UA** = `scripts/studio-fleet/update_agent.py`.

Every number marked **measured** comes from a log or CI record named next to it. Everything marked **hypothesis** is not measured.

Scratch data (parsed timelines, CI JSON, proof logs, blockmaps): `~/.specwithcode/m4/scratch/2026-12-28-install-footprint-baseline/timing/`.

## Summary

```chart
stack | macOS restart-to-update, median of 3 (M5) | s
Feed check | 2.0
Confirm dialog (person) | 8.8
Drain running work | 29.2
Quit app | 2.5
ShipIt swap and relaunch | 1.5
Process start | 1.6
Backend ready | 6.6
Renderer ready | 2.0
```

The parts above are each phase's median, so they add to 54.2 s. The measured end-to-end median from press to renderer ready is 55.5 s (47.4 to 56.9 s, n=3).

- **macOS:** electron-updater 6.8.9 with Squirrel.Mac. Every update downloads the full 207.8 MB zip, because differential download is turned off on macOS (DU:525-529). Download takes 28 to 69 s (n=5). Pressing Restart takes 47 to 57 s to a ready window (n=3). The largest part, 28 to 31 s, is draining running work. The bundle swap itself takes 1.2 s (n=221).
- **Windows:** NSIS with a blockmap differential package (BDA:3740). In CI, a silent install takes 17 to 21 s (n=3). No release workflow and no log measures a real update.
- **Linux:** a deb update goes through `pkexec update-helper` (gpgv, then `apt-get install`) and always downloads the full file. AppImage can use differential download, but no CI job tests it. In CI, a deb update takes 12.8 to 23.4 s from download to the new version running (n=6, x64 only).
- **Wasted downloads (measured):** on M5, 5 downloads in 26 hours led to 3 installs. 1.3.47 and 1.3.48 were downloaded in full and never installed. The ShipIt log holds 341 install requests and 221 completed installs since November 11, 2026.
- **Differential potential (measured from release blockmaps):** from 1.3.48 to 1.3.49, only 32.5 % of the Mac zip changed (67.5 of 207.8 MB). Windows x64 changed 33.4 % (59.7 of 178.7 MB). From 1.3.46 to 1.3.49 (three releases apart), the Mac zip changed 37.5 % (77.8 MB).

## 1. Code path per OS

### Packaging config

- There is no electron-builder file. `createBuildConfig` generates the config (BDA:3436-3765).
- Library versions: `electron-updater ^6.8.9` and `electron-builder 26.15.6` (`apps/desktop/package.json:30,41`).
- `publish` uses `provider: "github"`. Nightly builds use `releaseType` prerelease with `channel: "nightly"` (BDA:3275-3281). Mock feeds use `generic` (BDA:3515-3520). Preview and PR builds have no publish entry, so they get no blockmaps (BDA:3332-3341, 3507).
- **macOS:** `target: ["dmg","zip"]` (BDA:3545). `dmg.format` is not set, so the electron-builder default applies (BDA:3600-3618). Signing goes through `scripts/sign-macos.ts`. Unsigned builds use `identity: "-"` (BDA:3586-3588).
- **Windows:** `nsis = { differentialPackage: true, include: "windows/installer.nsh" }` (BDA:3740). `oneClick`, `perMachine` and `compression` are not set, so the defaults apply (hypothesis: oneClick true, perMachine false, compression "normal"). Also `npmRebuild: false` (BDA:3736) and `asarUnpack` for native files (BDA:3489-3491). Windows also ships `server.asar` and `wsl-runtime.tar.gz` (BDA:1211-1289).
- **Linux:** `target: ["AppImage","deb"]` (BDA:3636). The AppImage toolset is pinned to 1.0.3 (BDA:3625). deb `compression` is not set, so the default applies (hypothesis: xz). `afterInstall`/`afterRemove` templates and a `before-remove.sh` are set (BDA:3669-3676). The package ships `update-helper`, `update-key.gpg` and a polkit policy (BDA:3684-3686), and depends on `gpgv` (BDA:3710). `after-install.tpl:66-85` runs `systemd-sysusers`, `udevadm control --reload` and `systemctl daemon-reload`, and restarts `persi-screen-host.service` when it is enabled.
- No bundled Node ships in the app. The server runs from `app.asar` on macOS and Linux (BDA:4760-4763).

### Differential or full download

| OS | Download | Evidence |
|---|---|---|
| macOS signed (M5) | Full zip, every update (207.8 MB for 1.3.49) | `disableDifferentialDownload = platform === "darwin"` (DU:525-529), applied at DU:877, 1017, 1142, 2007. The code comment says MacUpdater's differential path keeps a second ~150 MB `update.zip`. |
| macOS unsigned | Full zip, own swap updater | MSU:362-389, 459 |
| Windows | Differential via `.exe.blockmap` | BDA:3740; blockmaps are published (`Persi-1.3.49-x64.exe.blockmap`, 186,500 bytes) |
| Linux AppImage | Differential (electron-updater default, embedded blockmap) | `latest-linux.yml` has `blockMapSize: 209006`. No CI proof. |
| Linux deb | Full file, always | electron-updater has no deb differential path |

Other updater settings:

- `autoDownload` is false. The app starts downloads itself (DU:2004).
- `autoInstallOnAppQuit` is gated (`appActivationGate.ts:194`) and forced on before staging (DU:1140).
- `forgetDownloadRecord` clears `versionInfo` so the cache is matched by sha512 (EU:139-152, 307).

### Checks after download

- **All platforms:** electron-updater checks sha512 against `latest*.yml` (EU:144-145).
- **macOS signed:** Squirrel.Mac checks that the new bundle's code signature matches (`macSwapInstall.ts:11-15`). Notarization is stapled at release time (`scripts/release/release.sh:901-914`). Nothing re-checks notarization at update time (hypothesis).
- **macOS unsigned:** sha512 (MSU:390-396), then `ditto` unpack (`macSwapInstall.ts:83-95`), then bundle ID and version checks (MSU:401-413), then a `.complete` marker (MSU:414-418).
- **Windows:** no override of `verifyUpdateCodeSignature`. Hypothesis: NsisUpdater checks the Authenticode publisher set by Azure Trusted Signing (BDA:1880, 3759-3760).
- **Linux deb:** a GPG detached signature `debSignature` is in `latest-linux.yml` (`scripts/release-windows-linux.ts:423-426`). It is saved as `<deb>.sig` (`signedDebInstall.ts:117-126`). `update-helper` then copies the deb, runs `gpgv`, and checks name, architecture and that the version is newer. Finally it runs `apt-get install`.
- **Server tarball (fleet agent only):** sha256 against `studio-update.json` and `SHA256SUMS` (UA:889-897). The helper manifest has per-file digests (UA:418-472, 899-907, 936-949). The runtime is re-hashed before apply (UA:1096-1098). No GPG check, although `SHA256SUMS.asc` is published.

### From "update downloaded" to "new version running"

The desktop path is `installDownloadedUpdate` (DU:1330-1569). The renderer adds the restart steps.

1. **Press Restart.** The renderer runs `press` and `feed-check`, which re-reads the feed, about 2 s (`apps/web/src/components/sidebar/latestAppUpdate.ts:74`).
2. **Quick look.** It asks the service what runs, with `QUICK_CALL_MS = 5000` (`apps/web/src/components/serviceUpdateCalls.ts:90, 206-251`). If work runs, a dialog asks the person.
3. **Drain.** `drainWorkForAppRestart` calls prepare with `stopWork: true, hold: true` and a 90 s budget (`serviceUpdateCalls.ts:92, 292-304`). The server stops running turns in rounds, clears leftover terminals and settles processes (`apps/server/src/serviceUpdate/ServiceUpdatePreparation.ts:870-909, 983-1035`). An idle fast path skips the stop pass (`:952-981`).
4. **Admission checks.** The desktop checks state, quitting and download (DU:1346-1385). It waits up to 90 s for a running check (DU:111).
5. **Staging (signed macOS).** If Squirrel has not staged the update, `downloadUpdate` runs again from cache, then a poll of 240 × 500 ms (DU:115-119, 1123-1150, 1425-1449). Squirrel.Mac unpacks a second full copy of the bundle into `~/Library/Caches/com.specweave.studio.ShipIt/update.*/Persi.app` (path read from `ShipItState.plist`).
6. **Before quit.** Screen-share check (DU:1461), window bounds flush (DU:1466), marker files `desktop-update-restart` and `update-install-attempt.json` (DU:1468-1470), and the idle fence `beforeQuit` (DU:1474; `app/DesktopApp.ts:967-985`).
7. **Stop processes.** Backends stop with a 5 s budget each, run in parallel, and account processes stop too (DU:1490-1503).
8. **Quit and install.** `quitAndInstall({isSilent:true, isForceRunAfter:true})` (DU:1515-1518), with a backstop (DU:1522-1528).
   - macOS: ShipIt moves the old bundle to a temp folder, moves the staged bundle in, then relaunches. A relaunch guard script also runs (EU:337-339; `macUpdateRelaunchGuard.ts:121-150`).
   - Linux deb: `pkexec /usr/lib/specwithcode/update-helper`, then `app.relaunch()` (`signedDebInstall.ts:52-58, 128-142`).
   - Windows: NSIS silent install, then `installer.nsh` repairs shortcuts (`apps/desktop/resources/windows/installer.nsh:50-55`).
9. **New process.** `desktop.startup`, then `settleInstallation` (self-install, rename, launch agent, Dock and CLI repair; `app/DesktopApp.ts:568-786`). Then bootstrap starts the backend, `waitForHttpReady` waits for it, and `createMain` and renderer ready follow. `removeInstalledAppDownload` deletes the zip just installed.
10. **After start.** `runFollowUp` reconciles `updates/run-app.json` (`runFollowUp.ts:31-36`). The readiness sweep installs missing machine tools 2 minutes after a new version first starts, once the machine is quiet (`apps/server/src/machineTools/readinessSweep.ts:1-11, 40`).

**Automatic install attempts (measured).** The desktop tries `desktop.updates.installDownloadedUpdate` about every 10 minutes: 82 attempts in the 26-hour trace window. Each one runs `RpcClient.server.prepareServiceUpdate`, and the server log shows the hold released with `reason: 'busy'` (`~/.specwithcode/userdata/logs/server-child.log`). On a busy machine the update installs only when a person presses Restart.

**Server tarball and `studio-update.json`.** These are not on the desktop path. They serve the fleet-managed background service on m4, m1 and m3 (`studioServiceUpdates.ts:33-46`).

- At release time, `make_update_plan.py` writes `studio-update.json` (`release.sh:949-966`).
- The launchd agent downloads `studio-<version>-<sha12>.tar.gz` (160 MB) into its release folder (UA:883-888).
- `update.py --stage-release` unpacks it ahead of time to `install/releases/<sha20>` (`release_stage.py:1-13`; `update.py:787-802`).
- Apply runs snapshot, then `update.py --archive --sha256`, then launchctl `bootout`/`bootstrap`/`kickstart` (UA:1125-1130; `update.py:319-363`). Old releases (~340 MB each) are pruned (`update.py:1344-1346`).
- `update.py` records laps (`verifyAndStage`, `swapPointers`, `stop`, `serviceStop`, `backupClone`, `restart`, `readiness`; `update.py:667-1198`). M5 does not run this agent, so no laps exist here.

### `install.sh` and `install.ps1`

`scripts/install.sh` covers macOS arm64 and Linux; `main` is at lines 117-274.

1. Arguments and home (122-173).
2. Platform and architecture detection, with a per-target Node sha256 (177-193). musl is refused (194-198).
3. Optional Tailscale for `--join` (210).
4. Reuse of an existing install (213-217, 544-583).
5. Version from the GitHub API `releases/latest` (432-455).
6. `SHA256SUMS`, then the matching `studio-<v>[-linux-<arch>]-<sha12>.tar.gz` (233-252). It is 160 MB per the 1.3.49 release assets; the script states no size.
7. Node 22.20.0 from nodejs.org: sha256, extract, `--version` (880-895). Skipped if a private Node exists (487-503).
8. The runtime tarball: one resume retry (341-360), sha256 (937), extract to `runtime/versions/<v>`, manifest check, `node bin.mjs --version` (917-958).
9. Launchers and `specwithcode --version` (1000-1018).
10. `specwithcode service install`: launchd, or systemd `--user` with `daemon-reload`, `enable` and `restart` (1043-1054; `apps/server/src/cloud/bootService.ts:454-511`).

It runs no `npm install` and checks no GPG signature. Nothing is downloaded twice. The slow steps by design are the 160 MB download, the Node download, two extracts and three cold `--version` process starts.

`scripts/install.ps1` installs the CLI only, with no service. It reads the GitHub release list (159), downloads `studio-<v>-win32-<arch>.zip` (112 MB x64, 102 MB arm64; 171-182), reads `SHA256SUMS-windows-linux` (211-228), then runs `Get-FileHash` (237), `Expand-Archive` (245), `--version` (252) and writes `.cmd` shims (264-285).

No timing exists for either installer, in logs or in CI.

## 2. Measured update timings on M5

### Sources

- `~/.specwithcode/userdata/logs/desktop.trace.ndjson` plus `.1` to `.10`. These are 11 files of 10 MB each and cover only December 27, 2026 16:49 to December 28, 2026 18:41 local time, about 26 hours.
  - Download events: `desktop.updates.downloadAvailableUpdate` (span duration), its `download progress` events (percent only), and `desktop.updates.handleUpdateDownloaded`.
  - Restart events: `desktop.updates.restartStep` with `restart.phase` `press`, `feed-check`, `quick-look`, `prepare` (with `restart.ms`), `app-install` and `staged`.
  - New-process events: `desktop.startup`, `shared.httpReadiness.waitForHttpReady`, `desktop.window.handleBackendReady`, `desktop.window.createMain` and `DesktopAppActivation.setRendererReady`.
- `~/Library/Caches/com.specweave.studio.ShipIt/ShipIt_stderr.log` covers November 11 to December 28, 2026. It uses the lines `Detected this as an install request`, `Beginning installation`, `Installation completed successfully` and `Successfully launched application`.
- `~/.specwithcode/userdata/update-notices.json` gives available and downloaded versions 1.3.40 to 1.3.49.
- `latest-mac.yml` of v1.3.49 gives the zip size (207,801,482 bytes).

### Download: update available to downloaded (n=5)

| Version | Started (local) | Duration (s) | Installed? |
|---|---|---|---|
| 1.3.45 | December 27, 19:10:18 | 28.0 | yes, December 28 00:23 |
| 1.3.46 | December 28, 00:58:01 | 32.5 | yes, 09:17 |
| 1.3.47 | December 28, 09:56:53 | 57.8 | no, superseded |
| 1.3.48 | December 28, 13:09:27 | 69.0 | no, superseded |
| 1.3.49 | December 28, 15:39:58 | 56.4 | yes, 16:54 |

Min 28.0 s, median 56.4 s, max 69.0 s.

**Bytes are not logged.** No event carries bytes or a version; span attributes are empty. The download was full by config (DU:525-529). Taking 207.8 MB per release (the 1.3.49 size), effective throughput was 3.0 to 7.4 MB/s; that rate is derived, not logged. Progress reaches 100 % within 0.5 s of the span end, so Squirrel's own staging after the download is short or happens outside the span.

### Restart: press to new version ready (n=3, all complete runs in the trace)

| Phase (s) | 1.3.45 (00:23) | 1.3.46 (09:17) | 1.3.49 (16:53) | Median |
|---|---|---|---|---|
| `feed-check` | 1.94 | 2.10 | 2.01 | 2.01 |
| Gap before drain (dialog, a person) | 8.8 | 4.7 | 10.4 | 8.8 |
| `prepare` drain (`restart.ms`) | 30.76 | 27.65 | 29.23 | 29.23 |
| `staged` to ShipIt `Beginning installation` (app quit) | 2.52 | 2.40 | 2.47 | 2.47 |
| ShipIt begin to relaunched | 1.52 | 1.42 | 1.47 | 1.47 |
| Relaunched to `desktop.startup` | 1.63 | 1.57 | 1.59 | 1.59 |
| `desktop.startup` to backend ready and `createMain` (`waitForHttpReady` 6.8 / 5.4 / 6.4) | 6.98 | 5.56 | 6.55 | 6.55 |
| `createMain` to renderer ready | 2.75 | 2.05 | 1.81 | 2.05 |
| **Press to renderer ready** | **56.93** | **47.43** | **55.52** | **55.52** |
| `staged` to renderer ready | 15.39 | 13.00 | 13.89 | 13.89 |

Other runs in the window:

- On December 27 at 23:53, run `e227…` reached `staged` after 559.5 s and no restart followed.
- On December 28 at 08:18, three presses stopped at the dialog, which a person cancelled.

### ShipIt swap, longer history (n=221, November 11 to December 28, 2026)

- `Beginning installation` to `Successfully launched`: min 0.71 s, median 1.24 s, max 3.88 s.
- The last 20 installs: median 1.29 s (0.83 to 2.13 s).
- In the last 20, the update sat downloaded before a person restarted for a median of 6,006 s (3 s to 29,949 s).
- The log holds 341 install requests and 221 completed installs. The 120 extra requests are downloads that were superseded or staged again before an install; the log does not say which.

Per-install rows: `~/.specwithcode/m4/scratch/2026-12-28-install-footprint-baseline/timing/shipit-installs.tsv`. Trace timeline: `desktop-update-spans.txt` in the same folder.

### Not measurable from existing logs (gaps for a later task)

- **Bytes downloaded per update and the target version.** `downloadAvailableUpdate` has no attributes, and `applyActivation` logs `targetVersion: null`.
- **Squirrel.Mac staging time** (copy and unzip into the ShipIt cache). No event marks it.
- **History.** Trace rotation keeps about 26 hours, so only 3 restarts and 5 downloads were left. No other store keeps restart steps.
- **Drain breakdown** (which runs, terminals or processes took the 28 to 31 s). The server-side drain records no laps in a log that covers these runs; `server-child.log` ends at 08:27.
- **Real Windows and Linux user updates.** No M5 data; CI is the only proxy.
- **`install.sh` and `install.ps1` duration.** No timing output.

## 3. CI timings as a proxy

Runs: "Release Windows and Linux" `52379809897` (1.3.49), `52354111054` (1.3.48), `52319510209` (1.3.47). "Release macOS" `52370312629`, `52344757335`, `52309867101`. Durations come from `gh run view --json jobs`.

### Linux update proof (deb x64 only, previous release to candidate, local feed)

The job "Linux update proof / Update <v> on clean ubuntu-22.04 | 24.04" (`.github/workflows/linux-update-proof.yml`) runs `node scripts/linux-update-proof.mjs` with phases update, retry, replaced, signed and hosting. Times come from its `[proof]` lines.

| Job | Install and start previous (s) | Feed download (s) | Downloaded to install answered (s) | Install answered to new app up (s) | **Downloaded to new app up (s)** | Whole proof (s) | Job (s) |
|---|---|---|---|---|---|---|---|
| 1.3.47 / 22.04 | 27.0 | 1.1 | 16.5 | 3.1 | **19.5** | 213.7 | 307 |
| 1.3.47 / 24.04 | 16.7 | 1.0 | 10.0 | 3.1 | **13.1** | 158.3 | 221 |
| 1.3.48 / 22.04 | 29.2 | 1.1 | 18.8 | 3.1 | **21.9** | 244.8 | 315 |
| 1.3.48 / 24.04 | 16.8 | 1.1 | 9.7 | 3.1 | **12.8** | 157.8 | 329 |
| 1.3.49 / 22.04 | 33.2 | 1.1 | 19.2 | 4.1 | **23.4** | 263.1 | 335 |
| 1.3.49 / 24.04 | 17.1 | 1.0 | 16.8 | 3.3 | **20.1** | 182.2 | 234 |

Downloaded to new app up: min 12.8 s, median 19.8 s, max 23.4 s (n=6). Ubuntu 22.04 is slower than 24.04 in every pair. The feed is local (about 1 s for 165 MB), so network download time is not represented.

No AppImage, arm64 or deb-arm64 update proof exists (`linux-update-proof.yml:3-5, 37-50`; caller at `release-windows-linux.yml:935-945`).

### Windows

The release jobs only build and verify:

- "Build installer": 340 to 615 s.
- "Smoke test the packaged main process": 12 to 17 s.
- "Verify the built app": 62 to 97 s.

No release job installs or updates the app. The PR workflow "Desktop Windows and Linux" (runs `52406999884`, `52406149857`, `52405994972`) job "Windows x64 install and launch" measures:

| Step | Times (s) |
|---|---|
| Install silently | 17, 21, 20 |
| Shortcuts point at the installed app, also after an in-place update | 25, 22, 22 |
| Launch the installed app | 11, 10, 9 |

### macOS

"Release Persi <v>" is one 3,135 to 3,189 s step (build, sign, notarize) on a self-hosted runner. It contains no install or update timing. The PR job "macOS arm64 unpack and launch" measures "Launch the unpacked app" at 14, 18 and 17 s.

### Linux install (PR workflow, same three runs)

| Step | Times (s) |
|---|---|
| Install the .deb | 10, 9, 9 |
| Launch the installed .deb app | 10, 11, 11 |
| Launch the AppImage | 11, 10, 11 |

## 4. First-install cost on a clean machine

What runs (code):

- **macOS:** a prompt to move the app into Applications runs before the backend starts (`app/DesktopApp.ts:573-597`; `install/electronSelfInstall.ts`).
- **First-run setup:** installs pinned Node 22.20.0 and gh 2.102.0, both sha256-checked, into the app home (`apps/server/src/machineTools/machineTools.ts:1-17`; `provision/manifest.ts:31, 68`). It installs SpecWeave 3.2.11 with `npm install --global --prefix …` (`specweaveTool.ts:141-150`; `manifest.ts:63`). This is the only `npm install` on the first-run path.
- **Readiness sweep:** does the same 2 minutes after the first start of each version, when the machine is quiet (`readinessSweep.ts:1-11, 40-41`).
- **Claude Code and Codex:** installed only by `specwithcode provision` (`provision/install.ts:239-253`). Provider updates use `npm i -g` (`providerMaintenance.ts:508-526`). No vskill install showed up on the startup path (hypothesis).
- **Windows WSL:** the bundled `wsl-runtime.tar.gz` is sha256-checked and unpacked on demand (`apps/desktop/src/wsl/DesktopWslEnvironment.ts:311-354, 924`).
- **Disk on M5 (measured, `du`):** `/Applications/Persi.app` is 529 MB (`app.asar` 193 MB, Frameworks 239 MB, voice 72 MB). `~/.specwithcode/runtime/node/node-v22.20.0-darwin-arm64` is 1.1 GB. `~/.specwithcode/backups/desktop-app-updates` holds two December 9 zips, 343 MB in total.

Timing evidence:

- "Machine tools live install" run `52379262691`, step "Live install into an empty home" (`vp test run src/machineTools/machineTools.test.ts -t "live pinned installs"`): macOS 14 s, Linux 12 s, Windows 86 s (n=1 each).
- No log on M5 records a first launch; the app was installed in November.

## 5. Ranked changes

Already done since December 9, 2026 (`git log origin/main --since=2026-12-09`), not repeated here:

- #2057: per-thread work only for changed threads.
- #2029: redo only what an update changed in lists.
- #2188: model list refresh after an update.
- #1775: routine writes no longer delay update verification.
- #1772 and #1796: cached and bounded release pagination.
- #1756: manual-check feedback.
- #1795 and #1504: Dock and relaunch repair.
- #1672: faster startup on large projects.

The `forgetDownloadRecord` cache fix is also in (EU:139-152).

| Rank | Change | OS | Evidence (fact) | Expected gain | Risk |
|---|---|---|---|---|---|
| 1 | Turn on differential download for the Mac zip, and keep only the last installed zip as the base (replace the "second 150 MB copy kept for good" with one bounded copy) | macOS | Full 207.8 MB per release, 28 to 69 s (n=5); DU:525-529. Blockmap overlap 1.3.48→1.3.49: only 67.5 MB (32.5 %) changed; three releases apart, 77.8 MB (37.5 %). | **Hypothesis:** about 2/3 fewer bytes and download time. Disk stays about flat if `removeInstalledAppDownload` keeps one base zip instead of zero. | MacUpdater's differential path writes `update.zip`, which needs a footprint cap. A corrupt base needs a full-download fallback (built into electron-updater). |
| 2 | Shorten the restart drain: run the idle fast path more often, stop runs in parallel, and start the drain while the dialog is open | macOS, all OSes | `prepare` drain 27.65 to 30.76 s of a 47 to 57 s restart (n=3); 90 s budget (`serviceUpdateCalls.ts:92`); stop rounds (`ServiceUpdatePreparation.ts:870-909`) | **Hypothesis:** up to about 25 s per restart on a busy machine | Cutting turns short can lose work. Runs carry the update as their cause and continue after the restart, which must stay true. |
| 3 | Do not download every superseded release in full: wait until restart is likely (idle or a press), or download only the delta from the last download | macOS (Windows and AppImage already use deltas) | 2 of 5 downloads in 26 h never installed; ShipIt shows 341 requests and 221 installs; downloads sat a median 1.7 h before a restart | **Fact:** about 415 MB downloaded for nothing per day on M5. Restart latency is unchanged if downloads stay ahead with deltas. | Downloading late adds 30 to 70 s to a press when the delta is not ready. Pair this with rank 1. |
| 4 | Open the window before the backend is ready (cached shell or connecting splash), and cut backend cold start | All | `desktop.startup` to backend ready 5.56 to 6.98 s (`waitForHttpReady` 5.4 to 6.8 s), then renderer ready 1.8 to 2.8 s (n=3); outside updates, `waitForHttpReady` took 8.3 to 13.2 s on backend restarts | **Hypothesis:** first window 5 to 6 s sooner. Time to usable depends on backend cold start. | The window must handle a not-ready backend, and a connecting splash already exists. |
| 5 | Linux: add AppImage and arm64 to the update proof; try zstd for deb compression; move the gpgv and apt work out of the pkexec critical path | Linux | Downloaded to install answered 9.7 to 19.2 s; 22.04 is slower in all 3 pairs (n=6); deb compression not set (BDA:3669-3710); no AppImage or arm64 proof | **Hypothesis:** zstd decompresses faster than xz; AppImage updates could use deltas. | zstd needs dpkg 1.21.18 or newer (Ubuntu 22.04 ok; older distros not). An untested AppImage delta path is a correctness risk. |
| 6 | Persist update timing, a small ledger per update (bytes, version, phase laps, Squirrel staging, drain laps) that outlives the 26-hour trace rotation, and send the same timing from Windows and Linux | All | Only 3 restarts and 5 downloads survive; no bytes, no version, no Squirrel staging, no Windows or Linux user data | Enables every other row to show a before and after | Low. Keep the file small and private. |
| 7 | Skip `feed-check` at press when the last check is recent (the code already has `skipped: checked recently`) | All | 1.94 to 2.10 s per press (n=3) | about 2 s | Low. It could install a version one release old. |
| 8 | Windows: measure the NSIS update in CI, then try `compression` and `oneClick` settings | Windows | Silent install 17 to 21 s (n=3, PR CI); differential already on (blockmap 33.4 % changed) | Unknown until measured | Larger installers if compression is lowered |

Facts are the measured numbers and `path:line` citations. The gain estimates are hypotheses until a change is measured against this baseline.
