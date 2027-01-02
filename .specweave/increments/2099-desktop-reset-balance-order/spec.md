# Desktop reset reminders follow the newest balance reading

## Problem

Follow-up from the fresh independent review of 1558 (Gemini 4 Neon, December 28, 2026, at app commit `0c5a32ebd`): one medium and two low findings, each confirmed in the code. See `reports/review-evidence-status.md` in 1558.

When several machines share one Codex account, `resetExpiryAccounts` in `apps/web/src/components/usage/alerts/resetExpiry.ts` keeps the machine with the newest usage reading (`checkedAt`). The reset balance can be older than the usage reading. If another machine has a newer balance with a reset already used, the desktop app can still remind about that reset and list it on the Usage page. The existing fallback only covers a pooled balance of zero.

The phone reminder does not have this problem: PR #2182 made the server compare balances by `creditsReadAt`.

Two smaller problems are in the same reminder code:

- The desktop reminder passes no account label to `fullResetReminderText`, so its text starts with a lowercase "it expires" (`resetExpiry.ts:175`).
- With no weekly reading, the Usage banner said "Use one reset when you run low..." (`resetBanner.logic.ts:123-124` at `0c5a32ebd`). 1558 AC-02 says the hint says nothing in that case. PR #1102 added this line and a test expects it, but the PR does not explain it. Fixed by PR #2192 (merge `32524f0cb`).

The review of the first fix (PR #2196) found one more case, which existed before it: a usage hub's newer balance is used only when it is empty, because the hub does not send its list of reset expiries (`apps/server/src/usage/cliproxyApi.ts`). A used reset can still be shown. Redeeming it does not spend another reset, because the hub answers that it was already redeemed.

## Scope

In: desktop reminders and Usage page reset rows use the newest balance reading for each account, from a machine or a usage hub; the desktop reminder text starts with a capital letter; the Usage banner gives no advice when there is no weekly reading. Out: phone reminders, the relay, the reminder schedule, all other wording, and the criteria of 1558.

## Acceptance Criteria

- [ ] AC-01: With two connected machines on one account, where one has the newer usage reading with an older balance and the other has the newer balance, the desktop reminder and the Usage page rows use the newer balance, so a reset that was already used gets neither
- [ ] AC-02: Redeeming from the Usage page still names the reset it shows, and accounts on one machine behave as before
- [ ] AC-03: The desktop reminder text starts with a capital letter, and a reminder that names an account reads as it does today
- [ ] AC-04: With no weekly reading, the Usage banner shows no advice line. The reset rows, times, Use reset button and confirmation stay. With a weekly reading, the advice is unchanged
- [ ] AC-05: When a usage hub has a newer balance than the connected machines and some resets are left, the desktop reminder and the Usage page rows drop a reset that was already used

## Approach

Rank readings in `resetExpiryAccounts` by `creditsReadAt` from `packages/shared/src/usageLimits.ts`, as `apps/server/src/usage/FullResetReminders.ts` does. Write the failing two-machine test first. Risk: the weekly reading and the redeem target come from the same row today, so check that both still belong to the right machine.

## Decisions

### Asked
- D-02 With no weekly reading, the Usage banner says nothing instead of giving general advice → yes, if the 1558 criterion supports it (instruction in the closing thread, December 28, 2026). It does: 1558 Scope puts the hint "in the reminder and the Usage banner", AC-05 has the banner show "the hint", and AC-02 ends "With no weekly reading it says nothing."
### Defaulted (change any before sw-do)
- D-01 Tracked here instead of a GitHub issue, because the app repository is public → default (reversible)
### Open
- none

## Tasks

### T-01 Rank desktop balances by when they were read
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/resetExpiry.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/resetExpiry.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/components/usage/alerts/resetExpiry.test.tsx

### T-02 Start the desktop reminder text with a capital letter
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/fullResetReminders.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/fullResetReminders.test.ts | Test: cd repositories/anton-abyzov/specwithcode/packages/shared && npx vp test run src/fullResetReminders.test.ts

### T-03 No banner advice without a weekly reading
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/resetBanner.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/resetBanner.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/ResetExpiryBanner.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/ResetExpiryBanner.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/components/usage/alerts/resetBanner.logic.test.ts src/components/usage/alerts/ResetExpiryBanner.test.tsx

### T-04 Use a usage hub's newer balance
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/usage/cliproxyApi.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/cliproxyApi.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/resetExpiry.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/resetExpiry.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/components/usage/alerts/resetExpiry.test.tsx && cd ../server && npx vp test run src/usage/cliproxyApi.test.ts
