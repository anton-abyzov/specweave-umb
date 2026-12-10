# Usage banner updates after a refresh or reset and shows one dismissible banner per subscription

## Problem

On December 9, 2026 (about 8:10 PM EST, M5) the sidebar usage banner showed one combined card with two lines and a single close button:

- "Claude Ultra · an••••ov@ol••••us.com on win: Fable weekly limit used up, back in 3 days"
- "GitHub Copilot · Enterprise · abycrash on M5 and m3: premium requests used up, back in 22 days; included models still run"

The owner had refreshed and used a banked reset on that Claude subscription, so the first line was stale. He could not dismiss the Copilot line alone: the one X hid both.

Root cause (traced in `reports/root-cause.md`):

1. Server, on win: a Fable weekly rejection that an older build recorded as an account-wide denial froze the Claude snapshot. While the denial stood, every probe, a pressed Refresh included, republished the old windows (Fable at 100%). An Ultra account could not clear it before the reset, because a complete read required a 5-hour window and the scoped-denial match compared resets to the millisecond. Commit `1ce870be1` (December 9, 2026) fixes both. It is on `main` and reaches win with the next scheduled release.
2. Web: the banner had no sense of how old a reading was. A connected machine that kept republishing an old snapshot said "used up" with no hint the reading was hours old.
3. Web: a newer reading of the same login stored under another account key (another driver, another machine) could not clear a stale "used up" line.
4. Web: one card with one X for every subscription.

## Scope

In: the banner's spent line says how old its reading is; a newer reading of the same login that shows the window with room clears a stale spent line; one card per subscription with its own dismiss; tests; a before and after screenshot.

Out: server denial-fence logic (fixed in `1ce870be1`, unchanged here: changing the fence is an auth-like decision); re-stamping `checkedAt` on sparse mid-turn events (noted as follow-up); dismissal storage schema (unchanged).

## Acceptance Criteria

- [ ] AC-01: A spent line whose reading is over an hour old ends with "(as read N h ago)".
- [ ] AC-02: A spent line is dropped when another online reading of the same login (same provider family and identity) is newer and shows that window with room.
- [ ] AC-03: The banner shows one card per subscription, each with its own dismiss button labeled with the subscription.
- [ ] AC-04: Dismissing one card hides only that subscription's lines; the others stay. A dismissed card comes back when that subscription's state changes (a new period, an early reset that moves the reset time, or a new kind of alert).
- [ ] AC-05: A before and after screenshot, rendered headless, is saved in `reports/`.

## Approach

- `packages/shared/src/quotaAlerts.ts`: `QuotaAlertAccount.checkedAt`; the spent alert carries it; `describeQuotaAlert` appends the stale-read suffix to spent lines; new `dropSupersededSpentAlerts(alerts, accounts, foldKeyOf)`; new `groupQuotaAlertsBySubscription(alerts, subscriptionOf)`.
- `apps/web/src/components/usage/alerts/QuotaAlertBanner.tsx`: compute the fold key per account key, apply `dropSupersededSpentAlerts`, render one card per subscription group with its own X (`onDismiss(groupAlerts)`), boost action inside the card it belongs to, "See subscriptions" on each card. Shows up to three subscriptions and counts the rest.
- Rejected: re-keying dismissals by identity (needs a migration of saved dismissals for little gain); adopting probed windows while a denial is kept (would show room the app still refuses).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Show up to three subscription cards, then "and N more subscriptions" (sidebar space).
- D-02: Dismissal stays keyed by alert key and period end; "state changes" means a new period, a moved reset or a new alert kind.
### Open
- none

## Tasks

### T-01 Stale spent readings: age suffix and newer-reading supersede
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/quotaAlerts.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/quotaAlerts.test.ts | Test: `pnpm --dir repositories/anton-abyzov/specwithcode/packages/shared exec vp test run src/quotaAlerts.test.ts`

### T-02 One dismissible card per subscription
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.live.test.tsx | Test: `pnpm --dir repositories/anton-abyzov/specwithcode/apps/web exec vp test run src/components/usage/alerts`

### T-03 Before and after screenshot
- AC: AC-05 | Files: .specweave/increments/1755-usage-banner-per-subscription/reports/ | Test: `ls .specweave/increments/1755-usage-banner-per-subscription/reports/*.png`
