# 1723 Mask company domains in subscription account emails

## Problem
A screenshot of a subscription limit banner reveals an employer through the full email domain.

## Scope
Account labels in banners, subscriptions, usage reports, notifications and mobile views. Preserve underlying account identity and sign-in data.

## Acceptance Criteria
- [ ] AC-01: Known public mailbox domains remain readable on exact, case-insensitive matches. EasyChamp and Olympus display as ea••••mp.com and ol••••us.com.
- [ ] AC-02: Short company names stay hidden, subdomains cannot reveal a team, and common compound public suffixes such as co.uk remain readable.
- [ ] AC-03: Distinct accounts with identical masked labels remain distinguishable without exposing extra email characters. The same account across machines keeps its identity.
- [ ] AC-04: Subscription account displays on desktop and mobile share the rule, including notification text. Capture the banner before and after.

## Approach
Extend the shared maskEmail formatter. Trace its direct consumers and accountIdentity consumers through each requested display, including tooltip and accessibility text. Keep grouping keyed on real identities. Exercise representative addresses and collisions with focused tests, then review and verify the visible banner.

## Decisions
Match public providers by complete host. Hide subdomains as a group. Hide one- and two-character company names entirely. Preserve recognized compound suffixes. Resolve collisions using an opaque account identifier without exposing additional address characters.

## Tasks
### T-01 Mask domains and cover edge cases
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/maskEmail.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/maskEmail.test.ts | Test: bun run test packages/shared/src/maskEmail.test.ts

### T-02 Distinguish accounts and verify display surfaces
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/accountIdentity.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/accountIdentity.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.tsx | Test: bun run test packages/shared/src/accountIdentity.test.ts
