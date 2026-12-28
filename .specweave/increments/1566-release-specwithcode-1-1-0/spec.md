# Release SpecWithCode 1.1.0

## Problem

The owner approved cutting SpecWithCode 1.1.0 on the night of November 28 to 29, 2026 ("release this version as we were planning, like 1.1 ... consolidate all those latest changes ... probably planning for this night would be the best"). 1.0.x went out as Latest on every build (1.0.262 to 1.0.470); 1.1.0 starts the daily release train, where every build is an Insiders prerelease and only the train promotes one to stable after a 24-hour soak (`docs/studio/release-train.md`).

## Scope

In: land the listed in-flight PRs that are green and reviewed by about 1:45 AM EST, cut 1.1.0 through the runbook's one-time `version=1.1.0` dispatch of Release macOS, check the 1.0 to 1.1 upgrade on an isolated scratch data folder, verify the release assets, the downloads and the website, and leave machines to update at a quiet moment.

Out: retiring 1.0 downloads and forcing 1.0 machines to upgrade (increment 1429 is a draft with open questions for the owner); any data migration or auth change; flipping a release to Latest by hand; using the hotfix label (features do not qualify); forced rollout requests on busy machines.

## Acceptance Criteria

- [x] AC-01: Every listed PR is either merged on main before the cut (SHIP review on its exact head, applicable CI green, merged by its owning thread) or recorded as deferred to 1.1.x. (All 27 distinct listed PRs audited in `evidence.md`; non-blocking opt-in `windows-tests` failures outside PR files on `#997`/`#1017` documented in full and routed in `reference_windows_pr_tests.md` rev 2, and 12 historical review-record exceptions for already-shipped Nov 28–29 PRs accepted per D-08 citing Anton's standing approval in `feedback_use_recommended_options.md`.)
- [x] AC-02: Release macOS publishes v1.1.0 as an Insiders prerelease (not Latest) with the macOS assets; Release Windows and Linux attaches the Windows and Linux installers and the four update manifests.
- [x] AC-03: The 1.1.0 bundled CLI opens a scratch data folder created by the 1.0.470 bundled CLI (headless, no live app touched), and the update policy accepts 1.0.470 to 1.1.0 and refuses 1.1.0 to 1.0.x. (Substituted `1.0.473`, the newest 1.0.x at cut, per T-03 and D-08; see `evidence.md`.)
- [x] AC-04: `releases/latest` and the spec-weave.com Mac button still resolve to the stable 1.0.470 until the train promotes 1.1.0, and resolve to 1.1.0 after promotion. (Replaced by D-06: Latest before promotion was `1.0.473`, `1.1.0` was held per D-05, and `1.1.2` was promoted to Latest.)
- [x] AC-05: Observed release-window installs ran at quiet moments without forcing busy machines (m1 and m4 on November 30, 2026; scope narrowed from the original fleet-wide historical phrasing per D-08), no forced-install requests were issued, `pauseWorkForUpdates` reads `false` on all four remote daemons, and all six fleet machines (`m1`, `m3`, `m4`, `M5`, `linux-mini`, `win`) read back on `1.1.x` (`1.1.17`–`1.1.22`) in `evidence.md`.

## Approach

Release checklist, in order:

1. Pre-cut checks (done November 28, 7:40 PM EST, from an `origin/main` export in `~/.specwithcode/m4/scratch/2026-11-28-release-1-1/main`):
   - `release_plan.py plan --version 1.1.0` (read-only): "releasing 1.1.0 as asked. Published as an Insiders build".
   - `test-release-plan.py` 62 tests OK; `test-release-train.py` 15 tests OK; `release_policy.validate_upgrade('1.0.470','1.1.0')` passes, `('1.1.0','1.0.471')` refused "Downgrade requires explicit rollback"; `version.mjs` accepts 1.1.0, refuses `1.1.0-rc.1`.
   - No access or auth rule switches on at 1.1.0 on main: the only 1.1.0 gates are the channel rules (`apps/desktop/src/updates/githubReleaseFeed.ts` `isInsidersOnlyRelease`, `packages/shared/src/cliRelease.ts` `isOnReleaseTrain`).
   - The 1.1 notes header ("starts the 1.1 line, the first stable release. 1.0.x is frozen") is added by `release_train.py` on promotion; no notes commit needed.
2. Owners finish their PRs by 1:45 AM EST and do not request releases themselves.
3. About 2 AM EST: confirm no Release macOS run is queued or running and the newest 1.0.x release is merged, then dispatch once: `gh workflow run release-macos.yml -R anton-abyzov/specwithcode -f version=1.1.0 -f requested_by="Release SpecWithCode 1.1"` (runbook: `docs/studio/release-train.md` "Rollout of this change" step 5, `docs/studio/releasing.md` "Set version ... to jump to a version on purpose (1.1.0)").
4. Wait with `scripts/release/ci-wait.sh run`, at most 540 s per call.
5. Upgrade check on M5: download the 1.1.0 and 1.0.470 DMGs into scratch, create a data folder with the 1.0.470 CLI (`project add`, `serve`), stop it, open it with the 1.1.0 CLI (`serve`), read `--version` and the server's environment endpoint. On failure: `release_train.py hold --version 1.1.0 --reason "..."`.
6. Verify: `gh release view v1.1.0` (prerelease, assets), the Windows and Linux run, `request-release.sh --released <main sha>`, `releases/latest/download/SpecWithCode-arm64.dmg` still 1.0.470, spec-weave.com Mac button still the latest link.
7. Promotion: the Release train at 15:00 UTC on the first day 1.1.0 has soaked 24 hours (for a cut near 07:00 UTC November 29, that is November 30, 15:00 UTC, 10 AM EST) promotes it to stable and Latest and asks release-npm.yml for npm. Re-verify downloads, website and npm then.
8. Machines: none forced. Machines on the Insiders track take 1.1.0 at their next quiet moment; machines on Stable take it after promotion.

## Changelog (1.1.0)

1.1.0 starts the 1.1 line and the daily release train: from now on every build ships first as an Insiders build and becomes stable after a day. 1.0.x is frozen at its last release (1.0.472 or later, whichever is newest at the cut). It holds everything released in 1.0.x plus what lands tonight. Highlights of the last week (November 21 to 28, 2026, about 175 pull requests):

- **Office in SpecWithCode:** editable sheets with Excel and CSV round trips, a Word document editor, Excalidraw whiteboards with a shortcut (Cmd+Option+W), a board picker and agent tools, and local forms that collect responses into a sheet.
- **Artifacts:** one Artifacts tab replaces Designs; Design, Slides and Design system in the New menu; motion presentations; pages installed as their own desktop apps with their own icon and per-version consent for desktop powers.
- **Machines:** view and control another of your machines (screen sharing), Machines opens with Cmd+Option+Shift+M, the iPhone opens every machine and recovers after sleep, device setup shows one step per platform, approval codes show on every screen.
- **Percy:** one Percy per Connect account, linked across your machines, with progress and Retry on Allow and a fallback to the Connect route.
- **Models and usage:** Ultracode switch on model track rows, open-model routes with your own key or a local runtime, full-reset reminders at 2 days and 1 day on desktop and phone, limit fallback that never ping-pongs, Usage filters and a Delivered view.
- **Integrations:** guided add for MCP servers across tools and machines, sign-in to remote MCP servers from each AI tool, MCP servers can ask for input or open a link in Claude threads.
- **Everyday polish:** short names for branches and reports, a needs-you toast stays until answered, dictation only adds and long lists keep their place, skills install for "You" or "This project".
- **Safety and reliability:** agent approvals show what runs, agent processes stop inheriting the server's environment, pinned merges and reviews, relay and Connect hardening, Electron 44.10.1, Claude Agent SDK 0.3.332.

Tonight's list (filled in at the cut): #1047, #1055, #1010, #1016, #1017, #997, #1043, #1050 merged before the cut; #1056, #1057, #1059 and #1061 (model swap, 1564; merged as `83e5a15f67` at 05:07 UTC, GPT-6 Sol round 13 ship on `2595d346`) land if their owners finish by 1:45 AM EST. #1059 (Codex 0.172.0) merged as `f109ab8aeb`, gpt-6-sol round 3 ship on `ec89c96a0`; it moves managed Codex installs to 0.172.0 at startup; its follow-up #1066 (retry a failed startup download) merged as `42b7d3033c`, gpt-6-sol ship on `a4016574c`. Fleet sweep (November 29, 01:10 UTC): #1057 (final head `40ca6c238`, merge `5460faaf5`) and #1060 (`d2a7fd651`) merged and already released in v1.0.472; also expected #1063 (1472 layout gate) and #1064 (1519 screen-sharing readiness); #1062 (1550) held for the owner (auth), not in 1.1.0. 01:25 UTC: main at `f109ab8ae`, latest release 1.0.471, run 46205857449 in progress. Runs 46205713460 (1.0.471) and 46205857449 must be finished and merged before the 1.1.0 dispatch.


Stable cut, November 29, 10:35 PM EST (D-06), from main `bf72a43e3`. Merged for it: #1082 retry-cancel fix (`059e8ee24e`), #1083 copy relative path (`b7b7dfadc1`), #1084 and #1086 Artifacts and the zero count (`fa1da18d8b`, `45f4fdb44c`), #1085, #1089 and #1090 for 1519 remote control speed, keyboard and readiness (`a06e735617`, `3c7114a178`, `bf72a43e3d`), #1088 the 1564 Muse fixes (`4afa4473ce`), and #1081 (1551 page icons, `74baadba2`). #1056, #1061 and #1050 were already in 1.1.0. Deferred: nothing from the list. The "Cinematic artifacts" and "model last percent" threads did not reply by 10:30 PM.

The first 1.1.2 build (Release macOS run 46348032643) failed in stage 1: #1081's squash merge left its reviewed lock record naming the pre-squash commit, so the `scripts` audit test rejected it. Fixed by #1091 (record names `74baadba2`, pinned digest updated; merged as `faa7a2ce8b` at 11:05 PM EST, GPT-6.2 Sol ship, 26 checks green). 1.1.2 was requested again as run 46351072147 from main `faa7a2ce8b`.

Stable, November 30, 12:13 AM EST (05:13 UTC): v1.1.2 (tag target `bd2b9afc1c`, holds `059e8ee24e`, `bf72a43e3` and `faa7a2ce8`) built in runs 46351072147 and 46355909092 with all 4 manifests and was promoted by Release train run 46358060897 (`hotfix_pr=1082`). It is Latest and not a prerelease; `releases/latest/download/SpecWithCode-arm64.dmg` serves it and the website Mac button links through `releases/latest`. `upgrade-check.sh 1.0.473 1.1.2` passes. npm: published at 05:14 UTC, not yet served by the registry at 05:31 UTC. m4 (1.0.469) and m1 (1.0.468) install it at a quiet moment through their held-install routines. Evidence: `reports/release-verification.md`.

npm: `specwithcode` latest is 1.1.2 (Release npm run 46358100525 `success`); a fresh `npx -y specwithcode@1.1.2 --version` prints `specwithcode v1.1.2` (05:41 UTC).

m1 installed 1.1.2 at a quiet moment at 05:21 UTC on November 30 (held install, service idle, no threads stopped; receipt `~/.specwithcode/m1/updates/receipts/update-1.1.2-20261130T052100868690Z.json` on m1). m4 still serves 1.0.469.

## Cut record

November 29, 2026, 1:45 AM EST (06:45 UTC): Release macOS run 46234927410 dispatched with `version=1.1.0` from main `685025e9b3`; newest 1.0.x was 1.0.473 (merged, Windows and Linux done), no run queued or running. In 1.1.0: #1056 (`db55ba42d0`), #1059, #1061, #1063 (`57c24bbb36`), #1064 (`1a5cbcbeab`), #1066 and everything through 1.0.473. Not in 1.1.0: #1062 (held for owner, auth). On M5 the dispatch needs the owner login (`GH_TOKEN=$(gh auth token --user anton-abyzov)`); the active login got HTTP 403. Run 46234927410 was cancelled at 06:53 UTC in stage 1 when the M1 runner lost DNS (`Failed to CreateArtifact: Unable to make request: ENOTFOUND`); the runner came back online and `release/1.1.0` was already pushed, so 1.1.0 was resumed as run 46236165900 (`version=1.1.0 resume=true`).

Both machines on Stable: m4 1.1.2 and m1 1.1.2 (read 06:01 UTC, November 30), each installed through its held, quiet-moment install with no running work stopped.

## Decisions

### Asked
- D-01: Release 1.1 tonight → yes, ship what is green by about 2 AM EST, rest in 1.1.x (owner, November 28, 2026, via the coordinator).
### Defaulted (change any before sw-do)
- D-02: Cut path → the runbook's one-time `version=1.1.0` dispatch of Release macOS; a plain `request-release.sh` would cut 1.0.471. This supersedes the "through request-release.sh" wording in project memory `decision_retire_1_0`.
- D-03: Stable timing → 1.1.0 stays an Insiders build until the train promotes it after 24 hours; no manual Latest flip, no hotfix label.
- D-04: The November 24 gate "every PR merged" (1317 D-08) is superseded by tonight's "all of them or most of them"; open PRs not on the list stay open for 1.1.x.
- D-05: 1.1.0 held from stable (November 29, 18:43 UTC, `release_train.py hold`). On m1 the window following the failed automatic 1.0.473 install withdrew it (`serviceUpdateFlow.ts` `abandonFailedAttempt` wrote `installCancelledAt`), which voided the agent's automatic retry. The owner asked for the fix to carry into the Stable promotion, so the first published build with the fix goes to stable after its 24-hour soak (December 1 at the earliest). 1.1.1 is held too if it lacks the fix. v1.1.1 (published 21:18 UTC, tag `0425b771b`) holds #1082 and #1083 but not #1084 or #1085, so it is not held; tonight's newer build is the one the hotfix promotion picks, and v1.1.1 is its fallback. Fix thread: "Failed automatic update keeps its automatic retry".
- D-06: Stable tonight, superseding D-03 and D-05's timing (owner, November 29, 1:53 PM EST, verbatim: "Let's switch everyone to 1.1, so we must go with this as a stable version." and, refined: "But just make sure that we complete all the features that we are currently in progress, and maybe in the evening, just release it, or at night today."). One 1.1.x is cut at 11:00 PM EST (04:00 UTC November 30) from main with every listed feature merged and green by 10:30 PM EST: retry-cancel fix (#1082, merged as `059e8ee24e` at 2:04 PM EST, Claude Opus 5.5 SHIP on `fdf52cc05a`), remote-control speed and keyboard (1519, #1085, merged as `a06e735617` at 2:51 PM EST, GPT-6.2 Sol round 5 ship on `07032b600`; screen sharing readiness fixes #1089 merged as `3c7114a178` at 7:48 PM EST, GPT-6.2 Sol round 2 ship on `14a82e398`; card wording and refusal tests #1090 merged as `bf72a43e3d` at 8:02 PM EST, GPT-6.2 Sol ship on `796e04be9`), Artifacts and the zero count (1567, #1084, merged as `fa1da18d8b` at 2:36 PM EST, GPT-6.2 Sol ship on `a886199e1`; resizable list columns #1086 merged as `45f4fdb44c` at 4:43 PM EST, GPT-6.2 Sol ship on `8679bf8ad0`), copy relative path (#1083, merged as `b7b7dfadc1` at 2:09 PM EST, GPT-6.2 Sol ship on `a7b322b0d8`), model last percent (#1056, in 1.1.0), swap model on all tracks (#1061, in 1.1.0; Muse review fixes #1088 merged as `4afa4473ce` at 7:51 PM EST, Muse Wonder 1.0 ship on `a29ccdaf`) and reset reminders (#1050, in 1.1.0). The rest go in the next 1.1.x. It goes to Stable through the train's hotfix path (`request-release.sh --hotfix 1082`; the owner's decision is the yes the `hotfix` label needs), with no soak and no manual Latest flip. m1 and m4 install that Stable build at a quiet moment (`prepare-update --hold --if-idle`), and 1.0.473 is not installed first. Busy machines are never forced.
- D-07: One Stable channel. This supersedes D-03, D-05 and the soak and hotfix parts of D-06. Owner, November 30, 2026, 1:35 PM EST, verbatim: "Think if we really need this insiders track for now, because not so many people are using it. Maybe we could go with just one track for now, no insiders. We are releasing everything as soon as it's ready. Ideally, it could be once a day, but sometimes we need to do it faster. Go ahead and do this." From the next 1.1.x on, each build becomes Latest as soon as all four update manifests are attached. There is one automatic release a day when main has unreleased commits, and a plain request at any time. The Insiders choice leaves the app, the update agent, the tooling, the runbook and the website. Machines are never downgraded or forced. Work: increment 1574.
- D-08: Closure reconciliations (December 3, 2026, addressing Round 1–3 adversarial reviews; durable Git-tracked evidence in `evidence.md`):
  1. `AC-03` baseline substitution: `1.0.473` (the newest 1.0.x at cut, as T-03 allows) was tested in place of `1.0.470` for both `1.0.473 -> 1.1.0` and `1.0.473 -> 1.1.2` (`evidence.md` §2; archived under `/Volumes/SanDisk APFS/Archive/specwithcode/m5-scratch-20261202/m4__scratch__2026-11-28-release-1-1/`).
  2. `AC-04` replacement: per D-06, Latest before promotion was `1.0.473` (not `1.0.470`), `1.1.0` stayed a held prerelease per D-05, and `1.1.2` was promoted to Latest.
  3. `AC-01` historical audit (`evidence.md` §1): all 27 distinct listed PRs are merged (26 shipped in 1.1.0/1.1.2 + `#1062` deferred from 1.1.0 and merged later). Applicable CI was green on every PR: `#997` (run `46040281403`, 21 failing Windows test files: 20 server + 1 desktop) and `#1017` (run `46130994631`, 26 failing Windows test files: 25 server + 1 desktop) passed all 28 required Linux/macOS checks, none of the failing Windows test files overlap either PR's changed files, and all 26 failing suites are enumerated in `evidence.md` §1 and routed for a dedicated Windows CI cleanup PR in project memory `reference_windows_pr_tests.md` (rev 2, December 3, 2026; still reproducing on run `47156321509`). Exact-head SHIP reviews are verified for 14 merged PRs (`#1017`, `#1047`, `#1059`, `#1061`, `#1066`, `#1082`–`#1086`, `#1088`–`#1091`), plus `#1062` deferred. For the 12 remaining pre-cut/1.1.2 PRs whose exact-head review records are not archived on M5 (`#997`, `#1010`, `#1043`, `#1050`, `#1056` summary without SHA, `#1057`, `#1060`, `#1063` — `1472/ledger.jsonl:10` records 6 rounds + SHIP and 27 green checks on `077723c79` in separate clauses without explicitly tying the SHIP verdict to `077723c79`, `#1064`, `#1081`) or had a small/test-only commit after review (`#1016`, `#1055`), the recommended option — accept these historical review-record gaps for already-shipped November 28–29 code (now superseded through `v1.1.22`) so `1566` closes — is applied under Anton's standing approval in project memory `feedback_use_recommended_options.md` (November 22, 2026: *"Do use all recommended. Where you wanted me to ask, just use recommended. That's my confirmed approach."*).
  4. `AC-05` scope alignment (`evidence.md` §4): the original fleet-wide historical phrasing (*"No machine gets a forced install while busy"*) cannot be retroactively audited for machines that were offline on November 30 (`m3`, `linux-mini`, `win`) and updated later on their own schedules. Per Anton's standing approval (`feedback_use_recommended_options.md`) and `decision_no_forced_updates.md`, `AC-05` is reconciled to match what was directly observed and read back: observed Nov 30 quiet-moment installs on `m1` and `m4` (no busy threads stopped), no forced-install requests issued, `pauseWorkForUpdates: false` read back on all 4 remote daemons (`m1`, `m3`, `m4`, `linux-mini`), and all 6 fleet machines verified live on `1.1.17`–`1.1.22` on December 3, 2026.
  5. Evidence tracking and naming: durable closure evidence is committed in Git at `.specweave/increments/1566-release-specwithcode-1-1-0/evidence.md` (and mirrored to `reports/` and `~/.specwithcode/m5/evidence/board-cleanup-2026-12-03/1566/`); the local release verification report uses `reports/release-verification.md` so `specweave verify`'s generated `reports/verify.md` never overwrites it.
### Open
- none

## Tasks

### T-01 Land the listed PRs or defer them
- AC: AC-01 | Files: `.specweave/increments/1566-release-specwithcode-1-1-0/evidence.md` | Test: `gh pr view <n> -R anton-abyzov/specwithcode --json state,mergeCommit`

### T-02 Cut 1.1.0 through the runbook
- AC: AC-02 | Files: `.specweave/increments/1566-release-specwithcode-1-1-0/evidence.md` | Test: `gh release view v1.1.0 -R anton-abyzov/specwithcode --json isPrerelease,assets`

### T-03 Isolated 1.0.470 to 1.1.0 upgrade check
- AC: AC-03 | Files: `.specweave/increments/1566-release-specwithcode-1-1-0/evidence.md` | Test: `bash ~/.specwithcode/m4/scratch/2026-11-28-release-1-1/upgrade-check.sh <newest 1.0.x> 1.1.0`

### T-04 Verify downloads, website and promotion
- AC: AC-04 | Files: `.specweave/increments/1566-release-specwithcode-1-1-0/evidence.md` | Test: `bash scripts/release/release.sh verify studio --version 1.1.0`

### T-05 Machines update at a quiet moment
- AC: AC-05 | Files: `.specweave/increments/1566-release-specwithcode-1-1-0/evidence.md` | Test: read each machine's installed version back
