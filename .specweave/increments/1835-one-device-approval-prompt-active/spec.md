# 1835 One device approval prompt in the active app

## Problem

Every allowed window independently opens a modal for each host. Old lists can survive failed reads. A device waiting on two hosts needs separate consent.

## Scope

Change presentation only. Keep the host approval checks, Later storage, waiting cards and thread alert rules intact.

## Acceptance Criteria

- [ ] AC-01: Only the selected visible client interrupts for a current, approvable list. Failed, expired and superseded lists cannot present.
- [ ] AC-02: Concurrent hosts never stack dialogs or share typed input. Other requests remain available in Settings. Later addresses only the displayed host.

## Approach

Use the host notification target and window ownership. Refresh on return. Coordinate simultaneous prompts in the renderer and identify the requested host beside the input. Test with synthetic lists.

## Decisions

- Default to quiet remote presentation when routing is unavailable. Retain a local fallback for older hosts.
- No changes to consent or trust. No live pairing.

## Tasks

### T-01 Route and serialize device prompts
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceHosts.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceHosts.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceViews.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/approvalPresentation.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachinesSettings.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/devices/ConnectDeviceHosts.test.tsx apps/web/src/components/devices/ConnectDeviceViews.test.tsx

### T-02 Translate the revised approval guidance
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/zh.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/allowedDevices/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/allowedDevices/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/allowedDevices/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/allowedDevices/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/allowedDevices/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/allowedDevices/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/allowedDevices/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/allowedDevices/zh.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/i18n/i18n.test.ts

### T-03 Keep the active dialog mounted during list changes
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/approvalPresentation.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceHosts.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceHosts.test.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/devices/ConnectDeviceHosts.test.tsx
