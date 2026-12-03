# Closure Evidence — Increment 1566 (Release SpecWithCode 1.1.0)

This Git-tracked evidence file consolidates the PR audit (AC-01 / T-01), isolated upgrade checks (AC-03 / T-03), and release/fleet verification (AC-02, AC-04, AC-05 / T-02, T-04, T-05) so any fresh checkout reproduces the closure state. Identical report copies are also archived on M5 under `~/.specwithcode/m5/evidence/board-cleanup-2026-12-03/1566/`.

---

## 1. PR Audit (AC-01 / T-01)

`spec.md` names **27 distinct pull requests** in `anton-abyzov/specwithcode`:
- **17 pre-1.1.0 cut PRs** (16 merged before `v1.1.0` cut + `#1062` explicitly deferred from `1.1.0` for owner auth review and merged later at `2026-11-29T18:30:51Z`).
- **10 stable 1.1.2 cut PRs** (all 10 merged before `v1.1.2` tag `bd2b9afc1c`).
- `#1080` was the automated `release/1.1.0` PR merged at `07:47 UTC`; it is not counted among the 27 feature/fix PRs named in `spec.md`.

Verified against GitHub (`gh pr view -R anton-abyzov/specwithcode`) and local umbrella increment records on December 3, 2026.

### Applicable CI policy note (`#997` and `#1017`)
Per project memory `reference_windows_pr_tests.md`, the opt-in `windows-tests` workflow is not a required check and *"a failing Windows shard on a PR whose own files are not in the failing tests is not a merge blocker (the checks are not required), but name the failing tests and route the fix."*
- **`#997` (`5ec7639b9e`, run `46040281403`)**: All 28 required Linux/macOS CI checks passed. Opt-in `windows-tests` failed **21 test files** (1 desktop + 20 server), none of which appear in `#997`'s changed files (whiteboard/artifact UI, keybindings, and `ProjectLibrary`):
  - `apps/desktop` (1): `src/artifactApps/ArtifactAppShimRecords.test.ts` (NTFS `0o666` vs `0o600`).
  - `apps/server` (20): `src/documents/DocumentSession.test.ts`, `src/fleet/ConnectDeviceTrust.test.ts`, `src/fleet/ProjectSync.admission.test.ts`, `src/fleet/ProjectSync.guarded.test.ts`, `src/fleet/ProjectSync.results.test.ts`, `src/fleet/ProjectSync.staging.test.ts`, `src/fleet/ProjectSync.test.ts`, `src/fleet/ProjectSyncExtras.test.ts`, `src/git/worktreeRegistration.test.ts`, `src/handoff/HandoffSetMoves.test.ts`, `src/mcp/toolkits/office/handlers.test.ts`, `src/mcp/toolkits/specweave/handlers.test.ts`, `src/project/projectSkillsNativeOverlay.test.ts`, `src/projectCredentials/machine.test.ts`, `src/storageCleanup.test.ts`, `src/terminal/Manager.test.ts`, `src/terminal/elevatedRun.test.ts`, `src/terminal/openInTerminal.test.ts`, `src/worktreeCleanupSweep.safety.test.ts`, `src/worktreeCleanupSweep.test.ts`.
- **`#1017` (`36c3a12d0a`, run `46130994631`)**: All 28 required Linux/macOS CI checks passed. Opt-in `windows-tests` failed **26 test files** (1 desktop + 25 server: all 21 suites listed for `#997` above plus 5 additional pre-existing server suites — `src/access/privacyAccess.test.ts`, `src/fleet/folderTransfer/lanListener.test.ts`, `src/fleet/handoffGit.existingCopy.test.ts`, `src/projectCredentials/tool.test.ts`, `src/staleGitPacks.test.ts`). None of the 26 files appear in `#1017`'s changed files (`SkillUpdate`, `projectSkillsInventory`, `ServerEnvironment`, `SkillInstallScope*`, i18n, `settingsScopes`; `projectSkillsNativeOverlay.test.ts` was already failing on `#997` the day before `#1017` merged).
- **Disposition (routed follow-up)**: All 26 pre-existing failing Windows suites (still reproducing on `platform-tests.yml` run `47156321509` on December 3, 2026) are logged and routed for a dedicated Windows CI cleanup PR (like PR `#334`) in project memory `reference_windows_pr_tests.md` (revision 2, updated December 3, 2026).

### Historical exact-head review reconciliation (D-08)
Per Anton's standing approval recorded in project memory `feedback_use_recommended_options.md` (November 22, 2026: *"Do use all recommended. Where you wanted me to ask, just use recommended. That's my confirmed approach."*), the recommended option is applied and recorded in `spec.md` D-08: accept the historical exact-head review-record gaps for the 12 already-shipped November 28–29 PRs (`#997`, `#1010`, `#1016`, `#1043`, `#1050`, `#1055`, `#1056`, `#1057`, `#1060`, `#1063`, `#1064`, `#1081`) without re-reviewing superseded commits that shipped in `v1.0.472`/`v1.1.0`/`v1.1.2` and have since been superseded through `v1.1.22`.

### Part 1: Pre-1.1.0 Cut PRs (17 PRs)

| PR | Increment / Topic | Merged Head SHA | Merge Commit | Merged At (UTC) | CI Checks | Review Verdict & Source |
|---|---|---|---|---|---|---|
| `#997` | 1506 Whiteboard quick access | `5ec7639b9e` | `b8d2f23353` | 2026-11-28T02:24:15Z | 28/28 required Linux/macOS green; opt-in `windows-tests` failed outside PR files (`reference_windows_pr_tests.md`) | No archived SHIP file for `5ec7639b9e` on M5 (`1506` later got GPT-6.2 Sol SHIP at `9807d2a17166` Dec 1); historical exception accepted per D-08 (`feedback_use_recommended_options.md`) |
| `#1010` | 1515 Form artifact | `e704682878` | `fa6af8a0f6` | 2026-11-28T09:36:42Z | 28/28 green | Commits show review rounds 1–6 (`fb79367c8b`, `633714a962`) + follow-up `e704682878`; no standalone SHIP file archived on M5; historical exception accepted per D-08 |
| `#1016` | 1518 Dictation & list scroll | `44b116f434` | `8cdadee7d8` | 2026-11-28T10:01:53Z | 28/28 green | `1518/ledger.jsonl` records `claude-opus-5-5` SHIP at `800a71ad07`, followed by 2 small commits (`01555fc266`, `44b116f434`) with no archived re-review; historical exception accepted per D-08 |
| `#1017` | 1544 Skill install scope | `36c3a12d0a` | `497ac0a436` | 2026-11-28T10:03:39Z | 28/28 required Linux/macOS green; opt-in `windows-tests` (run `46130994631`) failed outside PR files (`reference_windows_pr_tests.md`) | `1544/ledger.jsonl` records `gpt-6.2-sol` SHIP on exact head `36c3a12d0a` |
| `#1043` | 1552 Needs-you toast | `7212a2f022` | `1bf9b11364` | 2026-11-28T20:37:51Z | 25/25 green | No standalone SHIP file archived on M5 (`1552` folder not on M5); historical exception accepted per D-08 |
| `#1047` | 1555 Motion / office polish | `63d78b91af` | `8de873d1fa` | 2026-11-28T22:09:41Z | 28/28 green | `1555/reports/reviews/review-muse-wonder-full-1.0-3.md` records `Verdict: ship` on exact `specwithcode` head `63d78b91aff6827916dfbb241c2f266b127df3f1` |
| `#1050` | 1558 Full-reset reminders | `f720f8fdc0` | `396d347d3e` | 2026-11-28T22:42:26Z | 28/28 green | No standalone SHIP file archived in `1558` on M5; historical exception accepted per D-08 |
| `#1055` | Machines hotkey (`machines.open`) | `a7a7874d48` | `c7ed3e1eb3` | 2026-11-29T00:19:47Z | 28/28 green | PR comment (`2026-11-29T00:02:56Z`) records GPT-6.2 Sol review on `816b0576` ("changes needed": 1 medium + 1 low accepted, 1 low test finding fixed in `a7a7874d48`); no re-review after test-only commit; historical exception accepted per D-08 |
| `#1056` | 1563 Muse quota refusals | `d3410e2a78` | `db55ba42d0` | 2026-11-29T00:46:17Z | 30/30 green | `1563/metadata.json` (`status: completed`) states closing Sol review shipped the Muse quota handling without recording a reviewed SHA; historical SHA-record exception accepted per D-08 |
| `#1057` | 1448 Percy seat selection | `40ca6c2384` | `5460faaf53` | 2026-11-29T01:08:29Z | 27/27 green | Already shipped in `v1.0.472` before 1.1.0 cut; no standalone SHIP file archived for `#1057` on M5; historical exception accepted per D-08 |
| `#1059` | 1565 Codex 0.172.0 | `ec89c96a06` | `f109ab8aeb` | 2026-11-29T01:19:21Z | 27/27 green | `1566/spec.md` records `gpt-6-sol` round 3 SHIP on exact head `ec89c96a0` |
| `#1060` | Reopen app clean env | `1056a5a658` | `d2a7fd6517` | 2026-11-29T01:08:32Z | 28/28 green | Already shipped in `v1.0.472` before 1.1.0 cut; no standalone SHIP file archived on M5; historical exception accepted per D-08 |
| `#1061` | 1564 Replace model everywhere | `2595d346e1` | `83e5a15f67` | 2026-11-29T05:07:10Z | 28/28 green | `1566/spec.md` records `gpt-6-sol` round 13 SHIP on exact head `2595d346` (follow-up `#1088` also shipped with Muse Wonder 1.0 SHIP) |
| `#1062` | 1550 Card answer provenance | `6aa448c289` | `139fb2d11d` | 2026-11-29T18:30:51Z | 28/28 green | **Deferred from 1.1.0** (held for owner auth decision per `spec.md`); merged later on Nov 29 after 1.1.0 cut |
| `#1063` | 1472 Integrations layout gate | `077723c79a` | `57c24bbb36` | 2026-11-29T03:07:03Z | 27/27 green | `1472-integrations-guided-mcp-add-device-setup-steps-phrases-and-release/ledger.jsonl` (`T-03`) records cross-family review by `gpt-6.2-sol` then `gpt-6-sol` on m4 (six rounds, last verdict: `ship`) and 27 green checks on `077723c79` in separate clauses without explicitly tying the SHIP verdict to `077723c79`; historical exact-head record exception accepted per D-08 |
| `#1064` | 1519 Screen-sharing readiness | `3b687d2069` | `1a5cbcbeab` | 2026-11-29T01:30:29Z | 30/30 green | No pre-merge SHIP file archived on M5; code was reviewed post-merge and fixed in `#1089` & `#1090` (both GPT-6.2 Sol SHIP on exact head) before 1.1.2 Stable promotion; historical exception accepted per D-08 |
| `#1066` | 1565 Startup download retry | `a4016574cf` | `42b7d3033c` | 2026-11-29T02:21:25Z | 27/27 green | `1566/spec.md` records `gpt-6-sol` SHIP on exact head `a4016574c` |

### Part 2: Stable 1.1.2 Cut PRs (10 PRs, D-06)

| PR | Increment / Topic | Merged Head SHA | Merge Commit | Merged At (UTC) | CI Checks | Review Verdict & Source |
|---|---|---|---|---|---|---|
| `#1081` | 1551 Page icon rendering | `6cab106896` | `74baadba2d` | 2026-11-29T20:12:31Z | 31/31 green | Follow-up to `#1041`; no standalone exact-head SHIP file archived on M5 for `6cab106896` (lock-record provenance separately fixed in `#1091` with GPT-6.2 Sol SHIP); historical exception accepted per D-08 |
| `#1082` | Retry-cancel fix (hotfix) | `fdf52cc05a` | `059e8ee24e` | 2026-11-29T19:04:57Z | 32/32 green | `1566/spec.md` D-06 records `Claude Opus 5.5` SHIP on exact head `fdf52cc05a` |
| `#1083` | Copy relative path | `a7b322b0d8` | `b7b7dfadc1` | 2026-11-29T19:09:40Z | 25/25 green | `1566/spec.md` D-06 records `GPT-6.2 Sol` SHIP on exact head `a7b322b0d8` |
| `#1084` | 1567 Artifacts & zero count | `a886199e10` | `fa1da18d8b` | 2026-11-29T19:36:32Z | 27/27 green | `1567/ledger.jsonl` & `1566/spec.md` D-06 record `GPT-6.2 Sol` SHIP on exact head `a886199e1` |
| `#1085` | 1519 Remote-control speed/kbd | `07032b6006` | `a06e735617` | 2026-11-29T19:51:21Z | 30/30 green | `1566/spec.md` D-06 records `GPT-6.2 Sol` round 5 SHIP on exact head `07032b600` |
| `#1086` | 1567 Resizable list columns | `8679bf8ad0` | `45f4fdb44c` | 2026-11-29T21:43:50Z | 27/27 green | `1567/ledger.jsonl` & `1566/spec.md` D-06 record `GPT-6.2 Sol` SHIP on exact head `8679bf8ad0` |
| `#1088` | 1564 Muse review fixes | `a29ccdaffa` | `4afa4473ce` | 2026-11-30T00:51:52Z | 28/28 green | `1564/ledger.jsonl` & `1566/spec.md` D-06 record `Muse Wonder 1.0` round 3 SHIP on exact head `a29ccdaffaa3` |
| `#1089` | 1519 Screen-sharing readiness | `14a82e398a` | `3c7114a178` | 2026-11-30T00:48:14Z | 30/30 green | `1566/spec.md` D-06 records `GPT-6.2 Sol` round 2 SHIP on exact head `14a82e398` |
| `#1090` | 1519 Card wording & tests | `796e04be90` | `bf72a43e3d` | 2026-11-30T01:02:32Z | 25/25 green | `1566/spec.md` D-06 records `GPT-6.2 Sol` SHIP on exact head `796e04be9` |
| `#1091` | 1566 Lock-record provenance | `59c1266075` | `faa7a2ce8b` | 2026-11-30T04:05:44Z | 26/26 green | `1566/ledger.jsonl` & `reports/reviews/review-gpt-6.2-sol-1.md` record `GPT-6.2 Sol` SHIP on exact head `59c1266075ed` |

---

## 2. Isolated Upgrade Check & Policy Verification (AC-03 / T-03)

AC-03 was drafted when `1.0.470` was newest; by cut time `1.0.473` was the newest 1.0.x release (as T-03 allows: `upgrade-check.sh <newest 1.0.x> 1.1.0`; reconciled in D-08).

1. **`1.0.473 -> 1.1.0` (November 29, 2026, 02:48–02:49 EST, M5)**: **PASS**
   - `old: specwithcode v1.0.473  new: specwithcode v1.1.0`
   - `codesign --verify --deep --strict`: ok; `spctl -a -t exec`: ok.
   - 77 SQLite migrations ran cleanly (`1_OrchestrationEvents`..`77_ScheduledTaskCopyDefinitions`); scratch project `{"title":"Upgrade check"}` preserved; `serverVersion` moved `1.0.473 -> 1.1.0` (`orchestrationProtocolVersion: 2`); no live app/DB touched.
   - Archive: `/Volumes/SanDisk APFS/Archive/specwithcode/m5-scratch-20261202/m4__scratch__2026-11-28-release-1-1/upgrade-1.0.473-to-1.1.0-024837/`
2. **`1.0.473 -> 1.1.2` (November 30, 2026, 00:14 EST, M5, per D-06)**: **PASS**
   - `old: specwithcode v1.0.473  new: specwithcode v1.1.2`, signature/Gatekeeper ok, project `{"title":"Upgrade check"}` preserved, `serverVersion` `1.0.473 -> 1.1.2` (`orchestrationProtocolVersion: 2`).
   - Archive: `/Volumes/SanDisk APFS/Archive/specwithcode/m5-scratch-20261202/m4__scratch__2026-11-28-release-1-1/upgrade-1.0.473-to-1.1.2-001404/` and `~/.specwithcode/m4/scratch/2026-11-30-verify-1-1-2/upgrade-check.txt`.
3. **Update policy (`release_policy.validate_upgrade`)**:
   - `('1.0.470', '1.1.0')` and `('1.0.473', '1.1.0')`: **PASS** (accepted).
   - `('1.1.0', '1.0.471')`: **REFUSED** (`Downgrade requires explicit rollback`).

---

## 3. Release Assets, Downloads, Website & npm (AC-02, AC-04 / T-02, T-04)

- **`v1.1.0` (Insiders prerelease)**: Published `2026-11-29T07:45:04Z` from tag target `51f49b0031` (Release macOS resumed run `46236165900` `success`, Release Windows and Linux run `46239605419` `success` after Windows arm64 rerun). `isPrerelease: true`, `isDraft: false`, 46 assets including all 4 update manifests (`latest-mac.yml`, `latest.yml`, `latest-linux.yml`, `latest-linux-arm64.yml`). Held from stable promotion per D-05.
- **Pre-promotion Latest check (November 29, 07:48 UTC)**: `releases/latest/download/SpecWithCode-arm64.dmg` still resolved to `v1.0.473` (newest 1.0.x at cut); `spec-weave.com` `/`, `/code/`, `/code/download/` linked through `releases/latest`.
- **`v1.1.2` (Stable promotion per D-06)**: Built in Release macOS run `46351072147` (`faa7a2ce8b`) and Windows/Linux run `46355909092` (tag `bd2b9afc1c`, 46 assets, all 4 manifests). Promoted by Release train run `46358060897` (`hotfix_pr=1082`) at `2026-11-30T05:13 UTC`: `isPrerelease: false`, Latest = `v1.1.2`, HTTP 200 on all platform installers via `releases/latest/download/*`, `spec-weave.com/code/` serving `releases/latest`, Release npm run `46358100525` published `specwithcode@1.1.2` (`npx -y specwithcode@1.1.2 --version` → `specwithcode v1.1.2`).
- **Live spot check (December 3, 2026)**: `releases/latest` resolves to `v1.1.22` (`isPrerelease: false`); `spec-weave.com/code/` links through `releases/latest/download/*`; `npm view specwithcode@1.1.2 version` returns `1.1.2`.

---

## 4. Fleet Quiet-Moment Installs & Live 6-Machine Readback (AC-05 / T-05)

### Observed November 30, 2026 quiet-moment installs
- **`m1`**: Installed `1.1.2` at a quiet moment at `2026-11-30T05:21 UTC` via its held-install routine (service idle, no running threads stopped; receipt `~/.specwithcode/m1/updates/receipts/update-1.1.2-20261130T052100868690Z.json`).
- **`m4`**: Skipped `1.1.2` at `05:40 UTC` for low disk (`7603520KiB free`), freed caches to `16.13 GiB` at `05:44 UTC`, and installed `1.1.2` at a quiet moment (read back at `06:01 UTC`, no running work stopped during the observed install).
- At `05:35 UTC` on November 30, `m3`, `linux-mini`, and `win` were unreachable over Connect and were left to their own quiet-moment update schedules without forced install requests.

### Live 6-machine readback (December 3, 2026, ~17:58 UTC)
Read directly from M5 via `GET <connectUrl>/.well-known/studio/environment`, `specwithcode fleet update <machine> --status --json`, and local `~/.specwithcode/userdata/server-runtime.json`. All 6 fleet machines are verified on the 1.1 line (`1.1.17`–`1.1.22`), with `pauseWorkForUpdates: false` observed on all 4 remote daemon status responses (`m1`, `m3`, `m4`, `linux-mini`).

| Machine | Label | Platform | Environment ID | Live `serverVersion` | Observed update status / receipt |
|---|---|---|---|---|---|
| `m4` | Anton’s MacBook M4MAX | `darwin/arm64` | `4d73e481-1b03-4ee8-b4c1-87a448431538` | `1.1.19` | `status: "waiting-for-quiet"` (`downloadedVersion: "1.1.22"`, `pauseWorkForUpdates: false`, receipt `update-1.1.19-20261202T230156942733Z.json`) |
| `M5` | Anton M5MAX PROLED (local) | `darwin/arm64` | `644195cc-3df8-418f-9708-3cd5ff059725` | `1.1.21` | local `~/.specwithcode/userdata/server-runtime.json` (`pid: 29053`, `startedAt: 2026-12-03T08:03:54.515Z`); `/Applications/SpecWithCode.app` `CFBundleShortVersionString=1.1.21` |
| `m1` | Anton’s MacBook Pro M1Max | `darwin/arm64` | `2cd57c57-eecc-4be4-8e94-b783c2ca0d5c` | `1.1.22` | `status: "up-to-date"` (`pauseWorkForUpdates: false`, receipt `update-1.1.22-20261203T162228814589Z.json`) |
| `m3` | Anton’s MacBook Pro | `darwin/arm64` | `76cb3b5d-de07-41d7-bcfc-58f13e3e2a60` | `1.1.22` | `status: "up-to-date"` (`pauseWorkForUpdates: false`, receipt `update-1.1.22-20261203T173305833885Z.json`) |
| `linux-mini` | minisforum | `linux/x64` | `dd2fc230-5af3-44e7-9599-b4b8471cf23c` | `1.1.17` | `method: "boot-service"`, `status: "idle"`, `pauseWorkForUpdates: false` |
| `win` | PRCTY-AABYZOV | `windows/x64` | `6079479c-73d2-4d22-b99f-b4767f140631` | `1.1.22` | `serverSelfUpdate: "desktop-managed"` (read via `https://prod-3043eaebbda6e168.spec-weave.com/.well-known/studio/environment`; Windows updates through its desktop app) |
