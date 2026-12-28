# Desktop reset reminders follow the newest balance reading

## Problem

Follow-up from the closing review of 1558 (Gemini 4 Neon, medium finding, December 28, 2026, at app commit `0c5a32ebd`).

When several machines share one Codex account, `resetExpiryAccounts` in `apps/web/src/components/usage/alerts/resetExpiry.ts` keeps the machine with the newest usage reading (`checkedAt`). The reset balance can be older than the usage reading. If another machine has a newer balance with a reset already used, the desktop app can still remind about that reset and list it on the Usage page. The existing fallback only covers a pooled balance of zero.

The phone reminder does not have this problem: PR #2182 made the server compare balances by `creditsReadAt`.

## Scope

In: desktop reminders and Usage page reset rows use the newest balance reading for each account. Out: phone reminders, the relay, the reminder schedule and wording, and the criteria of 1558, which stays closed.

## Acceptance Criteria

- [ ] AC-01: With two connected machines on one account, where one has the newer usage reading with an older balance and the other has the newer balance, the desktop reminder and the Usage page rows use the newer balance, so a reset that was already used gets neither
- [ ] AC-02: Redeeming from the Usage page still names the reset it shows, and accounts on one machine behave as before

## Approach

Rank readings in `resetExpiryAccounts` by `creditsReadAt` from `packages/shared/src/usageLimits.ts`, as `apps/server/src/usage/FullResetReminders.ts` does. Write the failing two-machine test first. Risk: the weekly reading and the redeem target come from the same row today, so check that both still belong to the right machine.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Tracked here instead of a GitHub issue, because the app repository is public → default (reversible)
### Open
- none

## Tasks

### T-01 Rank desktop balances by when they were read
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/resetExpiry.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/resetExpiry.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/components/usage/alerts/resetExpiry.test.tsx
