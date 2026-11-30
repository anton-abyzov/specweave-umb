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

## Approach

1. `apps/server/src/usage/claudeSessionOwners.ts` (new, pure + small IO): read the first 4 KB of each Claude session file under a source folder for the `session-owner` line; index `sessionId → accountUuid` persisted in `<stateDir>/usage-session-owners.json` keyed by file path (a file's owner never changes), so each file is read once.
2. `usageAccountSpans.ts`: an owner map `accountUuid → accountKey` with votes; `makeAccountResolver` takes an optional owner lookup checked first. Readings become spans through `recordSighting` for single-instance drivers when the report reads history.
3. `UsageMachineReport.ts`: on each sighting of a Claude instance, read its home's `.claude.json` `oauthAccount.accountUuid` and record it; build the session-owner index per Claude source; resolve Claude records by session owner first; vote from records named by `recorded` spans or `history`.
4. Web: `UsageMachines.tsx` unknown-card copy; `packages/shared/src/usageMachineShareView.ts` estimate reason for the unknown key.
5. Grid (separate PR so the attribution fix ships first): `apps/web/src/components/usage/machines/MachineAccountGrid.tsx` built from the same per-environment provider presentations the Limits view uses (`collectLimitAccounts` inputs) plus the merged machine reports for period usage.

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
- AC: AC-01, AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/usage/claudeSessionOwners.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/claudeSessionOwners.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/usageAccountSpans.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/usageAccountSpans.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/usageMachineReportCore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/usageMachineReportCore.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/UsageMachineReport.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vitest run src/usage/claudeSessionOwners.test.ts src/usage/usageAccountSpans.test.ts src/usage/usageMachineReportCore.test.ts

### T-02 Readings kept as spans
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/usage/usageAccountSpans.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/usageAccountSpans.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/UsageMachineReport.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vitest run src/usage/usageAccountSpans.test.ts

### T-03 Unknown card copy
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/UsageMachines.tsx, repositories/anton-abyzov/specwithcode/packages/shared/src/usageMachineShareView.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/usageMachineShareView.test.ts | Test: cd repositories/anton-abyzov/specwithcode/packages/shared && npx vitest run src/usageMachineShareView.test.ts

### T-04 Machine account grid
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/MachineAccountGrid.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/machineAccountGrid.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/machineAccountGrid.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/UsageMachinesSection.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vitest run src/components/usage/machines/machineAccountGrid.test.ts
