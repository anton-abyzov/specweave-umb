# Usage by machine names the Claude account of every session it can, and an account grid per machine

## Problem

On November 30, 2026 the owner saw Usage > Machines (30 days, M5) show one card "Claude · account not known" at $14,697.26: m4 $12,771.65, linux-mini $1,027.03, m1 $693.00, m3 $204.78, M5 $0.79. Its daily chart stops at November 16, and it says "The provider reports no weekly or monthly limit for this account."

Cause, found on M5's own files:

- The report names a session's account by recorded sign-in spans (written since 1357 shipped, November 20 on M5), else the nearest limit reading within 12 hours. The limit history keeps 14 days (M5's starts November 16 at 13:41). Everything older, and everything once its readings prune, has no rule and falls into "account not known". The card is the pre-November 16 remainder; later use sits in named-account cards below it, and M5's Claude transcripts begin November 16, hence $0.79.
- Attribution decays: a session named by the "history" rule today turns unknown when its readings age out of the 14-day history.
- Claude Code writes the account of every session into the transcript itself: the first line of each session file is `{"type":"session-owner","accountUuid":…,"organizationUuid":…,"sessionId":…}` (628 of 670 session files on M5; the rest are Claude Code 2.1.276 and older). The report ignores it.
- The "no weekly or monthly limit" line is wrong for the unknown bucket: it is not an account, so no limit series exists for it. The owner's Max accounts do have weekly limits.

Separately, the owner wants to see at a glance which account each of 5 or 6 machines is signed in to per provider. Usage > Limits lists accounts with their machines, account first; nothing shows machines against providers.

## Scope

In: name Claude sessions by their transcript's session owner; learn and keep the owner-to-account map; keep limit readings as spans so attribution does not decay; honest copy for the unknown card; a compact machine-by-provider account grid at the top of Usage > Machines. Out: recovering accounts for sessions whose transcript has no owner line and no reading within 12 hours (nothing on the machine names them); Codex and other providers' transcripts (no owner line); contract version bump.

## Acceptance Criteria

- [ ] AC-01: A Claude transcript record whose session has a `session-owner` line is charged to the account that owner uuid maps to, by rule `recorded`, at any age in the report range, ahead of spans and readings.
- [ ] AC-02: The owner-uuid-to-account map is learned from the signed-in account in each Claude home's `.claude.json` (`oauthAccount.accountUuid` with the instance's account key) and from sessions whose records a recorded span or reading named, majority wins; it is kept in `<stateDir>` across restarts. An owner uuid the map cannot name never borrows another account: those records use the existing rules.
- [ ] AC-03: Limit readings of a driver with one instance on the machine are folded into that instance's spans, so a session named by the history rule keeps its account after the 14-day history prunes.
- [ ] AC-04: The unknown card no longer says the provider reports no limit; it says these sessions have no account, so no limit or estimate applies.
- [ ] AC-05: Usage > Machines opens with a grid, one row per machine and one column per provider (one column when the provider filter is set): each cell shows the signed-in account email and plan, signed in or signed out, and the period's usage on that machine. Six machines fit on one screen without scrolling. An offline machine shows its last known account and when it was read.
- [ ] AC-06: Reports from older machines and clients still decode both ways: new fields are optional and no rule literal is added.
- [ ] AC-07: An owner id one machine saw signed in names that owner's sessions on every paired machine: paired servers swap owner hash and Claude account key (no token, no raw account id, no vote) over the existing fleet exchange (management token, settings-write scope), relay what they received, and a machine's own sign-in still outranks a shared one, which outranks its own session votes.

## Approach

1. `apps/server/src/usage/claudeSessionOwners.ts` (new, pure + small IO): read the first 4 KB of each Claude session file under a source folder for the `session-owner` line; index `sessionId → accountUuid` persisted in `<stateDir>/usage-session-owners.json` keyed by file path (a file's owner never changes), so each file is read once.
2. `usageAccountSpans.ts`: an owner map `accountUuid → accountKey` with votes; `makeAccountResolver` takes an optional owner lookup checked first. Readings become spans through `recordSighting` for single-instance drivers when the report reads history.
3. `UsageMachineReport.ts`: on each sighting of a Claude instance, read its home's `.claude.json` `oauthAccount.accountUuid` and record it; build the session-owner index per Claude source; resolve Claude records by session owner first; vote from records named by `recorded` spans or `history`.
4. Web: `UsageMachines.tsx` unknown-card copy; `packages/shared/src/usageMachineShareView.ts` estimate reason for the unknown key.
5. Grid (separate PR so the attribution fix ships first): `MachineAccountGrid.tsx` and the pure `machineAccountGridModel.ts`, built from each environment's provider snapshots (last known when offline) and the machine reports for period use.

Rejected: bumping the scan cache to carry the owner per record (a full transcript re-read on every machine); a new identity rule literal (older clients would fail to decode the report).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: An owner uuid with no learned account stays on the existing rules, never a uuid-named card → reversible.
- D-02: Owner beats spans when both name a session: it is Claude's own record of who ran it → reversible.
### Open
- none

## Tasks

### T-01 Session owner index and owner-first resolution
- AC: AC-01, AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/usage/claudeSessionOwners.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/claudeSessionOwners.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/usageAccountSpans.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/usageAccountSpans.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/usageMachineReportCore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/usageMachineReportCore.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/UsageMachineReport.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/usage/claudeSessionOwners.test.ts apps/server/src/usage/usageAccountSpans.test.ts apps/server/src/usage/usageMachineReportCore.test.ts

### T-02 Readings kept as spans
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/usage/usageAccountSpans.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/usageAccountSpans.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/UsageMachineReport.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/usage/usageAccountSpans.test.ts

### T-03 Unknown card copy
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/UsageMachines.tsx, repositories/anton-abyzov/specwithcode/packages/shared/src/usageMachineShareView.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/usageMachineShareView.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/shared/src/usageMachineShareView.test.ts

### T-04 Machine account grid
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/MachineAccountGrid.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/machineAccountGridModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/machineAccountGridModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/machine-account-grid/verify.mjs, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/UsageMachinesSection.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/usage/machines/machineAccountGridModel.test.ts

### T-05 Share learned owners across the owner's machines
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/usage/claudeSharedOwners.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/claudeSharedOwners.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ClaudeOwnerSync.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ClaudeOwnerSync.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/UsageMachineReport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/usage/claudeSharedOwners.test.ts apps/server/src/fleet/ClaudeOwnerSync.test.ts

### T-06 Learn signed-in owners on registry changes and measure the displayed period
- AC: AC-02, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/usage/UsageMachineReport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/claudeSessionOwners.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/claudeSessionOwners.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/UsageMachinesSection.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/machineAccountGridModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/machineAccountGridModel.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/usageMachineShareView.ts | Test: Focused provider and usage tests, web and server builds

### T-07 Follow the native Claude config path and retry pending owner saves
- AC: AC-02, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/usage/UsageMachineReport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/claudeSessionOwners.test.ts | Test: Owner and fleet sync tests plus server build

## Progress (November 30, 2026)

- PR 1 (T-01 to T-03): https://github.com/anton-abyzov/specwithcode/pull/1104, merged as `4298507e59840af82c58c4b6e69d68aef979f1aa`, sent to the 1.1 release thread.
- Follow-up to PR 1: https://github.com/anton-abyzov/specwithcode/pull/1114, merged as `ca02895ebcb07e9368cd7e5b99e5f1307f404106`. A sign-in span holding at the time outranks the session owner (a session resumed after an account switch runs on the new account); readings are kept hourly so history attribution does not decay.
- PR 2 (T-04): https://github.com/anton-abyzov/specwithcode/pull/1112, merged as `fcb2e2b7314a412f1f720636384365e0b09aa914`. Grid columns are the Providers filter keys from 1571 (one column per registry agent).
- T-05: https://github.com/anton-abyzov/specwithcode/pull/1120, merged as `3f15fe4f3a43d577f737d6a18aee6f944ed1b19d`; fixtures now use example accounts and machine names. Unmeasured on fleet data until both machines run it.
- All four merge commits sent to the 1.1 release thread. Not closed: closing runs on m4 (verify does not complete on M5).
- Evidence in `reports/` (gitignored, local): `before-m5-unknown-card.png` (released 1.1.4 on a scratch copy of M5's data), `after-m5-named-card.png` and `grid-m5-live-data.png` (branch build, same data), `grid-six-machines-fixture.png`, `grid-claude-filter-fixture.png`.
- m4 transcripts: owner lines from November 10 (Claude Code 2.1.322+); November 1 to 9 have none (143,062 requests; m4 check thread, November 30), so that use stays "account not known" unless a span or reading names it. Owner ids are learned per machine; an id used on m4 that only M5 has seen signed in stays unnamed on m4: olympus (`0d759728`) owns 44,420 requests there (follow-up: share learned owners across machines).
