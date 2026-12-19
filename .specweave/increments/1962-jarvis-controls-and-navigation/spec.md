# Jarvis controls and navigation

## Problem

Rejected attempts can mask a later verified result. Persi Jarvis needs local settings commands and ordinary app navigation during sessions.

## Scope

Desktop loop, companion, settings navigation and focused isolated checks. Preserve approvals, account, route and spending boundaries.

## Acceptance Criteria

- [ ] AC-01 Quiet verified recovery and pending steps. Keep unknown effects and unrelated failures visible.
- [ ] AC-02 Final explicit local commands use existing settings and available model choices, with effective readback. Questions never write.
- [ ] AC-03 Click and navigate outside active controls without losing approval or focus.

## Approach

Match proof to the original request. Route self commands before capture. Limit interception to controls. Check synthetic data and independent review before merge.

## Tasks

### T-01 Fix completion, preferences and click-through
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/**, repositories/anton-abyzov/specwithcode/apps/web/src/components/**, repositories/anton-abyzov/specwithcode/native/live-control/**, repositories/anton-abyzov/specwithcode/apps/web/tests/** | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/liveAgent.test.ts

### T-02 Resolve review findings and integrate brief replies
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/ipc.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/**, repositories/anton-abyzov/specwithcode/apps/web/src/components/**, repositories/anton-abyzov/specwithcode/native/live-control/**, repositories/anton-abyzov/specwithcode/apps/web/tests/** | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/liveAgent.test.ts

### T-03 Preserve reply resizing and dismissal focus after review
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/ipc.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/**, repositories/anton-abyzov/specwithcode/apps/web/src/components/**, repositories/anton-abyzov/specwithcode/native/live-control/**, repositories/anton-abyzov/specwithcode/apps/web/tests/** | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/liveAgent.test.ts
