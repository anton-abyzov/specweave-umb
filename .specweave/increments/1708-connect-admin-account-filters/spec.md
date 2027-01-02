# Advanced filtering for the Connect admin Accounts list

## Problem

The owner can only page through Connect accounts newest first or search one person by email, name or id (Settings > Connect admin > Accounts). Questions like "who has at least two machines installed" or "who was active in the last 7 days" need scrolling and counting by hand, and only over the pages already loaded. The owner asked for advanced filtering on December 8, 2026.

## Scope

In: server-side filters on the relay's account list and search (machine count, phone count, founder or not and founder number range, plan source and machine limit range, first-seen and last-seen ranges), sorting by those fields, a total count of matching accounts, and one Filters row of chips on the Accounts section whose state lives in the page URL so a view can be bookmarked. Out: new auth paths, exports, filtering by email domain or anything that would put an email in a URL, changes to the account detail or owner actions.

## Acceptance Criteria

- [x] AC-01: `GET /v1/admin/accounts` takes optional filters (`machinesMin`, `machinesMax`, `phonesMin`, `phonesMax`, `founder` yes/no, `founderMin`, `founderMax`, `plan` override/founder/free, `limitMin`, `limitMax`, `firstSeenFrom`, `firstSeenBefore`, `lastSeenFrom`, `lastSeenBefore`) and `sort` + `order`, applies them in SQL over every account (not the loaded page), and returns `total`, the number of matching accounts.
- [x] AC-02: Paging with "Load more" keeps the filters and sort; a cursor made for another sort ends the list instead of restarting it; an invalid filter value is ignored, never an error that exposes data.
- [x] AC-03: The search endpoint takes the same filters in its body, so a search is narrowed by them; emails still never travel in a URL.
- [x] AC-04: The machine limit and plan the filter uses agree with the limit each row shows (override, founder, free plus paid links; unlimited counts above any number).
- [x] AC-05: The Accounts section has one Filters row: active filters as removable chips, an "Add filter" control, a sort control and "N accounts match"; "Clear filters" resets.
- [x] AC-06: The filters and sort live in the `/settings/connect-admin` URL search (`machines=2-`, `seen=7d` style), so reopening the URL shows the same view; relative day ranges stay relative.
- [x] AC-07: The admin routes stay behind the existing `RelayAdminAuth` gate; no new route, auth path or log line carries an email.

## Approach

Contracts (`packages/contracts/src/relayAdmin.ts`): a string-valued `RelayAdminAccountsFilterParams` struct shared by the GET query and the search body, a pure `parseRelayAdminAccountsFilter` that clamps and drops bad values, `total` on the response (optional key so an older relay still decodes).

Relay (`infra/relay/src/admin/ConnectAdminQueries.ts`): one batch that builds a per-account CTE (seen times, linked machine and phone counts, founder number, plan source and machine limit mirroring `resolveAdminMachineLimit`), filters with WHERE, orders by the chosen key with `user_id` as tiebreak, keyset-pages on (key, user_id), and counts the matches. Rows are still described by the existing `describe`, so the display rule stays the single source and a test checks SQL and JS agree. Old two-element cursors read as first-seen newest first.

Web: `ConnectAdminFilters.logic.ts` (URL <-> filter, chip text, relative days to instants), `ConnectAdminFilters.tsx` (chips row with popover editor and sort select), route `validateSearch`, page wiring, new phrases in a `phrases/connectAdminFilters/` catalog for each locale.

Deploy: the relay deploys from `main` through `deploy-relay.yml` when `infra/relay/**` or `packages/**` change; the page ships with the next scheduled app release.

Rejected: client-side filtering of loaded pages (wrong counts), offset paging (skips or repeats rows when accounts change between pages).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 "Plan" filter means the machine-limit source (override, founder, free) the relay already reports; there is no separate paid plan field → default (reversible).
- D-02 Founder sort puts non-founders last in both directions; unlimited machine limits sort as the highest → default.
- D-03 Date ranges in the URL are relative (`7d`) or absolute (`2026-12-01..2026-12-08`), converted to instants in the reader's time zone at request time → default.
### Open
- none

## Tasks

### T-01 Contract: filter params, parser and total
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/relayAdmin.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/relayAdminFilters.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/relayAdminFilters.test.ts | Test: `pnpm --filter @specweave-studio/contracts exec vitest run src/relayAdminFilters.test.ts`

### T-02 Relay: SQL filters, sort, keyset paging and total
- AC: AC-01, AC-02, AC-03, AC-04, AC-07 | Files: repositories/anton-abyzov/specwithcode/infra/relay/src/admin/ConnectAdminQueries.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/admin/ConnectAdminFilters.test.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/admin/ConnectAdmin.ts | Test: `pnpm --filter studio-relay exec vitest run src/admin`

### T-03 Client runtime: pass filters and read total
- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/relay/relayAdmin.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/relay/relayAdmin.test.ts | Test: `pnpm --filter @specweave-studio/client-runtime exec vitest run src/relay/relayAdmin.test.ts`

### T-04 Web: Filters row, URL state, phrases
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ConnectAdminFilters.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ConnectAdminFilters.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ConnectAdminFilters.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ConnectAdminSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/settings.connect-admin.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/connectAdminFilters/ | Test: `pnpm --filter @specweave-studio/web exec vitest run src/components/settings/ConnectAdmin src/i18n`

### T-05 Review, merge, deploy relay, screenshot
- AC: AC-07 | Files: .specweave/increments/1708-connect-admin-account-filters/reports/ | Test: Gemini 4 Neon review verdict ship; required CI green; `deploy-relay.yml` run green; screenshot of the filtered view with sample data in reports/
