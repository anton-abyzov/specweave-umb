# Keep thread text selection inside its pane

## Problem

Native selection can span the sidebar, split conversations, composer and popovers in the shared web document.

## Scope

Bound conversation selection and copy in the web renderer. Leave native editors and unrelated single-surface selections alone.

## Acceptance Criteria

- [x] AC-01: Forward and reverse drags, multiple clicks and selection during streaming stay in the originating conversation. Native selection and copy preserve partial text.
- [x] AC-02: Keyboard and native Select All target the active conversation's mounted contents. Switching panes, typing and selecting in editors retain native behavior.

## Approach

Use the existing conversation find scopes and install a single document listener in the root. Constrain escaped native ranges and recheck before copy. Exercise split panes in headless Chromium.

## Decisions

### Asked
- none
### Defaulted
- Select All covers mounted rows in a virtualized thread.
### Open
- none

## Tasks

### T-01 Bound native selection and verify selection and copy
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/routes/__root.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/lib/conversationSelection.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/conversationSelection.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/lib/conversationSelection.test.ts

### T-02 Verify native Edit menu with a trailing composer
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/lib/conversationSelection.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/conversationSelection.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/lib/conversationSelection.test.ts
