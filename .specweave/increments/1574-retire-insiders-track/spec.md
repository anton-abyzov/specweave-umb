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

- [ ] AC-01: A release requested after the merge becomes GitHub Latest, not a prerelease, as soon as its Windows and Linux run has attached all 4 manifests. No soak and no manual step are needed. npm publishes it exactly once.
- [ ] AC-02: A scheduled job requests a release of main once a day when main has commits not yet released. `request-release.sh` with no flags releases at any time, and `--hotfix` is gone or is a no-op alias.
- [ ] AC-03: The desktop Settings have no Update track control and no Insiders phrase in any language. A saved `updateChannel: nightly` is read as Stable, and the service agent is told `stable` at startup.
- [ ] AC-04: The desktop app and the update agent never offer an older build. When the installed build is newer than Latest and the channel is Stable, nothing is offered. Tests cover the app and the agent.
- [ ] AC-05: The spec-weave.com download page shows no Insiders button or offer, and the deployed page is checked live.
- [ ] AC-06: The runbook `.specweave/release/README.md`, `docs/studio/release-train.md` and `releasing.md` describe one channel and the cadence. The memories decision_install_path, decision_release_1_1_go and decision_retire_1_0, and 1566's decision log, record the change.
- [ ] AC-07: Each reachable machine is on Stable, with versions reported. Unreachable machines are named as not read.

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

Where they landed (November 30, about 6:45 PM EST): the first v1.1.7 run (46512292948) failed. Run 46526467433 re-planned v1.1.7 from main at `cb3b1a933f` and holds every PR above, including #1134, #1143 and #1144. #1117 (1579: on a model's own limit with no Complex fallback, a Tracks thread continues on the Daily track, shows a "Switched model" row, returns when the limit clears; merged as `8a3495f648`) merged after that plan, so it rides the next release, run 46538955797, requested by this thread. v1.1.7 published as an Insiders prerelease on December 1, 00:11 UTC. Run 46538955797 is building v1.1.8 from `ddf5e456b5`, which holds #1117 and #1150 (1583: HTML file pages in the viewer load images and video from their folder or the increment's `reports/` tree, relative links open in the viewer, http(s) links in the browser; merged as `249f71dff`). That v1.1.8 run failed at 01:15 UTC (server shard 2 timed out after 3600 s before any test file ran; cause not read, the shard log is on the release runner), so this thread requested run 46552762454, which re-plans v1.1.8 from main at `67112e983b`. It adds #1153 (1583 part 2: plain-text paths in chat open in the viewer, other-machine chips name the machine and its offline state, "Open with default app", "File not found on <machine>" with "Open from <machine>", docs page `docs/user/opening-files-and-links.md`; merged as `67112e983b`). Run 46552762454 planned v1.1.8 at `2cebaa3832` (01:22 UTC), before #1155 merged (1587: the xlsx loss check lists "Threaded comments", so a workbook with only threaded comments opens read-only until "Edit anyway"; server only; merged as `d286d06167`). #1155 rides the release after v1.1.8, run 46554475985, requested by this thread. December 1: v1.1.8 and v1.1.9 published; v1.1.9 (`290746599d`) became Latest at 06:08 UTC through another session's hotfix train run (46588167890, hotfix #1107), with #1109 still open. #1164 (1590: Claude sessions compact at the selected context window, a default Sonnet 5.5 thread before 200K, and the context popover shows that window; server only; merged as `325be7abb2` at 06:51 UTC) is in no release yet. Run 46593629497 (queued, not started) reads main when it starts and should hold it; this thread's run 46593778653 is queued behind it. Run 46593629497 is building v1.1.10 from `4c240ddd17` (planned 06:52 UTC), which holds #1164. #1163 (1589: a pull request the finish action cannot open names the refused login and repository with a Fix line; an access-refused write as a non-owner gh login retries once as the owner login; opened and merged notices are no longer orange; merged as `40dd16b72a` at 07:31 UTC) rides the next run, 46593778653. #1109 is in neither, so both builds are Insiders prereleases that reach Stable through the old 24-hour train.

After the release: when the build carrying #1110 and #1119 is installed on M5, send its installed version in one line to the 1577 token-spend-cuts thread (`thread:delegated-task:command%3Amcp%3Aae5db9d5-9157-4266-b3c6-7d55aef9cea3%3Adelegate-task%3Ad5c6829b-84db-432c-8b27-d3ce042de5dd`), which measures one advisor consult on it.
