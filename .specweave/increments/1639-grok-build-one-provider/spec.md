# Cursor and Grok show as one provider, Grok Build

## Problem

On December 4, 2026 the owner opened the Add provider dialog on M5 and saw Cursor and Grok as two separate providers. Cursor was renamed Grok Build on November 30, 2026 (https://grok.com/news/cursor-is-now-grok-build), so the app names a retired brand and splits one product in two.

The investigation is `.specweave/reports/2026-12-04-cursor-is-now-grok-build.md`. Its findings:

- One product name, but still two integrations underneath: the `grok` CLI over ACP (driver `grok`) and the Cursor SDK (driver `cursor`), with separate sign-ins and, for people who have not unified accounts, separate plans.
- The app's names already disagree: "Grok" in settings, "Grok Build" on Usage, "Grok CLI" on the marketing page, "Cursor" everywhere for the SDK path.
- The `grok` driver's built-in model is itself named "Grok Build", so a provider called "Grok Build" would label a thread "Grok Build · Grok Build".
- The install hint and updater still point at the legacy `grok` 1.x line and the native driver is untested on `grok` 2.x. No machine here has 2.x.

## Scope

In: the name and logo shown for the `cursor` and `grok` drivers in the Add provider dialog, provider settings, onboarding, usage labels, thread labels, phrase files, docs and marketing of the app; the provider lists of specweave, vskill and vskill-platform; a distinct display name for the `grok` driver's built-in model; a later live test of `grok` 2.x on m1.

Out: renaming or merging the driver ids `cursor` and `grok`, settings keys, the usage enum, credential keys or asset file names (a data migration, needs the owner); anything that signs out an existing Cursor instance; "Cursor" as an editor to open files in, as a skills and MCP target (`.cursor` folders) and the specweave Cursor adapter; recorded test fixtures; the usage filter logic that increment 1571 is fixing.

## Acceptance Criteria

- [ ] AC-01: The Add provider dialog offers one "Grok Build" entry instead of separate Cursor and Grok entries. Inside it the person picks how to connect: the `grok` CLI, or a Cursor account through the SDK. Each choice creates an instance of the same driver as before (`grok` or `cursor`).
- [ ] AC-02: Wherever the app names the provider of a `grok` or `cursor` instance that has no name of its own (provider settings, onboarding, model picker, usage labels and filters, update notices, limit-hop summaries, server snapshots), the `grok` one reads "Grok Build" and the `cursor` one "Grok Build (Cursor account)", so two rows never read the same. A thread label, which shows one connection, reads plain "Grok Build" for either. No list shows a bare "Cursor" or "Grok" as a provider name.
- [ ] AC-03: A thread on the `grok` driver's built-in model never reads "Grok Build · Grok Build" on web, iOS or Android: the built-in model has its own display name, and a model named exactly like its harness is shown once (covers a phone or a `grok models` list that still sends the old name).
- [ ] AC-04: Both connections show the mark the vendor uses for Grok Build, which is the Grok mark (its own Grok Build pages and its ACP registry entry `grok-build` use it), on web, mobile web, iOS and Android. No new artwork; asset and image-set file names stay as they are.
- [ ] AC-05: Driver ids, settings keys, the usage provider enum, credential bindings and stored rows are unchanged: an existing `cursor` instance keeps its sign-in and its threads, an instance with a name a person chose keeps it (a saved name that is only the former default, "Cursor" or "Grok", as older Add provider dialogs saved it, reads as unset and takes the new name; nothing stored is rewritten), and a test proves the credential key for `cursor` is the same before and after.
- [ ] AC-06: The eight phrase files, the app's user docs and README, and the marketing page name Grok Build with its two ways to connect; "Cursor" remains only as an editor, a skills or MCP target, an account or plan name ("Cursor account"), a command or URL, and in history.
- [ ] AC-07: The provider lists in specweave (docs site and README), vskill (agents registry display names and parents) and vskill-platform (agent data) name Grok Build; ids and `.cursor` paths are unchanged.
- [ ] AC-08: On m1, `grok` 2.x is installed from the unified channel and the native driver is checked live (start, sign-in state, a turn, models list, usage reading); the install hint and updater follow the result, and m1 is put back with `grok update --legacy-stable` if 2.x fails.

## Approach

1. Contracts: `packages/contracts/src/model.ts` keeps `PROVIDER_DISPLAY_NAMES` as the one source. `grok` reads "Grok Build"; `cursor` reads "Grok Build" with a connection qualifier exported beside it ("Cursor account"), plus a helper that returns the qualified name for lists that can hold both.
2. Server: default instance names in `CursorDriver.ts`, `GrokDriver.ts`, `CursorProvider.ts`, `GrokProvider.ts`, status page catalog and usage service read from the contract. The built-in `grok-build` model is renamed "Default"; the slug stays.
3. Web: `providerDriverMeta.ts`, `AddProviderInstanceDialog` (one tile, connection choice inside, registry card stays as the no-CLI route), `providerQuickSetup.ts`, onboarding readiness, `HarnessDescription.tsx`, usage label maps (`usageProviders.ts`, `providerGroups.ts`, `hostLimitsModel.ts`), mobile usage labels. The thread label rule drops a model name equal to its harness.
4. iOS and Android: harness names, the same-name rule and tests; they ship with the next mobile builds, not with the desktop release.
5. Logos: the vendor's Grok Build pages (site icon) and its ACP registry entry `grok-build` both draw the Grok mark, fetched December 4, 2026 into `reports/logo/`. So the `cursor` driver is routed to the existing Grok mark on every client; the Cursor cube stays for Cursor as an editor and for the registry's own `cursor` agent, whose vendor icon is still the cube.
6. Phrases (keys are the English text, so each reworded string changes in all eight files and `guidedAdd/`), docs, marketing.
7. Sibling repos: display names and parents only.
8. Later: the live `grok` 2.x test on m1 (report step B), then install hint and updater.

Order with 1571: its review fixes have no open PR. This increment stays out of the files that review names (`usageProviderFilter.ts`, `UsageLimitsPooled.tsx`, `UsageLimits.tsx`, `SubscriptionsView.tsx`, `UsageMachines.tsx`, `machineAccountGridModel.ts`, `UsageDeliveredReport.ts`) and changes labels only through the shared maps, so either merge order works.

Rejected: merging or renaming the ids (migration, sign-outs, version skew across machines); one merged usage row (a person who has not unified accounts has two pools); dropping the Cursor-account path (legacy plans keep working).

Risks: code that keys on a label instead of an id (chart series, React keys, dedupe in `partitionAcpRegistryResults`) would collapse two rows once both read "Grok Build"; the qualifier and a grep for label-keyed consumers cover it.

## Decisions

### Asked
- D-01 Show one provider "Grok Build" with two ways to connect, ids unchanged, no migration → yes (report step A, taken under the owner's standing rule to use recommended options, December 4, 2026).
### Defaulted (change any before sw-do)
- D-02 The Cursor SDK connection is worded "Cursor account" (dialog choice "Cursor account (SDK)", list name "Grok Build (Cursor account)"); the CLI connection is plain "Grok Build" (dialog choice "Grok Build CLI") → default. It keeps a retired brand on screen, but it is what legacy-plan holders have.
- D-03 The `grok` driver's default model (slug `grok-build`, reported by the CLI as "Grok Build") is displayed as "Default" from every source (built-in list, `grok models`, ACP session models), and every client shows a model named exactly like its harness as "Default" → default.
- D-07 "Cursor" and "Grok" saved as an instance's display name are the drivers' former defaults, not chosen names, and read as unset → default. Stored settings are not rewritten.
- D-08 On the marketing page and in the sibling repos' provider lists Grok Build is listed once. Left as they are: the retro box-art page (`apps/marketing/src/pages/95.astro`), vskill-platform's homepage marquee and video scenes (icons keyed by the name "Cursor"), and specweave's per-agent tutorials → default.
- D-04 Usage keeps two rows, one per connection → default (two pools until accounts are unified).
- D-05 The registry `grok-build` card stays inside the Grok Build entry as the no-CLI install route → default.
### Open
- D-06 Merge or rename the ids `cursor` and `grok`: not in this increment; a data migration that needs the owner's approval.

## Tasks

### T-01 Names in contracts and server, built-in model name
- AC: AC-02, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/model.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ | Test: cd repositories/anton-abyzov/specwithcode/apps/server && env -u ELECTRON_RUN_AS_NODE npx vp test run src/provider

### T-02 Add provider dialog, settings and onboarding
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/, repositories/anton-abyzov/specwithcode/apps/web/src/providerQuickSetup.ts, repositories/anton-abyzov/specwithcode/apps/web/src/onboarding/ | Test: cd repositories/anton-abyzov/specwithcode/apps/web && env -u ELECTRON_RUN_AS_NODE npx vp test run --project unit src/components/settings src/onboarding

### T-03 Usage labels and thread label rule on web
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/usageProviders.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/subscriptions/providerGroups.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/hostLimitsModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/usage/usageProviders.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && env -u ELECTRON_RUN_AS_NODE npx vp test run --project unit src/components/usage src/components/chat

### T-04 iOS and Android names and label rule
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/, repositories/anton-abyzov/specwithcode/apps/android/sync/ | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter ThreadIdentityTests

### T-05 Grok Build mark on every surface
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderLogoMarks.tsx, repositories/anton-abyzov/specwithcode/apps/mobile/src/components/ProviderIcon.tsx, repositories/anton-abyzov/specwithcode/apps/ios/, repositories/anton-abyzov/specwithcode/apps/android/ | Test: cd repositories/anton-abyzov/specwithcode/apps/web && env -u ELECTRON_RUN_AS_NODE npx vp test run --project unit src/components/copilotIcon.test.tsx

### T-06 Phrases, docs and marketing
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/, repositories/anton-abyzov/specwithcode/docs/, repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/apps/marketing/ | Test: cd repositories/anton-abyzov/specwithcode/apps/web && env -u ELECTRON_RUN_AS_NODE npx vp test run --project unit src/i18n

### T-07 Provider lists in specweave, vskill and vskill-platform
- AC: AC-07 | Files: repositories/anton-abyzov/specweave/docs-site/, repositories/anton-abyzov/specweave/README.md, repositories/anton-abyzov/vskill/src/agents/agents-registry.ts, repositories/anton-abyzov/vskill-platform/src/lib/agent-data.ts | Test: npm --prefix repositories/anton-abyzov/vskill test

### T-08 App PR green, merged, release requested
- AC: AC-01, AC-05 | Files: .specweave/increments/1639-grok-build-one-provider/reports/ | Test: cd repositories/anton-abyzov/specwithcode/apps/web && env -u ELECTRON_RUN_AS_NODE npx tsc --noEmit

### T-09 Live test of grok 2.x on m1, then install hint and updater
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/GrokDriver.ts, repositories/anton-abyzov/specwithcode/apps/web/src/onboarding/providerReadiness.logic.ts | Test: on m1: grok --version starts with 2. and a turn completes in a thread on the grok driver
