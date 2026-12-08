# Usage alerts name the account with a masked identity

## Problem

The sidebar's usage banner names a subscription only by provider and plan. On December 8, 2026 the owner saw "Claude Ultra (one account, signed in on 3 machines): Fable weekly limit used up, back in 9 h" above "Claude Ultra on win: Fable weekly limit used up, back in 4 days" and could not tell which account either line meant, or whether they were the same account. His words: "What kind of account are we talking about? You should show a mask of this account."

Evidence in the code (`apps/web/src/components/usage/alerts/QuotaAlertBanner.tsx`, `packages/shared/src/quotaAlerts.ts`): `alertLabel` builds "Claude Ultra" from the driver and plan only; `describeQuotaAlert` adds "(one account, signed in on N machines)" without naming the account or the machines. The OS notification and the boost label reuse that text. Alerts are keyed by `driver:email`, so two lines are two keys: two emails, or one account seen through two drivers (the same Claude login under the Claude driver and an ACP registry agent), or one reading with no email (a credential fingerprint key). Masking is done ad hoc in eleven places with `maskEmail(x) ?? x`, which prints a non-email value unmasked, and `AccountHeader` shows the full email in a tooltip on every client, including the hosted app on a paired phone or a screen share.

## Scope

In: one shared identity helper (`packages/shared/src/accountIdentity.ts`) that every usage surface uses to name an account; the banner, its OS notifications and the boost label name the account and list its machines; two alert lines for one account (same email, same window) merge; the full address shows in a tooltip only in the desktop app; Subscriptions rows, Usage > Machines, the model picker's provider header and the server's Claude limit refusal (the text a thread, Persi and voice read) use the helper.

Out: the mobile app's own usage screens (they already mask with `maskEmail`; they move to the helper in a follow-up); sending any part of a raw API key from the server; renaming accounts (the name shown is the instance name the user already set in Settings > Providers).

## Acceptance Criteria

- [x] AC-01: `accountIdentity` returns, in this order of preference: the user's own name for the account (the instance name less the provider's name, "Work" from "Claude Work") joined with " · " to the masked email ("Work · an••••ov@gmail.com"); else the masked email; else the sign-in login; else "key #" and the last 4 characters of the credential fingerprint; else "account on <machine>". It never returns an unmasked email, and a value that is not an email is never printed as one. Unit tests cover every branch.
- [x] AC-02: A banner line reads "<plan> · <identity> on <machines>: <what>", for example "Claude Ultra · an••••ov@gmail.com on m4, m5 and mini: Fable weekly limit used up, back in 9 h". Up to three machines are listed; more read "m4, m5 and 2 more". The OS notification and the boost's "New worker threads use ..." label use the same text.
- [x] AC-03: Two alerts of the same kind and window for the same email (any driver of the same provider) show as one line with the machines of both and the later reset; dismissing that line dismisses both. Alerts with different identities stay separate lines, each with its own identity, so two "Claude Ultra" lines always differ in what they name.
- [x] AC-04: The banner fits a 240 px sidebar: the line wraps, the identity never overflows. Hovering the identity shows the full email only in the desktop app (`isElectron`); in the hosted or browser app the tooltip shows the masked identity and the full machine list. No console, log or notification text carries the full email.
- [x] AC-05: Subscriptions rows and every `AccountHeader` show the full email in the tooltip only in the desktop app; Usage > Machines and the model picker's provider header name accounts through the helper (no `maskEmail(x) ?? x` left in `apps/web/src`).
- [x] AC-06: The server's Claude limit refusal names the account masked ("Claude's weekly limit for an••••ov@gmail.com is used up; ..."), so a thread notice, Persi and voice say which account it is without the full address.
- [x] AC-07: Web and shared typecheck and the touched unit tests pass; the pull request's required checks are green after a Gemini 4 Neon review; before and after screenshots are in `reports/`.

## Approach

All code is in `repositories/anton-abyzov/specwithcode`.

1. `packages/shared/src/accountIdentity.ts`: `accountIdentity({ name, provider, email, login, credentialFingerprint, machines })` → `{ text, kind, fullEmail }`, and `machineList(machines, max = 3)`. Built on the existing `maskEmail` rule, so it matches Settings > Providers.
2. `packages/shared/src/quotaAlerts.ts`: `describeQuotaAlert` takes the identity text and lists machines with `machineList`; `mergeSameAccountAlerts(alerts, identityOf)` folds lines that share an identity key, kind and window, keeping `mergedKeys` for dismissal.
3. `QuotaAlertBanner.tsx`: `alertLabel` keeps provider and plan; a new `alertIdentity` names the account; the line renders the identity in its own span with a tooltip (full email only when `isElectron`); notifications and boost labels use the same sentence; dismissal covers merged keys.
4. `AccountHeader.tsx`, `ProviderGroupHeader.tsx`, `machineAccountGridModel.ts`, `usageAccountLabel.ts`, `modelAvailability.ts`: replace `maskEmail(x) ?? x` with the helper; the full-email tooltip is desktop-only.
5. `apps/server/src/studio/Capacity.ts`: `claudeDenialMessage` names the masked account from the native provider's auth.

Rejected: merging alerts across different identity keys by plan name alone (two real accounts on one plan would collapse into one line and hide a spent account); showing the last 4 characters of the raw API key (the client never receives key material; the fingerprint's tail tells keys apart without exposing any of the secret).

Risk: a user-set instance name that is the provider's name ("Claude") adds nothing and is dropped; a name that contains an email is masked like one.

## Decisions

### Asked
- none (the owner's message sets the format and the rules)
### Defaulted (change any before sw-do)
- D-01 "Owner's own device" is the desktop app (`isElectron`). The hosted app, a browser on another machine and a paired phone see the masked form only. Reversible by widening the check.
- D-02 Key fallback uses "key #" and the last 4 characters of the server's credential fingerprint, not of the key itself, because no part of the key is sent to clients.
- D-03 Same email across drivers of one provider merges into one line with the later reset; different emails or an unknown email never merge.
- D-04 Up to three machines are named; more are counted, with the full list in the tooltip.
### Open
- none

## Tasks

### T-01 Shared identity helper and alert wording
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/accountIdentity.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/accountIdentity.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/quotaAlerts.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/quotaAlerts.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json | Test: cd packages/shared && npx vp test run src/accountIdentity.test.ts src/quotaAlerts.test.ts

### T-02 Banner, notifications, tooltips and usage surfaces
- AC: AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ProviderGroupHeader.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/modelAvailability.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/subscription-resets | Test: cd apps/web && npx vp test run src/components/usage src/components/chat/ProviderGroupHeader src/studio/modelAvailability

### T-03 Server limit refusal names the account
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/studio/Capacity.ts, repositories/anton-abyzov/specwithcode/apps/server/src/studio/Capacity.test.ts | Test: cd apps/server && npx vp test run src/studio/Capacity.test.ts

### T-04 Pull request, Neon review, merge, screenshots
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode, .specweave/increments/1713-usage-alert-account-mask/reports | Test: gh pr checks --repo anton-abyzov/specwithcode --required
