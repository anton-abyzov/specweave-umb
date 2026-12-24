# Track-scoped quota alert banner

## Problem

The sidebar quota alert banner (`LiveQuotaAlerts` in `QuotaAlertBanner.tsx` + `quotaAlerts` in `packages/shared/src/quotaAlerts.ts`) evaluates every connected, signed-in subscription that reports usage limits and ranks alerts strictly by soonest `periodEnd`. As a result, a provider the user does not actively use on any model track (for example, Grok sitting at 85% unused) routinely triggers the sidebar banner and notifications ahead of primary subscriptions the user relies on (such as Claude Code). Subscriptions configured with a lower planned share (`subscriptionTargets`, e.g. a 30% spare) also trigger unused-quota warnings as if 100% usage were expected.

## Scope

In:
- Scope sidebar quota alerts and desktop notifications to subscriptions that serve the user's active model tracks (Daily, Complex, Review — plus `defaultModelSelection` when `threadModelMode === "model"`), resolved from connected machines' providers and primary settings.
- Rank sidebar quota alerts by track priority first (pinned model > Daily > Complex > Review, in track entry order), then soonest loss (`periodEnd` / `expectedUntil`), while keeping `earlyReset` news after imminent losses.
- Respect `subscriptionTargets` (planned utilization share, defaulting to 100%) in `quotaGoingUnused` so spare subscriptions kept below 100% target do not spam the banner.
- Filter confirmed reset announcement notifications to drivers that have an active track-serving account.
- Keep running `quotaBoosts` visible regardless of track membership or the warnings switch, and keep Usage > Limits > Subscriptions showing all subscriptions.
- Update Settings > Models description copy (`ModelLanesSettings.tsx`) and user docs (`docs/user/usage-subscriptions.md`).

Out:
- Replacing the banner with a multi-subscription sidebar stats widget (rejected: adds sidebar chrome and conflicts with calm UI; full multi-subscription breakdown stays in Usage > Limits > Subscriptions).
- Removing the quota alert banner entirely (rejected: discards useful expiring-quota / early-reset / banked-reset alerts and one-click boosts for primary subscriptions; users can already disable warnings via `quotaAlertsEnabled`).
- Changing the Usage > Limits > Subscriptions page or the `subscription-resets` visual fixture's unscoped demo rows.

## Acceptance Criteria

- [x] AC-01: `trackAccountPriorities` resolves track-serving `accountKey`s and priority ranks from connected machines' providers and settings (`modelLanes`, `adversarialReview.reviewers`, `defaultModelProviders`, `threadModelMode`, `defaultModelSelection`), excluding off-track providers (such as Grok when not on Daily, Complex, or Review).
- [x] AC-02: `quotaAlerts` accepts optional `trackPriorities` and `targets`: when `trackPriorities` is provided, only track-serving accounts raise alerts (including `window`, `renewal`, `bankedReset`, `expectedReset`, `earlyReset`), sorted by imminent loss before `earlyReset`, then lowest track rank, then soonest `periodEnd`/`expectedUntil`; when `targets` is provided, `quotaGoingUnused` compares projected used share against the account's planned share (`target - projectedUsed >= 40`).
- [x] AC-03: `LiveQuotaAlerts` in `QuotaAlertBanner.tsx` passes `trackPriorities` and `subscriptionTargets` to `quotaAlerts`, and scopes confirmed reset-announcement notifications to drivers of track-serving accounts, while keeping running `quotaBoosts` unaffected.
- [x] AC-04: Settings copy (`ModelLanesSettings.tsx`) and user documentation (`docs/user/usage-subscriptions.md`) reflect track-scoped warnings and planned-share awareness, and unit tests in `packages/shared/src/quotaAlerts.test.ts` and `apps/web/src/components/usage/alerts/QuotaAlertBanner.test.tsx` verify all new behaviors.

## Approach

1. `repositories/anton-abyzov/specwithcode/packages/shared/src/quotaAlerts.ts`:
   - Add `plannedShare` (default `100`) to `quotaGoingUnused` so `target - projectedUsed >= EXPIRING_QUOTA_MIN_LEFT_PERCENT` generalizes the existing 40% rule.
   - Add `QuotaAlertOptions` (`trackPriorities`, `targets`) as an optional 5th parameter on `quotaAlerts` (100% backwards-compatible for existing callers and fixtures).
   - Add `trackAccountPriorities` using `launchTrackLanes`, `defaultTrackSelections`, `fitSavedTrackEntry`, `followsBuiltInFamily`, `providersForModel`, and `limitAccountKey` across connected machines' provider lists.
2. `repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.tsx`:
   - Read `modelLanes`, `adversarialReview`, `defaultModelProviders`, `threadModelMode`, `defaultModelSelection`, and `subscriptionTargets` from `usePrimarySettings`.
   - Compute `trackPriorities` from connected machines' providers (`here` first, then other connected machines).
   - Pass `{ trackPriorities, targets: subscriptionTargets ?? {} }` to `quotaAlerts` and restrict announcement notification `drivers` to accounts in `trackPriorities`.
3. `repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelLanesSettings.tsx` & `repositories/anton-abyzov/specwithcode/docs/user/usage-subscriptions.md`:
   - Update copy to state that warnings only watch subscriptions on your Daily, Complex, and Review tracks (ordered by track priority) and respect each account's planned share.
4. Tests:
   - `repositories/anton-abyzov/specwithcode/packages/shared/src/quotaAlerts.test.ts`: unit tests for `trackAccountPriorities`, track filtering, track-priority sorting, and `subscriptionTargets` planned-share threshold.
   - `repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.test.tsx`: component tests verifying `LiveQuotaAlerts` hides off-track accounts (e.g. Grok), prioritizes Daily track accounts (e.g. Claude Code) ahead of lower-priority ones, and respects `subscriptionTargets`.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Redesign choice for sidebar quota alert banner → Option A: keep the banner, scope it to subscriptions serving active model tracks (Daily, Complex, Review, or pinned model), rank by track priority first, and respect `subscriptionTargets` planned share; keep full multi-subscription details in Usage > Limits > Subscriptions (selected under standing approval `feedback_use_recommended_options.md`, reversible).
### Open
- none

## Review

- reviewer: openai (gpt-6.2-sol)
- reason: Author is Google (gemini-4-neon); cross-family adversarial review pinned to OpenAI GPT-6.2 Sol per project reviewer policy (`decision_adversarial_reviewer_model.md`).

## Tasks

### T-01 Add track-priority scoping and planned-share threshold to shared quotaAlerts
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/quotaAlerts.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/quotaAlerts.test.ts | Test: vp test packages/shared/src/quotaAlerts.test.ts

### T-02 Wire track priorities and planned shares into LiveQuotaAlerts
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.test.tsx | Test: pnpm --dir apps/web exec vitest run src/components/usage/alerts/QuotaAlertBanner.test.tsx

### T-03 Update Settings copy and user documentation for track-scoped quota alerts
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelLanesSettings.tsx, repositories/anton-abyzov/specwithcode/docs/user/usage-subscriptions.md | Test: vp check && vp test packages/shared/src/quotaAlerts.test.ts

