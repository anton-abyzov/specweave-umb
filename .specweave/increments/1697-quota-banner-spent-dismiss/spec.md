# Quota banner: dismiss, spent limits, Copilot accounts and labels

## Problem

The sidebar quota banner (1340, scoped to active tracks in 1444) showed "Grok Build Grok account (one account, signed in on 2 machines): 98% of its weekly quota resets in 43 h" on M5 on December 6, 2026, while Claude Fable, GitHub Copilot and GitHub Copilot Enterprise sat at 100% with no banner. The owner asked for a reliable way to dismiss it and to see it work for Claude and the connected Copilot Enterprise account.

Readings on M5 (December 7, 2026, 02:59 UTC, `orchestrator_capabilities` and `usage-limit-history.json`):

- Claude (on the Daily track): account weekly 72% used, resets December 12; Fable weekly 100% used (model-scoped window).
- GitHub Copilot and GitHub Copilot Enterprise: premium requests 100% used, reset January 1. Both instances are pinned to the same GitHub login (`copilot-account-pins`, December 5), so they are one account.
- Grok: weekly 2% used, resets in about 43 h. The only saved dismissal is Grok's period that ended November 17, so the X did persist then and the banner came back for the next week by design.

Why nothing showed for Claude and Copilot:

1. The banner only warns about quota going unused (a weekly or monthly window in its last 48 h with at least 40% projected unused). A spent limit never raises a line, and a model-scoped window (Claude Fable) is excluded altogether.
2. Copilot accounts have no alert key. `limitAccountKey` needs an email or a credential fingerprint; Copilot instances report a GitHub login and a `subscriptionKey` only, so `quotaAlerts` and `trackAccountPriorities` skip them even when quota is about to be lost.
3. The label joins the provider name and the auth label ("Grok account"), which is not a plan, so it repeats the provider.

Dismissing: the X is a 14 px icon with only an aria-label, and it hides only the two lines shown, so with three or more alerts a click leaves the banner up with the next line.

## Scope

In: a spent-limit line, Copilot account keys for alerts, the dismiss rule and its control, the label rule, tests and headless screenshots. Out: OS notifications for spent limits, a per-account mute setting, the Percy to Persi rename (1692), server-side Copilot account selection.

## Acceptance Criteria

- [x] AC-01: An on-track account with a spent weekly or monthly window (100% used; account-wide, else a model family; reset at least an hour ahead; never Cursor's combined Overall) shows one line naming the window and when it comes back, e.g. "Claude Max: Fable weekly limit used up, back in 5 days"; Copilot's spent premium requests add "included models still run". No OS notification is sent for it.
- [x] AC-02: A GitHub Copilot account (login and `subscriptionKey`, no email) raises unused-quota and spent-limit lines and counts as on-track, keyed `<driver>:subscription:<subscriptionKey>`; `limitAccountKey` itself is unchanged.
- [x] AC-03: The X dismisses every line in the banner (shown and counted), has a visible tooltip "Hide until these reset", and each dismissal holds until that line's period ends; a new period, another window or another account shows again; a reload keeps it hidden.
- [x] AC-04: The label drops a trailing "account" or "subscription" and any plan words the provider name already holds: "Grok Build" for Grok Build with "Grok account"; "Claude Max", "Codex Pro", "GitHub Copilot Enterprise" stay as they are.
- [x] AC-05: Headless screenshots from an isolated build show the banner for Claude and for GitHub Copilot Enterprise with example accounts.

## Approach

- `packages/shared/src/quotaAlerts.ts`: new kind `spent` raised from windows at 100% used with a reset ahead (scoped windows included), one line per account (the window that comes back last speaks); sorted after unused-quota losses and before early-reset news. `quotaAlertAccountKey(driver, email, limits)` = `limitAccountKey` else `<driver>:subscription:<subscriptionKey>`; `trackAccountPriorities` records with it. `QuotaAlertWindow` gains `stillRuns` from `ordinaryUsageAllowed`.
- `apps/web/src/components/usage/subscriptions/subscriptionRows.ts`: windows pass `spent` (already) and the row passes `ordinaryUsageAllowed`; the banner maps a row with no account key to its renewal key, which has the same format.
- `QuotaAlertBanner.tsx`: `byKey`, `speaksFor`, `boostTarget` and boost fixes use the alert key; spent lines are never notified and never offer the boost; the X dismisses all alerts and carries a title; `planLabel` gains the repeat rule.
- Rejected: changing `limitAccountKey` for every caller (history, ledger, renewal days and team usage are keyed by it; a new key would orphan saved data). Rejected: a per-account mute setting (a planned share of 0 in Subscriptions already silences unused-quota lines; the owner did not ask for one).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 A spent limit gets a banner line, not an OS notification (the person cannot act on it; a notification for a month-long spent Copilot quota is noise).
- D-02 The X hides every line until each line's own reset; nothing hides a future period.
- D-03 Copilot and Copilot Enterprise reading the same login is reported, not changed: the Enterprise instance is pinned to that login, so its reading is correct for what it runs as.
- D-04 Two instances on one subscription (same login) show one line, from the online, newest reading, which also names it; the name may move between the two instance names as they refresh (review rounds 1 to 4, medium accepted).
### Open
- none

## Tasks

### T-01 Spent-limit alerts and Copilot alert keys in the shared rule
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/quotaAlerts.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/quotaAlerts.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/quotaAlerts.test.ts

### T-02 Banner: keys, spent lines, dismiss-all and label
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.live.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/subscriptions/subscriptionRows.ts | Test: cd apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/usage/alerts

### T-03 Headless screenshots for Claude and Copilot Enterprise
- AC: AC-05 | Files: .specweave/increments/1697-quota-banner-spent-dismiss/reports/ | Test: screenshots exist in reports/
