# Retire the Insiders track: one Stable channel, released as soon as ready

## Problem

Since 1.1.0 every SpecWithCode build is published as an Insiders build (a GitHub prerelease) and reaches Stable only through the daily Release train, after a 24-hour soak or by the hotfix path. Few people use Insiders, and it slows every fix down by a day. The owner decided on November 30, 2026, 1:35 PM EST (verbatim): "Think if we really need this insiders track for now, because not so many people are using it. Maybe we could go with just one track for now, no insiders. We are releasing everything as soon as it's ready. Ideally, it could be once a day, but sometimes we need to do it faster. Go ahead and do this."

## Scope

In:
- One Stable channel. A build becomes Latest as soon as it is complete, meaning all 4 update manifests are attached. There is no soak, no 20-hour limit and no hotfix bar.
- Cadence: one automatic release a day when main has unreleased commits, plus a plain request at any time.
- The Insiders choice is removed from the app's Settings. A saved `nightly` desktop channel or `preview` agent channel is read as Stable.
- Insiders is removed from the release tooling, the docs, the umbrella runbook and the website download page.
- The memory files and 1566's decision log are updated.
- Every machine moves to Stable without being downgraded or forced.

Out:
- The editor "VS Code Insiders" (Open in, editor labels, Copilot sign-ins). That is a different product.
- Suffixed `-nightly` developer builds.
- The `hold` command. It stays, and it works only before a build is promoted.

## Acceptance Criteria

- [x] AC-01: A release requested after the merge becomes GitHub Latest, not a prerelease, as soon as its Windows and Linux run has attached all 4 manifests. No soak and no manual step are needed. npm publishes it exactly once.
- [x] AC-02: A scheduled job requests a release of main once a day when main has commits not yet released. `request-release.sh` with no flags releases at any time, and `--hotfix` is gone or is a no-op alias.
- [x] AC-03: The desktop Settings have no Update track control and no Insiders phrase in any language. A saved `updateChannel: nightly` is read as Stable, and the service agent is told `stable` at startup.
- [x] AC-04: The desktop app and the update agent never offer an older build. When the installed build is newer than Latest and the channel is Stable, nothing is offered. Tests cover the app and the agent.
- [x] AC-05: The spec-weave.com download page shows no Insiders button or offer, and the deployed page is checked live.
- [x] AC-06: The runbook `.specweave/release/README.md`, `docs/studio/release-train.md` and `releasing.md` describe one channel and the cadence. The memories decision_install_path, decision_release_1_1_go and decision_retire_1_0, and 1566's decision log, record the change.
- [x] AC-07: Each reachable machine is on Stable, with versions reported. Unreachable machines are named as not read.

## Approach

- **Release flow:** keep "published as a prerelease until complete, then promoted". A Mac-only Latest would make the website's `releases/latest/download/` links for Windows and Linux return 404 for about 20 minutes.
  - `release-train.yml` is triggered at the end of Release Windows and Linux (`workflow_dispatch` from the attach job, with an hourly schedule as a fallback).
  - It promotes the newest complete, unheld build above Latest, with no soak and no daily limit.
- **App:** change `release_train.py`, `release-flags.mjs` comments, `release_plan.py`, `request-release.sh`, `release-train.yml`, `release-windows-linux.yml`, `DesktopUpdates.ts`, `platformFeed.ts`, `DesktopAppSettings.ts`, `studioServiceUpdates.ts`, `serviceUpdates.ts`, `SettingsPanels.tsx` and the 8 phrase files, `update_agent_recovery.py`, `cliRelease.ts`, `install.sh`, `install.ps1` and the docs. Stable clients keep skipping prereleases, because an unpromoted build is still incomplete.
- **Website:** specweave `docs-site/src/data/specwithcodeLiveRelease.ts`, its tests and the download page.
- **Rejected:** publishing as Latest straight from the macOS run, which would break Windows and Linux latest links during the build. Also rejected: keeping Insiders as an opt-in, which the owner declined.

## Decisions

### Asked
- D-01: One channel → yes. Stable only, released as soon as ready, daily by default and faster when needed (owner, November 30, 2026, 1:35 PM EST, via the coordinator).
- D-04: T-01's test "PR CI green with the `windows-tests` label" was not met on #1109: 7 Windows jobs failed. Owner's answer on the decision card, December 2, 2026: "Accept and close". The 187 failing tests also failed on `main` before the merge (run 46595031650, matched by file and full test name), so they are accepted as failures #1109 did not cause. They stay broken on `main`. The two npm-retry findings are not covered by this approval and stay open as follow-ups.
### Defaulted (change any before sw-do)
- D-02: "Ready" means complete, with all 4 manifests attached. Promotion runs automatically when the Windows and Linux attach finishes.
- D-03: A saved Insiders choice is read as Stable. Downgrades are refused, so a machine with a newer build stays on it until Stable catches up.
### Open
- none

## Tasks

### T-01 App: one channel in the app, the update agent and the release tooling
- AC: AC-01, AC-02, AC-03, AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/scripts/release/release_train.py, repositories/anton-abyzov/specwithcode/scripts/release/request-release.sh, repositories/anton-abyzov/specwithcode/scripts/release/release_plan.py, repositories/anton-abyzov/specwithcode/scripts/studio-projects/release-flags.mjs, repositories/anton-abyzov/specwithcode/.github/workflows/release-train.yml, repositories/anton-abyzov/specwithcode/.github/workflows/release-windows-linux.yml, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/, repositories/anton-abyzov/specwithcode/apps/desktop/src/settings/DesktopAppSettings.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SettingsPanels.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/update_agent_recovery.py, repositories/anton-abyzov/specwithcode/packages/shared/src/cliRelease.ts, repositories/anton-abyzov/specwithcode/scripts/install.sh, repositories/anton-abyzov/specwithcode/scripts/install.ps1, repositories/anton-abyzov/specwithcode/docs/studio/ | Test: PR CI green with the `windows-tests` label

### T-02 Website: no Insiders offer on the download page
- AC: AC-05 | Files: repositories/anton-abyzov/specweave/docs-site/src/data/specwithcodeLiveRelease.ts, repositories/anton-abyzov/specweave/docs-site/src/data/__tests__/specwithcodeLiveRelease.test.ts | Test: `curl -fsSL https://spec-weave.com/code/download/ | grep -ci insiders` prints 0

### T-03 Runbook, memory and decision logs
- AC: AC-06 | Files: .specweave/release/README.md, .specweave/increments/1566-release-specwithcode-1-1-0/spec.md | Test: `grep -ci insiders .specweave/release/README.md` prints 0

### T-04 Machines on Stable, and the first release after the merge
- AC: AC-01, AC-07 | Files: none | Test: `gh release view vX -R anton-abyzov/specwithcode --json isPrerelease` false for the first release after the merge, plus each machine's `serverVersion`

## Release notes

The first 1.1.x released after the one-channel change also carries #1104 (increment 1572, Usage > Machines account attribution; merged as `4298507e59`). It also carries #1105 (increment 1571, Usage provider filter names GitHub Copilot and Gemini CLI, provider logos; merged as `bcce869bff`). It also carries #1108 (increment 1575, usage ring for managed Codex from another machine's reading and a "Usage unknown" ring; merged as `13db892009`). It also carries #1110 (advisor off for review threads, read-only Claude sessions without claude.ai connectors, capped re-review rounds and subagents, coordinator restarts fresh after an hour idle; merged as `bf8bfb74b5`; it must reach M5 before the Fable reset on December 5, 8 AM). It also carries #1114 (1572: a sign-in span outranks a session's owner for resumed sessions; hourly readings kept; merged as `ca02895ebc`). It also carries #1115 (1571 follow-up: quota banner, Subscriptions, Host limits and Limits > By account name GitHub Copilot and Gemini CLI; merged as `a7c3012503`). It also carries #1119 (review round cap counts PR reviews outside increments; a Fable thread's native subagents run on Opus 5.5; merged as `4afa9e757e`, ships with #1110). It also carries #1134 (1577: fixes the cross-family review findings on #1110 and #1119: an idle coordinator restart could drop a background result, an agent's card answer counted as owner approval for review round 4, round-gate races, early subagent launches, re-review diff scope; merged as `866d638866`). It also carries #1102 (1558: full-reset banner per credit with time zone and countdown, a confirmation naming the reset spent, redeem pinned to that credit, after-reset note; merged as `94558ec1a5`). It also carries #1106 (1570: managed Codex sign-ins launch with native subagents off and recover threads stuck on the subscription-sharing error; Standard, Fast and Ultrafast speed in the composer for Codex CLI sign-ins; merged as `8ebcc6be71`). It also carries #1112 (1572: Usage > Machines opens with an "Accounts by machine" grid; merged as `fcb2e2b731`). It also carries #1120 (1572 T-05: paired machines share which Claude account each session owner id is, owner hash and account key only, so a session under an account only another machine saw signed in gets named; server only; merged as `3f15fe4f3a`). Together #1104, #1112, #1114 and #1120 complete 1572.

It also carries #1144 (1577 follow-up: a wake stopped before its run attaches no longer charges its subagent launches to the next run; merged as `dbff36208e`). It also carries #1143 (follows #1106: managed Codex sign-ins offer Fast and Ultrafast wherever the model lists them; merged as `bd9c0f43d5`).

Where they landed (checked December 2, 2026 with `request-release.sh --released` and tag contents; replaces the running log):

- v1.1.7: #1102, #1104, #1105, #1106, #1108, #1110, #1112, #1114, #1115, #1119, #1120, #1134, #1143, #1144.
- v1.1.8: #1117, #1150, #1153, #1155.
- v1.1.10: #1164. v1.1.11: #1163 and #1109 (this increment, merged as `1b238fcfc3` on December 1, 07:37 UTC). v1.1.13: #1175. v1.1.14: #1116. v1.1.15: #1187. v1.1.16: #1191.

One channel, live: the train promoted v1.1.11 to v1.1.17 to Latest, each started by `github-actions` right after the fourth manifest was attached (for v1.1.11: last manifest 09:05:38 UTC, train run 46613092754 at 09:05:44). npm has each of 1.1.9 to 1.1.17 once. v1.1.17's first Windows and Linux run failed on Windows arm64 (46829693573); the scheduled run 46834303279 finished it 52 minutes after publication and it was promoted by itself. Release daily ran at 15:08 UTC on December 1 (it requested run 46675625117, v1.1.13) and December 2 (`main` was already released as v1.1.17).

Not green at merge: 7 Windows jobs on #1109 failed (25 passed). Every failing test in them also fails in `main`'s scheduled Platform tests runs of November 30 (46370230639) or December 1 (46595031650), both made before the merge. The final review (GPT-6.2 Sol, SHIP on `984d42fd1f`) left two medium findings open in `release_train.py` (npm retries): a hung npm run keeps being retried, and refused manual npm dispatches use up a version's retry budget. Either can hold back the npm publish of a newer version until someone publishes by hand.

Machines, read December 2, 2026, 10:25 AM EST (nothing was installed or forced):

- M5: app and server 1.1.17, Stable.
- m1: app and server 1.1.16, agent channel `stable`, no saved desktop channel.
- linux-mini: server 1.1.17, desktop app 1.1.15, service launcher 1.0.349, no saved channel (read as Stable).
- Not read: m4 (grant revoked), m3 and win (this project is not set up there).

Done December 2: M5 runs 1.1.17 (with #1110, #1119, #1134, #1144) and the 1577 thread was told. The request was: when the build carrying #1110 and #1119 is installed on M5, send its installed version in one line to the 1577 token-spend-cuts thread (`thread:delegated-task:command%3Amcp%3Aae5db9d5-9157-4266-b3c6-7d55aef9cea3%3Adelegate-task%3Ad5c6829b-84db-432c-8b27-d3ce042de5dd`), which measures one advisor consult on it.
