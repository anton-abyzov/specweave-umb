# Keep project Usage readable while scrolling

## Problem

In Project settings > Usage, scrolling can move the title and Close out of view. The pane ends above the bottom of the dialog. Reset explanations and account labels are cut off, and project totals load with little feedback.

## Scope

The web project dialog, full machine limit rows and recorded project usage. Keep the existing reporting source, masking, filters, compact picker and billing behavior.

## Acceptance Criteria

- [ ] AC-01: The heading, close control and navigation stay accessible through the end of the report. The body fills its available height, and switching sections opens the new section at the top.
- [ ] AC-02: Multiple machine names, shared accounts, masked identities, plans and blocked reset explanations remain legible at desktop and narrow widths, short heights and larger interface sizes. Project usage has a clear section break.
- [ ] AC-03: Initial loading has accessible, reduced-motion-aware placeholders. The report replaces them on arrival. Refresh keeps prior data visible and prevents duplicate requests.
- [ ] AC-04: A successful empty response is distinct from a read failure. A failed read offers retry and distinguishes retained results from fresh ones.

## Approach

Exercise the production dialog with the project workspace fixture. Constrain the scrollable pane, adapt full limits to their actual allocated width, and use the existing query's pending, failure and data states for feedback. Save measurements and scrolled screenshots with the verification report.

## Decisions

### Defaulted

- Keep the existing section order and separate controls for countdowns and recorded usage. Use synthetic readings and a controlled delay to test the transition without contacting providers.

## Tasks

### T-01 Reproduce and guard project Usage in the dialog

- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/serve.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/remote-workers-fixture.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/usage-dialog-fixture.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/usage-dialog-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/README.md, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectUsage.test.tsx | Test: node --check repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/usage-dialog-check.mjs

### T-02 Contain scrolling, reflow limits and handle report states

- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectUsage.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectSettingsDialog.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/HostLimits.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/host-limits.css | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/ProjectUsage.test.tsx src/components/studio/ProjectWorkspaceSettings.test.tsx src/designTokens.guard.test.ts

### T-03 Keep daily token scale labels readable in the scrolled report

- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectSettingsDialog.css, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/usage-dialog-check.mjs | Test: node --check repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/usage-dialog-check.mjs

### T-04 Guard pooled limits, report transitions and both dialog layers

- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectUsage.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectUsage.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectSettingsDialog.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectUsage.css, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/usage-dialog-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/usage-dialog-fixture.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/README.md | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/ProjectUsage.test.tsx src/components/studio/ProjectWorkspaceSettings.test.tsx src/designTokens.guard.test.ts

### T-05 Respect dialog and selector spacing at enlarged text

- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/HostLimits.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/ProjectUsage.test.tsx src/components/studio/ProjectWorkspaceSettings.test.tsx src/designTokens.guard.test.ts

### T-06 Align the standalone Usage check with the current provider names

- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/usage-tab-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/serve.mjs | Test: node --check repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/usage-tab-check.mjs && node --check repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/serve.mjs
