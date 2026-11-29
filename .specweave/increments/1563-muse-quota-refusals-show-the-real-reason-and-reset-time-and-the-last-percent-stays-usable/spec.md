# Muse quota refusals show the real reason and reset time, and the last percent stays usable

## Problem

On November 28, 2026 a Muse Wonder Full thread on m1 (EasyChamp increment 1059, "Rename My Tournaments and hero layout research") ended its turn with "Provider error: The provider ended this turn with an error but sent no details". The composer banner said "Muse Code has 1% of its usage left". The owner asked whether 1% is a hard stop and wants the last percent usable with the same model.

Muse's own session log on m1 (`session.jsonl` lines 3282 to 3286, 23:43:18 UTC) shows the real cause:

> API error 429 [request_id=…]: Subscription quota exhausted. Your usage window resets at 2026-11-30T00:00:00Z. (rate_limit_error)

So Meta refused the turn at 99% of the weekly window. SpecWithCode did not block anything. Four more Muse turns on m1 failed the same way within four minutes.

The app lost the reason. Muse sends a typed `turn/completed` failure (`error: {kind, message, quota?: {limitKind, resetsAtMs}, retryable}`). `MuseRuntime.ts` flattens it into an `AcpTransportError` whose message is generic, and the Muse adapter flavor has no `promptFailure`. `makeProviderFailure` does not read `AcpTransportError` details, so the run was stored as `provider_error` with no code, no message and no reset. Because it was not `usage_limit`:

- the thread showed a generic error instead of "Usage limit reached · resets at …";
- no auto-continue at the reset was armed, and no fallback was offered;
- the provider was not held, so the next Muse turns failed the same way.

What SpecWithCode does at low usage today (all providers): a send is never blocked by a usage reading. Under the "Offer the fallback" rule (`providerLimitAction: "ask"`) a notice says "X has N% of its usage left" and offers Switch or Not now. Under the default "Switch" rule an idle thread moves to its fallback before its next turn once usage reaches `providerLimitSwitchAtPercent` (default 99% used). That is a move, not a stop.

## Scope

In:
- Muse turn failures keep Muse's typed error: kind, message, quota detail and retryable.
- A Muse quota refusal becomes a `usage_limit` failure with Muse's reset time, so the existing stopped-limit card, auto-continue at the reset on the same model, and fallback offers work for Muse.
- Any other Muse turn failure shows Muse's own message, with its kind as the failure code, instead of "sent no details".
- The almost-out notice says plainly that turns keep running on the same model until the provider refuses one, and that the thread can then finish on the same model after the reset or switch.

Out:
- Changing the default "Switch before the limit" threshold or rule (see D-03).
- Other providers' error mapping (Claude, Codex, Grok, Copilot already produce `usage_limit`).
- Holding Muse after repeated instant failures that are not quota refusals.

## Acceptance Criteria

- [ ] AC-01: A Muse turn that ends `failed` with `error.quota` settles as class `usage_limit`, with the message Muse sent, code from the quota's `limitKind` (or the error kind), `retryable: false`, and `resetAt` equal to `quota.resetsAtMs` as ISO time.
- [ ] AC-02: A Muse failed turn without `error.quota` whose message is a quota or rate-limit refusal (for example "429 … Subscription quota exhausted. Your usage window resets at 2026-11-30T00:00:00Z. (rate_limit_error)") also settles as `usage_limit`, with `resetAt` parsed from the message when it names an ISO time.
- [ ] AC-03: Any other Muse failed turn settles as `provider_error` with Muse's own message (redacted and bounded as today) and its `kind` as the code; a host-death terminal with only `reason` shows that reason. The text "sent no details" no longer appears for a Muse turn that carried a message.
- [ ] AC-04: SpecWithCode adds no block on sending at low usage for any provider: the change touches no send-time check, and a send at 1% left still reaches the provider (unchanged behaviour, covered by the adapter test running a turn with any usage reading).
- [ ] AC-05: The almost-out notice (English and the eight other UI languages) says that turns keep running on the current model until the provider stops one, and that the thread can then finish on the same model after the reset, or switch now.

## Approach

1. `apps/server/src/provider/muse/MuseRuntime.ts`: a failed terminal fails with `MuseTurnFailure` (an `Error` holding Muse's `TurnError` and `reason`), wrapped as today in `AcpTransportError` with Muse's message as `detail`.
2. `apps/server/src/provider/Drivers/MuseDriver.ts` (or a new `muse/museTurnFailure.ts` to keep files small): `museAdapterFlavor.promptFailure` finds `MuseTurnFailure` in the cause chain and maps it per AC-01 to AC-03 through `makeProviderFailure`. Without one, it keeps today's `provider_error`.
3. `apps/web/src/i18n/messages/*.ts`: new `limit.approaching.question` wording.
4. Fixture `serve.cjs` gains `fail-quota`, `fail-quota-text` and `fail-error` prompts; tests in `MuseRuntime.test.ts` and `MuseAdapter.test.ts` or a new focused test.

Rejected: parsing Muse's text in the shared `usageLimitReply` matcher. Muse sends the quota as typed data, and its SDK says to branch on presence, not text; the text match is only a fallback for older hosts.

Risk: `usage_limit` makes the existing fallback rules act on Muse. Under "Switch" a Muse thread now moves to its fallback after a refusal, as Claude and Codex threads already do; under "Ask" it waits with the reset card. Review threads stay on the Review track (existing rule).

## Decisions

### Asked
- D-01: Is 1% left a hard stop on our side? → No. The owner (November 28, 2026): "Even if it's 1%, I believe I should be able to just use it". Only the provider decides the limit; the app never blocks a send on a reading.
### Defaulted (change any before sw-do)
- D-02: A Muse refusal is classified from the typed `quota` field first, then from the message text (429, "quota exhausted", `rate_limit_error`). → default (reversible).
- D-03: The default "Switch before the limit" at 99% used stays as it is. It moves an idle thread before the turn and never stops one, and changing a default for every user is a separate call. FLAGGED for the owner: setting it to "never switch early" (`providerLimitSwitchAtPercent: null`) is how a person keeps the last percent on the same model; the owner may want that as the default.
### Open
- none

## Tasks

### T-01 Muse turn failures keep Muse's typed error and map to the right failure class
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/muse/MuseRuntime.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/muse/museTurnFailure.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/muse/museTurnFailure.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/MuseDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/muse/fixtures/serve.cjs, repositories/anton-abyzov/specwithcode/apps/server/src/provider/muse/MuseAdapter.test.ts | Test: `node node_modules/vite-plus/bin/vp test run apps/server/src/provider/muse/museTurnFailure.test.ts apps/server/src/provider/muse/MuseAdapter.test.ts apps/server/src/provider/muse/MuseRuntime.test.ts` in the app repository

### T-02 Almost-out notice says the turn keeps running until the provider refuses
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/UsageLimitRecoveryBanner.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/en.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/zh.ts | Test: `node node_modules/vite-plus/bin/vp test run apps/web/src/i18n` in the app repository
