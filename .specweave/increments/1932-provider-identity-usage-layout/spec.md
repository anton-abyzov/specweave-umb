# Open-model provider identity and usage account layout

## Problem

Persi runs open models (DeepSeek, Kimi, Z.ai, OpenRouter, Ollama, LM Studio) through the Claude Code driver, marked by `ServerProvider.openModelPreset`. Most surfaces decide a provider's logo, name and colour from the driver alone, so an open-model connection shows as Claude.

On M5, Settings > Models > Usage > By machine draws Claude's orange mark beside "DeepSeek" (December 17, 2026 screenshot). The row model `HostProviderRow` (`apps/web/src/studio/hostLimitsModel.ts`) carries no preset, and `HostLimits.tsx` passes none to `ProviderInstanceIcon`. A compiler pass with the preset made required found 30 call sites without it. A read-only audit added these surfaces:

- the usage filter
- the composer `/usage-limits` card
- no-reading rows
- thread and sidebar labels ("Claude Code" beside the DeepSeek mark)
- Claude-orange text and bar tints
- a "Claude usage" link on the DeepSeek row
- mobile, iOS and Android icons
- several server sentences, such as "Claude unavailable"

For DeepSeek the fault is visual. Recorded usage, cost and routing already special-case it. For the other presets the same driver-only rule also counts their tokens, cost and billing as Claude's. M5 has no such instance today. Audit: `~/.specwithcode/m4/scratch/2026-12-17-deepseek-logo/audit-summary.txt`.

Separately, the cards in Settings > Models > Usage > By account overlap. A long plan ("ChatGPT Pro 500 Subscription"), the banked-reset badge and the masked address collide and spill into the stale account card beside them (December 17, 2026 screenshot). The cause: the plan chip in `account-header.css` never shrinks, the header never wraps, and the card grid follows the viewport rather than the pane.

## Scope

In:

- One identity rule (logo, name, tint) for open-model connections on every web usage, account, subscription, picker, chat, thread-header and fallback surface, plus mobile, iOS and Android icons and names.
- The account card layout.
- Attribution of non-DeepSeek presets in usage, cost and billing.
- The server sentences that name a provider by driver.
- A headless fixture with bounding checks.

Out:

- Account, key or billing changes.
- Paid calls.
- Routing, which already keys on `isOpenModelRoute`.

## Acceptance Criteria

- [ ] AC-01: An open-model connection shows its vendor's mark and name, never Claude's, on Usage > By machine, the usage filter, no-reading rows, the composer limits card, thread headers and sidebar rows, and the model badge. The official DeepSeek mark is used everywhere, and the series colour matches it (#4D6BFE).
- [ ] AC-02: `openModelPreset` is a required input of `ProviderInstanceIcon` and `providerBrandFor`, so a new call site that omits it fails the web typecheck. The row models that reach those sites carry it: `HostProviderRow`, `LimitAccount`, `UnreportedLimitAccount`, the subscription rows, the usage limits report and the usage filter options.
- [ ] AC-03: The By account card lays out:
  - name and marks on one line
  - the plan on its own line
  - the masked address on its own line
  - the reset badge at the top right

  At 360, 640, 900 and 1280px, at 100%, 150% and 200% text, and in light and dark, no content leaves its card. No header parts overlap, cards do not overlap, and no plan or name is cut off. The headless fixture `apps/web/tests/usage-identity-layout` checks this.
- [ ] AC-04: Recorded usage, cost and billing attribute every open-model preset to its vendor, not Claude, and a preset connection never shares a Claude account's pool key.
- [ ] AC-05: Mobile, iOS and Android decode `openModelPreset` and draw the vendor's mark and name for an open-model connection.
- [ ] AC-06: Server and shared sentences that name a provider (fallback verdicts, subagent settlement, mod usage, command-policy errors) use the preset's name for an open-model connection.

## Approach

PR 1, web: AC-01 to AC-03.

- `ProviderLogo.tsx` and `ProviderInstanceIcon.tsx` make the preset required.
- `providerGroups.ts` generalizes the DeepSeek-only branch to every preset.
- `shellModel.ts` uses the preset label as the brand.
- `ProviderInstanceIcon.tsx` and `UsageLimits.tsx` tint from the preset.
- `hostLimitsModel.ts`, `usageLimits.ts`, `subscriptionRows.ts`, `usageProviderFilter.ts` and `providerUsageLimits.ts` carry the preset. The last one is an optional contract field.
- `AccountHeader.tsx` gets a `stack` layout and hides the provider usage link for presets.
- `UsageLimitsAccounts.tsx` uses a pane-width grid.

PR 2, server attribution and sentences (AC-04, AC-06): `recordedUsage.ts`, `UsageService.ts`, `UsageMachineReport.ts`, `providerUsageSummary.ts`, `ClaudeDriver.ts`, `usageBilling.ts`, `machineFallback.ts`, `SubagentSettlement.ts`, `ModUsageSummary.ts`.

PR 3, native clients (AC-05): the mobile `ProviderIcon`, the iOS and Android wire decoders, and thread identity.

Rejected:

- Guessing the brand from the instance name. A rename would break it, and the logo rules forbid partial-word guesses.
- A web lookup by instance id. Saved readings and remote machines have no live provider to look up.

Risk: readings saved before PR 1 lack the preset and keep Claude's mark until the machine is next read online.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: An open-model thread is named for its vendor ("DeepSeek"), not its harness ("Claude Code"), wherever one name is shown. Reversible.
- D-02: Three PRs (web, server, native) under this increment, so the visible fix ships first. Reversible.
### Open
- none

## Tasks

### T-01 Web identity for open-model connections
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderLogo.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ProviderInstanceIcon.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/hostLimitsModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/subscriptions/providerGroups.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/usageLimits.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/providerUsageLimits.ts | Test: `node node_modules/typescript/bin/tsc --noEmit --project apps/web/tsconfig.json` and `node apps/web/tests/usage-identity-layout/verify.mjs <dir>` (DeepSeek row draws `deepseek`) plus focused unit tests

### T-02 By account card layout
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/AccountHeader.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/account-header.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/UsageLimitsAccounts.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/usage-identity-layout/ | Test: `node apps/web/tests/usage-identity-layout/verify.mjs <dir>` exits 0

### T-03 Server attribution and sentences for open-model presets
- AC: AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/usage/recordedUsage.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/UsageService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/UsageMachineReport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/ClaudeDriver.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/machineFallback.ts | Test: focused server and shared unit tests with a Kimi preset

### T-04 Native clients
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/mobile/src/components/ProviderIcon.tsx, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWire/Environment.swift, repositories/anton-abyzov/specwithcode/apps/android/wire/src/main/kotlin/com/specwithcode/wire/Environment.kt | Test: mobile unit tests, `swift test` for SWCKit, Gradle unit tests for wire and sync
