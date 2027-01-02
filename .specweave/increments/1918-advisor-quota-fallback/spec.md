# Advisor fallback for long quota waits

## Problem

Persi briefs reject the working model even when the chosen advisor cannot answer for hours. Existing retries only walk Complex.

## Scope

Persi brief selection and retries, project and machine settings. Leave native Claude and independent Review unchanged.

## Acceptance Criteria

- [ ] AC-01: For a confirmed reset more than 30 minutes away, prefer another eligible family on the originating track, then the eligible working selection. Respect exclusions, billing, holds and review isolation.
- [ ] AC-02: Default on, allow disabling. Short and unknown waits retain normal behavior.

## Approach

Share quota routing between initial selection and retries. Validate the working model through normal availability checks.

## Decisions

Use the recorded lane or infer an unambiguous lane. Never guess between tracks.

## Tasks

### T-01 Route and configure advisor quota fallback
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/advisor.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/advisor.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/providerFallback.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/advisor.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/advisor.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/AdvisorFallback.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.advisor.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ThreadAdvisorMenu.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AdvisorSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingValueLabels.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/sharedSetupLabels.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineSetupDiff.ts, repositories/anton-abyzov/specwithcode/docs/studio/advisor.md | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/advisor.test.ts packages/contracts/src/advisor.test.ts

### T-02 Preserve eligible advisors and ignore disqualified quota sources
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.advisor.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/advisor.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/advisor.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AdvisorSettings.test.tsx, repositories/anton-abyzov/specwithcode/docs/studio/advisor.md | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/advisor.test.ts apps/web/src/components/settings/AdvisorSettings.test.tsx

### T-03 Translate the revised advisor setting in all supported locales
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/zh.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/i18n/i18n.test.ts
