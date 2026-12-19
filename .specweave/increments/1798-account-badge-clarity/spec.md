# Provider account badge only on non-default instances, with a clear label

## Problem

The composer chip showed the Claude logo with a "CL" corner badge. Anton could not tell what it meant and guessed it meant Antigravity. "CL" is the initials of the default Claude Code instance ("Claude"). It appears whenever a second Claude Code instance exists. The badge is `aria-hidden` and has no tooltip, so nothing explains it (`repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ProviderInstanceIcon.tsx`, `repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/providerInstanceDisplay.ts`).

## Scope

In: one shared rule and one shared label for the account badge, used by every web surface (composer chip, model picker, thread rows, sidebar hover card, subagent bar and tooltip, settings card) and the iPhone thread list. Out: new badge visuals and accent-colour settings UI.

## Acceptance Criteria

- [x] AC-01: The default instance of a driver never shows the initials badge; a non-default instance shows it when it has an accent colour or shares its driver with another instance.
- [x] AC-02: Wherever the badge shows, the host tooltip and accessible name say the harness and account, e.g. "Claude Code · account: Claude Work".
- [x] AC-03: Web and iPhone use the same rule and label from client-runtime; sites that checked the accent colour directly go through the shared rule.

## Approach

Add `instanceId` to `shouldShowInstanceBadge` and return false for `defaultInstanceIdForDriver(driverKind)`. Keep the old "two instances share a driver" test as `isProviderInstanceAmbiguous` for text that names the account. Add `providerHarnessName` ("Claude Code", "Codex", "Antigravity", ...) and `providerInstanceAccountLabel`. Fold the label into the host tooltip and accessible name: a `title` on a badge inside a tooltip trigger would show a second tooltip, and an `aria-label` there is ignored.

## Decisions

### Asked
- D-01 Badge only on non-default instances, plus a tooltip and an accessible label → approved (Anton, December 11, 2026)
### Defaulted (change any before sw-do)
- D-02 A default instance with an accent colour shows no badge, including on its settings card → follows D-01 literally (reversible)
### Open
- none

## Tasks

### T-01 Shared badge rule and label
- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/providerInstanceDisplay.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/providerInstanceDisplay.test.ts | Test: npx vitest run packages/client-runtime/src/state/providerInstanceDisplay.test.ts

### T-02 Web surfaces use the rule and label
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ProviderInstanceIcon.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ProviderModelPicker.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/Sidebar.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/SubagentTooltipContent.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ProviderSubagentBar.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderInstanceCard.tsx | Test: npx vitest run apps/web/src/components/chat

### T-03 iPhone thread list uses the rule and label
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/mobile/src/components/ProviderIcon.tsx, repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/thread-provider-instance.ts | Test: npx vitest run apps/mobile/src/features/threads
