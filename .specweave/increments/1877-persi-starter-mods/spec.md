# 1877 Persi mods support and practical starter mods

## Problem

A new host has an empty Mods page. Developers have to find a folder before they can try a command. The demand ranking in increment 1627 is a design input, not install telemetry.

## Scope

Ship the five recommended examples plus a zero-permission timer offline. Keep local and agent-written folders editable and easy to validate. No remote downloads, new powers, background installs or changes to authentication.

## Acceptance Criteria

- [x] AC-01: A clean host offers Quota gauge, Needs me, PR radar, Headroom, Morning brief and Focus timer without writing mod folders or returning unapproved code.
- [x] AC-02: A local folder takes precedence without inheriting starter approval. Stale hashes fail. Turning off removes executable source.
- [x] AC-03: Settings shows what changes in the workbench, the command and permissions before approval, with guidance for authoring a local mod.
- [x] AC-04: A person can approve, run a command, see a pane and sidebar status, reload and disable. Local mods retain review and change detection.

## Approach

Bundle exact example bytes as inert data. Resolve the same bounded inventory for list and approval. Pin origin and hash and reuse the person-only approval gate and sandbox. Group starters in a responsive grid with local mods separate, a compact authoring guide and no new default workbench chrome.

## Decisions

Defaulted to the 1627 demo set plus a timer to let people try a mod without sharing data.

## Tasks

### T-01 Ship a bounded offline inventory
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mods/StudioMods.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mods/StudioMods.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mods/starters.json, repositories/anton-abyzov/specwithcode/packages/contracts/src/mods.ts, repositories/anton-abyzov/specwithcode/scripts/studio-mods/bundle.mjs | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/mods/StudioMods.test.ts

### T-02 Discover, approve and use mods
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModsSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StarterMods.tsx, repositories/anton-abyzov/specwithcode/scripts/studio-mods/verify-starters.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-mods/harness.mjs | Test: cd repositories/anton-abyzov/specwithcode && node scripts/studio-mods/verify-starters.mjs

### T-03 Restore the catalog sandbox regression check
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-mods/verify-examples.mjs | Test: cd repositories/anton-abyzov/specwithcode && node scripts/studio-mods/verify-examples.mjs

### T-04 Distinguish starter origin and verify packaged bytes
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mods/StudioMods.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mods/StudioMods.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/mods.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/mods/StudioMods.test.ts

### T-05 Remove obsolete Mods translations caught by independent review
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/zh.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/i18n/i18n.test.ts
