# Provider lists name the real provider behind ACP Registry and show its logo

## Problem

On November 30, 2026 the owner opened Usage > Machines and the Providers filter listed, as plain text: All, Codex, Claude Code, Grok Build, Cursor, OpenCode, Antigravity, ACP Registry, Muse Code and Pi (screenshot `/Users/anton/.specwithcode/userdata/attachments/project-coordinator-aed6d625-728f-47fa-a2be-fca0b276b965-68e7dc69-17fc-4e66-a03f-b4b1d0d83850.png`).

- "ACP Registry" is a transport, not a provider. On the owner's machines it stands for GitHub Copilot, GitHub Copilot Enterprise and Gemini CLI, so nobody can tell what its numbers count. The filter keys on driver kind (`apps/web/src/components/usage/usageScope.ts`), so every registry agent collapses into one entry, and picking it on Limits, Machines and Delivered keeps all of them at once.
- The list has no logos, while the rest of the app draws each provider's mark (`ProviderLogo`, `ProviderInstanceIcon`). Other provider lists in the app have the same gap.
- Providers that are switched off or not installed on any machine (Cursor, OpenCode, Grok Build, Pi on the owner's machines) are listed exactly like the ones in use.

## Scope

In: the Usage page's Providers filter and every tab it narrows (Cost, Tokens, Limits incl. Subscriptions, Machines, Delivered); the Delivered report row carrying the registry agent; logos in every provider dropdown or filter the app shows; one rule for marking providers that are off or not installed.

Out: renaming the "ACP Registry" driver in Settings > Providers, where the transport is what is being configured (the add-provider dialog's "From the ACP Registry" stays); new logos for brands the bundled set lacks (those get the neutral fallback); server changes beyond the optional Delivered fields.

## Acceptance Criteria

- [ ] AC-01: The Usage Providers filter lists each registry agent as the provider it is (GitHub Copilot, Gemini CLI, …), never "ACP Registry". Copilot and Copilot Enterprise instances group under "GitHub Copilot", matching the Subscriptions grouping (`providerGroups.ts`). An unidentifiable registry instance is listed by its own display name.
- [ ] AC-02: Picking a registry agent narrows Limits (by machine, by account, Subscriptions), Machines and Delivered to that agent's rows only; picking Gemini CLI never keeps a Copilot row and the reverse. A saved or linked selection of the old bare `acpRegistry` key still keeps every registry agent.
- [ ] AC-03: The Delivered report attributes each registry turn to its agent: rows carry the instance's display name and registry icon (optional fields; older machines that omit them still group by driver).
- [ ] AC-04: Every option in the Usage Providers filter, and in each other provider dropdown or filter in the app, shows the provider's bundled logo; an agent with only a registry icon shows that icon; an unknown provider shows a neutral fallback mark, never nothing.
- [ ] AC-05: A provider that is off on every machine reads "Off", and one not installed anywhere reads "Not installed", beside its name in the Usage filter and the other provider lists; one with no use in the range and no enabled, installed instance is hidden from the Usage filter unless selected.
- [ ] AC-06: Unit tests cover grouping, filtering on each tab, the old-key fallback, logo rendering with fallback, and the off/not-installed marks; the app's typecheck and the touched test files pass.

## Approach

1. `apps/web/src/components/usage/usageProviderFilter.ts` (new): filter keys are provider group keys from `providerGroupOf` (built-in driver string; `acpRegistry:<brand>` for registry agents). Helpers: `providerFilterKeyOf(source)`, `keepsProviderSource(selected, source)` (bare `acpRegistry` keeps every registry key), an account-key resolver built from every machine's providers via `usageAccountKey`, `providerFilterOptions(...)` returning key, label, icon identity and an `Off`/`Not installed` mark.
2. `UsageScopeBar.tsx`: options render `ProviderInstanceIcon` (logo or registry icon or initials) and the mark.
3. `UsagePage.tsx`, `UsageLimits.tsx`, `HostLimits.tsx`, `SubscriptionsView.tsx`, `UsageMachines.tsx`, `usageDeliveredMerge.ts`: replace driver-set checks with the provider-key checks.
4. Server `usageDeliveredCore.ts` / `UsageDeliveredReport.ts` and contract `usageDelivered.ts`: optional `instanceName` and `instanceIconUrl` on each by-model row of a registry turn, so the client groups it.
5. Other provider dropdowns found by the sweep get the same icon and mark helper.

Rejected: listing each instance separately (Copilot and Copilot Enterprise as two entries). Grouping by the provider each instance is matches the existing Subscriptions summary and keeps the list short; each account still has its own row on Machines and Limits.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Registry instances group by the provider they are (Copilot + Copilot Enterprise → "GitHub Copilot"), not one entry per instance → default (the owner's request allowed either).
- D-02 Off/not-installed providers stay listed with a mark when they have use in the range or are selected, and are hidden otherwise → default.
### Open
- none

## Tasks

### T-01 Provider filter keys and grouping
- AC: AC-01, AC-02, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/usageProviderFilter.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/usageProviderFilter.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && env -u ELECTRON_RUN_AS_NODE npx vp test run --project unit src/components/usage/usageProviderFilter.test.ts

### T-02 Tabs filter by provider key
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/UsagePage.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/UsageLimits.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/HostLimits.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/subscriptions/SubscriptionsView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/UsageMachines.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/delivered/usageDeliveredMerge.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/delivered/usageDeliveredMerge.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && env -u ELECTRON_RUN_AS_NODE npx vp test run --project unit src/components/usage

### T-03 Delivered rows name the registry agent
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/usageDelivered.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/usageDeliveredCore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/UsageDeliveredReport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/usageDeliveredCore.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && env -u ELECTRON_RUN_AS_NODE npx vp test run src/usage/usageDeliveredCore.test.ts

### T-04 Logos and marks in the Usage filter
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/UsageScopeBar.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/UsageToolbar.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && env -u ELECTRON_RUN_AS_NODE npx vp test run --project unit src/components/usage/UsageToolbar.test.tsx

### T-05 Logos and marks in the other provider lists
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/TaskRoutingSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/TaskRoutingSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/RecommendedModelProviders.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/RoutineList.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/routineList.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/routineProviderChoices.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/routineProviderChoices.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectUsage.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderUpdatesAction.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/FoundAgents.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/UsageLimitRecoveryBanner.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/GrantSignInPicker.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/copilotIcon.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && env -u ELECTRON_RUN_AS_NODE npx vp test run --project unit src/components/settings/TaskRoutingSettings.test.tsx src/components/settings/routineProviderChoices.test.tsx src/components/studio/shell/ThreadsPane.test.tsx src/components/copilotIcon.test.tsx

### T-06 Typecheck, screenshots, PR, merge
- AC: AC-06 | Files: .specweave/increments/1571-provider-names-and-logos/reports/ | Test: cd repositories/anton-abyzov/specwithcode/apps/web && env -u ELECTRON_RUN_AS_NODE npx tsc --noEmit
### T-07 Keep named registry agents for legacy selections and scope pooled history
- AC: AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/usageProviderFilter.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/usageProviderFilter.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/UsageLimitsPooled.tsx | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run apps/web/src/components/usage/usageProviderFilter.test.ts
### T-08 Preserve registry agent identity when accumulating Delivered costs
- AC: AC-03, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/usage/UsageDeliveredReport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/usageDeliveredCore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/usageDeliveredCore.test.ts | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run apps/server/src/usage/usageDeliveredCore.test.ts
### T-09 Match registry selections across recorded sources and historical accounts
- AC: AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/usageProviderFilter.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/usageProviderFilter.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/usageScope.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/UsagePage.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/RecordedUsageCoverage.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/HostLimits.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/hostLimitsModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/hostLimitsModel.test.ts | Test: cd repositories/anton-abyzov/specwithcode/ && node node_modules/vite-plus/bin/vp test run apps/web/src/components/usage/usageProviderFilter.test.ts apps/web/src/studio/hostLimitsModel.test.ts
