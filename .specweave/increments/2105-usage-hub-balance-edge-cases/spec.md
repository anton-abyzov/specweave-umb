# Usage hub: two cases that still show an older reset balance

## Problem

The review of PR #2203 (2099 T-04, Gemini 4 Neon, December 28, 2026) found cases where a usage hub's newer balance is still ignored, so a reset that was already used can show. They existed before 2099. Redeeming such a reset does not spend another one.

- **Medium:** `collectLimitAccounts` in `packages/shared/src/usageLimits.ts` compares reading times with `Date.parse`. If a machine's time cannot be read, every later comparison is false, and that machine's balance stays (line 266; line 254 has the same gap between two hubs).
- **Low:** a hub reading without usage windows is skipped, and when an older-version hub was read after a newer one, only the older hub's count is kept.

## Scope

In: the cases above. Out: hub hosts on an older version that send only a count, where the machine's list stays by design (2099).

## Acceptance Criteria

- [x] AC-01: A machine reading whose time cannot be read never hides another reading of the same account whose time can be read, for the balance and for the hub used to redeem
- [x] AC-02: A hub reading with a reset balance but no usage windows still updates the balance
- [x] AC-03: With two hubs on one account, the newest reading that lists its resets is used when the newest one sends only a count above zero

## Approach

Treat a time that cannot be read as the oldest, as `readTime` in `resetExpiry.ts` does. Write a failing test for each case first. Risk: the usage board and the phone reminders read the same function.

## Decisions

### Defaulted (change any before sw-do)
- D-01 Tracked apart from 2099, because these cases predate it → default (reversible)
- D-02 How AC-01 is read for the hub used to redeem: a connected hub comes before an offline one, then a readable time before an unreadable one, then the newest balance. An offline hub loses because it is out of reach and cannot redeem, not because another hub's unreadable time hides it. The balance differs: an offline balance can still be shown, so there a readable time comes first → default (reversible)
### Open
- none

## Tasks

### T-01 Unreadable times count as oldest
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/usageLimits.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/usageLimits.test.ts | Test: cd repositories/anton-abyzov/specwithcode/packages/shared && npx vp test run src/usageLimits.test.ts

### T-02 Hub readings without windows, and hubs of two versions
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/usageLimits.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/usageLimits.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/resetExpiry.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/resetExpiry.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/components/usage/alerts/resetExpiry.test.tsx
