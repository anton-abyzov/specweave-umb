# Fix blank thread openings in main and split panes

## Problem

A running thread in a split pane can show just two navigation controls over a blank viewport. Readers cannot tell whether messages have loaded.

## Scope

Shared web timeline, initial positioning and history controls in both panes. Leave storage, server pagination and release scheduling unchanged.

## Acceptance Criteria

- [ ] AC-01: A populated page opens on real rows at both widths, including delayed hydration and a missing saved anchor. Keep valid reading positions and citation targets.
- [ ] AC-02: Cold loads have visible feedback. History and latest actions reflect available content and preserve reading intent.
- [ ] AC-03: Focused tests, web build, headless before and after evidence, independent review and required CI pass before merge.

## Approach

Exercise LegendList with delayed and paginated data. Inspect restoration and the first visible layout in MessagesTimeline. Reuse the existing switch cache, correct positioning at the shared boundary and gate navigation in ChatView. Verify reader control after opening.

## Decisions

Default to the newest available page when a saved row no longer exists. Avoid a second transcript cache.

## Tasks

### T-01 Repair thread opening and navigation
- AC: AC-01, AC-02 | Files: apps/web/src/components/chat/MessagesTimeline.tsx, apps/web/src/components/chat/MessagesTimeline.test.tsx, apps/web/src/components/chat/timelineScrollAnchoring.ts, apps/web/src/components/ChatView.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/chat/MessagesTimeline.test.tsx

### T-02 Verify both layouts and integration
- AC: AC-03 | Files: reports/verification.md | Test: cd apps/web && node ../../node_modules/vite-plus/bin/vp build
