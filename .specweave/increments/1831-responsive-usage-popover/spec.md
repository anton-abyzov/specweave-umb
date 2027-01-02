# 1831 Responsive composer usage popover

## Problem

The composer's usage ring opens a 512px panel around a 352px summary. The hover fill stops 158px short of the inside edge. Limits by account has a similar 94px gap. A resize while open can move the panel beyond the window. On narrow screens a long machine name can overlap the provider and the reset status can be cut off.

## Scope

Cover the ring summary, both paths to Limits by account, and their placement in the web and desktop composer. Keep provider reads, account masking, commands and unrelated popup behavior unchanged.

## Acceptance Criteria

- [ ] AC-01: The summary and Limits by account fill their popup edge to edge. The summary footer highlights across the entire inner width.
- [ ] AC-02: Both views stay within 8px or more of each screen edge from 320px through desktop, including after a resize and when opening near the top. On short screens the bottom actions are reachable by scrolling.
- [ ] AC-03: Long machine and window names, reset states and percentages fit without overlap or horizontal scrolling, including with enlarged interface text. Unknown resets reserve no empty column.
- [ ] AC-04: The ring opens on the account summary at the top. Keyboard users can reach the account list, dismiss the popup and reopen the summary.

## Approach

Use the existing plain viewport for single-trigger content whose size changes in place. Keep the portal lifecycle and collision rules. Give each view its own preferred width inside the common window cap. Let the band reflow according to its available space and the compact account header wrap when needed. Use the real composer picker in an isolated headless fixture with synthetic provider snapshots. Compare measured bounds, footer coverage, keyboard focus and scrolling in both themes against the reproduction.

## Decisions

### Defaulted

- D-01: Preserve the existing summary and account widths of 22rem and 26rem. Keep the existing type, color and corner tokens.
- D-02: Scope the measuring change to the two picker popups. The list of models keeps its normal width.

## Tasks

### T-01 Fit usage and account details to the available space

- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ui/popover.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ProviderModelPicker.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelUsage.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/host-limits.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/subscriptions/EffectivenessSummary.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/chat/ProviderModelPicker.test.tsx src/components/chat/ProviderModelPicker.sharedUsage.test.tsx src/components/chat/ProviderModelPicker.usageTip.test.tsx src/components/chat/ModelUsage.test.tsx src/components/studio/shell/HostLimitsCompact.test.tsx src/components/usage/AccountHeader.test.tsx src/designTokens.guard.test.ts src/components/ui/pagePopups.test.tsx
