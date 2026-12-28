# Usage Accounts: every provider account across all machines in one view

## Problem

Anton runs Persi on several machines and signs each into Claude, Codex, Copilot and others. He cannot see, in one place, how many distinct accounts he has per provider, which machines share each one, and how much each has left and used.

The data is already read, but it is split over three views:

- Limits > By account and Subscriptions count a quota once, but show no use and leave out accounts without a reading.
- Limits > By machine and Machines > Accounts on each machine repeat a shared account once per machine and never count it.
- Machines > Each subscription by machine shows use, but not the sign-ins or what is left.

No view says "Claude: 3 accounts, 2 shared", and none separates an account that is not named from one that is.

## Scope

In: an Accounts tab on the Usage page (page and sheet), built from readings the app already has: provider sign-ins, limit readings and machine reports. Counts per provider, one row per account, filters, honest states for unreachable, unread and unnamed.

Out: sign-in or provider changes, new server reads or contract changes to usage data, the iOS and mobile apps, merging one person's accounts across providers, plan prices.

## Acceptance Criteria

- [x] AC-01: The Usage page has an Accounts tab, in the page and the sheet. It shows, per provider, the number of distinct accounts, the machines they are signed in on and how many accounts are shared.
- [x] AC-02: An account signed in on several machines is one row that names every machine. Its limits come once, from the freshest reading, and its use is the sum of its machines with a shared transcript folder counted once. Several accounts of one provider on one machine are separate rows, and several sign-ins to one account on one machine are one row that says so.
- [x] AC-04: A sign-in that names no account is never merged with another machine's and never added to the account count. It is counted apart as "not named". API keys, local runtimes and sign-ins that were not checked are counted apart too.
- [x] AC-05: One address holding two subscriptions (another organisation, workspace or plan) shows each one's limits apart, and says which machine each was read on.
- [x] AC-06: Unreachable machines, old readings, failed reads and missing reports are named as such. Unknown use never reads as zero, and a total that lacks a machine says it is a minimum.
- [x] AC-07: The list narrows by text, machine, shared or single-machine, and needs attention, together with the page's provider and machine filters. The page says how many of the accounts are shown and offers to clear.
- [x] AC-08: Addresses are masked everywhere on the tab, including tooltips, attributes and accessible names; lookalikes get a number.
- [x] AC-09: At 390px, 820px and 1280px, light and dark, nothing is cut off, overlaps or scrolls sideways, on invented data covering AC-02 to AC-06.

## Approach

- `accounts/accountsModel.ts` (pure): sign-ins to accounts. Identity is the email, else the login, else the credential or subscription digest, within one provider group. A weaker identity joins a stronger one only when exactly one account carries it. Without any of these the sign-in stands alone.
- Limits per account reuse `collectLimitAccounts` and `subscriptionRows` on that account's own sign-ins, split by the subscription digest the server already sends.
- Use reuses `mergeMachineShare`, which drops a folder two machines both read.
- `machines/useMachineReports.ts`: the reading half of `UsageMachinesSection`, moved so both tabs read the same way.
- `accounts/UsageAccounts.tsx` draws; `accounts/UsageAccountsSection.tsx` wires live data.
- Rejected: a fourth view inside Limits (hides the answer two levels down); a server-side fleet report (each client already reaches every machine, and it would send addresses between machines).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: a new tab named Accounts, between Limits and Machines, shortcut A; the other tabs stay (reversible).
- D-02: the headline counts accounts, not machines or sign-ins; subscriptions are named only where one address holds several (reversible).
- D-03: a reading older than one hour is marked old, the same limit quota alerts use (reversible).
- D-04: AC-03 was folded into AC-02 word for word at closure, to stay within the limit of 8 criteria. Nothing was dropped.
- D-05: AC-04 is about sign-ins that nothing ties together. Two sign-ins with the same credential digest hold the same key and so one quota; they stay one "not named" row, as the Approach says, and are still never added to the account count (reversible).
- D-06: limit readings that disagree at one address are shown apart, even when that may be one subscription after an early reset. The subscription count does not rise for it (reversible).
### Open
- none

## Tasks

### T-01 Account model over sign-ins, limits and use
- AC: AC-02, AC-04, AC-05, AC-06, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/accounts/accountsModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/accounts/accountsModel.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/usage/accounts

### T-02 Accounts tab, filters and shared machine reads
- AC: AC-01, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/accounts/UsageAccounts.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/accounts/UsageAccountsSection.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/accounts/usage-accounts.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/useMachineReports.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/UsageMachinesSection.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/UsagePage.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/usageScope.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/usageShortcuts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/usagePagePreferences.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/subscriptions/SubscriptionRow.tsx, repositories/anton-abyzov/specwithcode/packages/contracts/src/keybindings.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/keybindings.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/usage

### T-03 Headless layout check with representative machines
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/usage-accounts-layout, repositories/anton-abyzov/specwithcode/docs/operations/checks.md | Test: node apps/web/tests/usage-accounts-layout/verify.mjs
