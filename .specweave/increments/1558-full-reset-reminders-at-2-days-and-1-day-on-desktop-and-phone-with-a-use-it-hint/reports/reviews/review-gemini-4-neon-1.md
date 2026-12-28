<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=0cb820b1e740589a2201dda3a432dc74d0cc1087 head=0c5a32ebda3d04b2fcea78a1a32ba00fabc28b43 at=2026-12-28T22:06:11.841Z -->
# Review: 1558 · commit 0c5a32ebda3d04b2fcea78a1a32ba00fabc28b43 · model gemini-4-neon
Verdict: ship

Reviewed on December 28, 2026 against `/srv/specwithcode/minisforum/worktrees/specweave-umb/specweave-studio-11d440b1/repositories/anton-abyzov/specwithcode` (`HEAD` `0c5a32ebda3d04b2fcea78a1a32ba00fabc28b43`, squash merge of PR #2182) and records in `/srv/specwithcode/minisforum/worktrees/specweave-umb/specweave-studio-11d440b1/tidebreak-run/.specweave/increments/1558-full-reset-reminders-at-2-days-and-1-day-on-desktop-and-phone-with-a-use-it-hint`.

## Acceptance Criteria

| Criterion | Status | Code evidence | Test evidence |
|---|---|---|---|
| AC-01: Each available Codex full-reset credit fires at most two reminders (48h..24h and 24h..1h), latest stage only, none under 1h or expired, unused credits only | met | `packages/shared/src/fullResetReminders.ts:15-17,46-64` (`dueFullResetReminders`), `apps/server/src/provider/codexUsageLimits.ts:182-209` (`codexResetCreditsToContract`, `status === "available"`, `resetType === "codexRateLimits"`) | `packages/shared/src/fullResetReminders.test.ts:20-49`, `apps/server/src/provider/codexUsageLimits.test.ts:587-605` (both run and passed) |
| AC-02: Reminder text gives use-it hint when weekly use is >= 20% and weekly resets after expiry, keep-it wording when under 20% or weekly resets before expiry (without contradicting itself at the end), and no hint when weekly data is absent | met | `packages/shared/src/fullResetReminders.ts:103-150` (`fullResetHint`, `saysKeep`, `fullResetReminderText`, updated in `0c5a32ebda` so keep-it cases end with "You can use it on the Usage page.") | `packages/shared/src/fullResetReminders.test.ts:51-118` (run and passed) |
| AC-03: Server checks on provider changes and every 60s, honors `quotaAlertsEnabled`, refreshes readings older than 6h with no window open, and persists hashed sent keys across restarts | met | `apps/server/src/usage/FullResetReminders.ts:43,143-162,170-293` (`streamChanges` at lines 282-286, 60s `Schedule.spaced` at lines 287-290, `quotaAlertsEnabled` at lines 240-244, stale >6h refresh at lines 209-237, hashed key store in `<stateDir>/full-reset-reminders.json`), `apps/server/src/server.ts:1222` | `apps/server/src/usage/FullResetReminders.test.ts:1-101`, `apps/server/src/usage/FullResetReminders.service.test.ts:1-287` (both run and passed). Live `streamChanges` subscription and `server.ts:1222` layer wiring are proven by code reading only. |
| AC-04: Relay accepts environment-signed notice, dedupes across machines per user/device/notice, respects user and iOS device notification settings, caps title/body, avoids account email leaks, and sends no thread/deep-link/redeem payload | met | `packages/contracts/src/relayNotice.ts:13-54`, `packages/contracts/src/relay.ts:1352-1357`, `apps/server/src/relay/RelayNoticePublisher.ts:63-115`, `infra/relay/src/http/Api.ts:1307-1317,1527-1561`, `infra/relay/src/agentActivity/RelayNotices.ts:48-230`, `infra/relay/src/agentActivity/DeliveryAttempts.ts:217-326`, `infra/relay/src/persistence/schema.ts:351-372`, `apps/server/src/usage/FullResetReminders.ts:60-64,199-203,248-262` | `infra/relay/src/agentActivity/RelayNotices.test.ts:148-232` (run and passed). Ed25519 signing/verification in `RelayNoticePublisher.ts` and `http/Api.ts`, D1 unique index deduplication (`idx_relay_delivery_attempts_source_job`), and APNs delivery to a real iPhone are proven by code reading only (no real-device push was run or claimed). |
| AC-05: Desktop sends one notification per credit and stage across machines, suppresses legacy `full-reset|<id>` and aggregate `bankedReset` alerts, and Usage page shows the plan hint beside the confirmed redeem button | met | `apps/web/src/components/usage/alerts/resetExpiry.ts:46-178`, `apps/web/src/components/usage/alerts/QuotaAlertBanner.tsx:934-956,1002-1015`, `apps/web/src/components/usage/UsagePage.tsx:759-792`, `apps/web/src/components/usage/alerts/ResetExpiryBanner.tsx:28-231`, `apps/web/src/components/usage/alerts/resetBanner.logic.ts:114-214` | `apps/web/src/components/usage/alerts/resetExpiry.test.tsx:1-219`, `apps/web/src/components/usage/alerts/ResetExpiryBanner.test.tsx:1-247`, `apps/web/src/components/usage/alerts/resetBanner.logic.test.ts:1-97` (all run and passed). `QuotaAlertBanner.tsx:934-956` `speaksFor` coordination and `UsagePage.tsx:759-792` banner wiring are proven by code reading only. |

## Verification Run

Focused single-file test runs (8 test files, 107 tests passed, 0 failed):
- `packages/shared/src/fullResetReminders.test.ts`
- `apps/server/src/usage/FullResetReminders.test.ts`
- `apps/server/src/usage/FullResetReminders.service.test.ts`
- `apps/server/src/provider/codexUsageLimits.test.ts`
- `infra/relay/src/agentActivity/RelayNotices.test.ts`
- `apps/web/src/components/usage/alerts/resetExpiry.test.tsx`
- `apps/web/src/components/usage/alerts/ResetExpiryBanner.test.tsx`
- `apps/web/src/components/usage/alerts/resetBanner.logic.test.ts`

## Findings

No critical or high findings.

- [medium] `apps/web/src/components/usage/alerts/resetExpiry.ts:66,100-104` (increment 1558; originates from pre-1558 commit `2846c1dc2` and later multi-machine `resetCreditsObservedAt` work in `#1191` / `3e7d7099c`, left out of alignment when `FullResetReminders.ts:83` was updated in `0c5a32ebda`): `resetExpiryAccounts` picks the winning snapshot per account by `Date.parse(limits.checkedAt)` and only adopts `pooled.limits.resetCredits` when `availableCount === 0`. If Machine A receives a newer turn-level `checkedAt` carrying an older `resetCreditsObservedAt` with two credits (`[c1, c2]`) while Machine B ran a later credit probe seeing one credit left (`[c2]`, `availableCount: 1`), desktop keeps Machine A's stale `[c1, c2]` and fires a phantom desktop reminder and Usage-page banner row for already-redeemed `c1`. Fix: rank credit snapshots by `Date.parse(creditsReadAt(limits))` to match `FullResetReminders.ts:83` and `packages/shared/src/usageLimits.ts:266`.
- [low] `packages/shared/src/fullResetReminders.ts:142,148` and `apps/web/src/components/usage/alerts/resetExpiry.ts:175` (increment 1558; from 1558's work, commits `396d347d3` and `0c5a32ebda`): `resetExpiryNotices` calls `fullResetReminderText(reminder, account.weekly)` without `options.label`, so `where` is `""` and desktop notification bodies start with a lowercase sentence (`"it expires November 30 at 2:00 PM..."`). Fix: capitalize `"It expires..."` when `options?.label` is omitted, or pass the masked/provider label.

Nits: `packages/shared/src/fullResetReminders.ts:91-95` omits a short timezone name (`timeZoneName: "short"`) unlike `resetBanner.logic.ts:64`, so a server running in UTC sends an unqualified local clock time to a phone in another timezone.
