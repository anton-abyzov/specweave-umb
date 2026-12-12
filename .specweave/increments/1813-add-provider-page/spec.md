# Rethink and rework this add provider page completely

## Problem

Cursor is hidden inside Grok Build. Six providers share one generic action and the footer defaults to ChatGPT.

## Scope

Rebuild Add provider discovery and its handoff to existing setup. Preserve authentication, usage collection and spending settings.

## Acceptance Criteria

- [x] AC-01: Cursor and Grok CLI are separately searchable and lead to their correct drivers. Cursor explains sign-in and model selection independently of usage.
- [x] AC-02: DeepSeek, Kimi, Z.ai GLM, OpenRouter, Ollama and LM Studio open the matching setup directly. Back works and existing registry and account paths remain available.

## Approach

Use a searchable directory with branded rows and setup hints. Reuse preset metadata and the existing forms. Check headless desktop and narrow layouts with isolated data.

## Decisions

### Asked

- None

### Defaulted

- Supersede 1639 AC-01 for Add provider only. Keep the saved Cursor identity. Separate the directory from configuration to avoid a preselected account.

### Open

- None

## Tasks

### T-01 Build and verify provider directory

- AC: AC-01, AC-02 | Files: apps/web/src/components/settings/AddProviderInstanceDialog.tsx, apps/web/src/components/settings/ProviderDirectory.tsx, apps/web/src/components/settings/AddOpenModelDialog.tsx, apps/web/src/components/settings/providerDriverMeta.ts, apps/web/src/components/settings/AddProviderInstanceDialog.environment.test.tsx, apps/web/src/components/settings/AcpRegistrySearchStep.tsx, apps/web/src/components/settings/AddProviderInstanceDialog.logic.ts, apps/web/src/i18n/phrases/de.ts, apps/web/src/i18n/phrases/es.ts, apps/web/src/i18n/phrases/fr.ts, apps/web/src/i18n/phrases/ja.ts, apps/web/src/i18n/phrases/ko.ts, apps/web/src/i18n/phrases/pt.ts, apps/web/src/i18n/phrases/ru.ts, apps/web/src/i18n/phrases/zh.ts, docs/user/cursor.md, docs/studio/copilot-and-grok.md, docs/studio/open-models.md | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/AddOpenModelDialog.test.tsx
