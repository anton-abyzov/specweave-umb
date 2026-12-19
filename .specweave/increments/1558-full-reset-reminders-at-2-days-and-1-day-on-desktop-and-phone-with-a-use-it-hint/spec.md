# Full-reset reminders at 2 days and 1 day on desktop and phone with a use-it hint

## Problem

Codex banks "Full reset" credits that expire 30 days after they are granted. On November 28, 2026 the owner held 4, the first expiring November 30 at 3:15 PM EST (read live from `codex app-server` `account/rateLimits/read`, research report `.specweave/reports/threads/2026-11-28-codex-full-reset-expiry-reminders.md`). Increment 1445 raises one desktop notification per credit inside 48 hours, only from an open app window, never on the phone, and with no advice on whether the reset is worth using now. An unused reset is paid capacity lost.

## Scope

In: a server-side reminder schedule per full-reset credit at 48 h and 24 h before it expires; a phone push for each stage through the Connect relay; a desktop notification for each stage from the app; a use-it-or-keep-it hint in the reminder and the Usage banner. Out: redeeming from any reminder (Use reset stays manual and confirmed on the Usage page); the auto-redeem opt-in `providerLimitRedeemResets` (unchanged); Claude banked resets (not read by policy); Android pushes (Android builds alerts natively from FCM thread data, so a non-thread alert needs a mobile release; named as a follow-up).

## Acceptance Criteria

- [ ] AC-01: A pure schedule names, for each available full-reset credit, the stage due now: `48h` from 48 h before expiry, `24h` from 24 h before expiry, nothing in the last hour or after expiry. A credit first seen inside 24 h gets only the `24h` stage. Redeemed, expired and non-full-reset credits never get a stage.
- [ ] AC-02: The hint reads facts only. With weekly use at or above 20% and the weekly window resetting after the credit expires, it says the credit expires before the weekly reset and that using it refills the limit now. With weekly use under 20%, or when the weekly window resets before the credit expires, it says the credit can be kept or will expire unused only if not needed. With no weekly reading it says nothing.
- [ ] AC-03: The server runs the schedule on every provider snapshot change and once a minute, with no client connected, honouring `quotaAlertsEnabled`. Each `(account, credit id, stage)` is sent at most once per machine, recorded in `<stateDir>/full-reset-reminders.json`, which survives a restart.
- [ ] AC-04: Each due stage is published to the relay as an environment-signed notice. The relay sends one APNs alert per notice id per user to the user's iOS devices that have notifications on, even when three machines on one account publish the same notice. Title and body are capped and never contain the account email. The push carries no redeem action.
- [ ] AC-05: The app shows one desktop notification per credit and stage (`48h`, `24h`) with the same wording and hint, from the machine that speaks for the account, and the Usage banner shows the hint next to the existing confirmed Use reset button. The old single `full-reset|<id>` notice no longer fires a third notification.

## Approach

1. `packages/shared/src/fullResetReminders.ts` (new): `dueFullResetReminders(credits, weekly, now)` and `fullResetReminderText(...)`, pure, shared by server and web.
2. `apps/server/src/usage/FullResetReminders.ts` (new): follows `ProviderRegistry` like `UsageResetLedger`, keeps the sent record as a JSON file in `stateDir`, reads `quotaAlertsEnabled`, and hands due notices to the relay publisher.
3. Relay notice: a new contract file `packages/contracts/src/relayNotice.ts` (relay.ts is past 1,500 lines) with the proof payload and request; a `publishNotice` endpoint on the relay's environment group; the relay verifies the proof like agent-activity publishes, dedupes with the existing delivery-attempt source-job claim keyed `notice:<userId>:<noticeId>` (no D1 migration), and sends a plain APNs alert. The relay deploys on merge (`deploy-relay.yml`); a server talking to an older relay gets a 404 and logs it once.
4. Web: `resetExpiry.ts` and `QuotaAlertBanner.tsx` use the shared schedule and text, keyed `full-reset|<id>|<stage>`.

Risks: the relay deploy must reach production before servers rely on it (it does on merge; the server treats a missing endpoint as a no-op). Desktop notifications come from the app's window process, as every desktop notification in SpecWithCode does; the phone push covers the case where no window is open.

## Decisions

### Asked
- D-01 Build reminders at 2 days and 1 day on desktop and phone with a use-it hint, Use reset manual → yes (owner via coordinator, November 28, 2026)
### Defaulted (change any before sw-do)
- D-02 Hint threshold: weekly used ≥ 20% means "use it" → default (reversible)
- D-03 Android push deferred to a follow-up because it needs a mobile release → default
- D-04 Dedupe phone pushes at the relay through the delivery-attempt claim, no new table → default
### Open
- none

## Review

Another model family; Muse Wonder Full requested by the coordinator.

## Tasks

### T-01 Shared schedule and hint
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/fullResetReminders.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/fullResetReminders.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json | Test: cd repositories/anton-abyzov/specwithcode/packages/shared && pnpm vitest run src/fullResetReminders.test.ts

### T-02 Relay notice endpoint
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/relayNotice.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/relay.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/RelayNotices.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/RelayNotices.test.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/http/Api.ts | Test: cd repositories/anton-abyzov/specwithcode/infra/relay && pnpm vitest run src/agentActivity/RelayNotices.test.ts

### T-03 Server reminder worker
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/usage/FullResetReminders.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/FullResetReminders.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/relay/RelayNoticePublisher.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && pnpm vitest run src/usage/FullResetReminders.test.ts

### T-04 Desktop notifications and banner hint
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/resetExpiry.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/resetExpiry.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && pnpm vitest run src/components/usage/alerts/resetExpiry.test.tsx
