# 1920 Align waiting messages and pending questions

## Problem

A waiting note spans the coordinator pane while messages and the composer are centered. Long answer choices can push both the question and options into the neighboring pane.

## Scope

Align the coordinator note, keep text and controls usable on narrow screens, contain pending questions and check the independent mobile implementations. Preserve decision handling, chat placement and dismissal semantics.

## Acceptance Criteria

- [ ] AC-01: The waiting note matches both composer edges on desktop, split panes and phone widths.
- [ ] AC-02: Show more, Show less and Dismiss remain operable and long text stays inside the note.
- [ ] AC-03: A long option and compact descriptions stay within the coordinator question card. Check native mobile paths for the same defect.

## Approach

Use the same column sizing for the note and composer. Restrict the form flex rule to exclude question banners. Let narrow notes wrap actions below text. Exercise the real components and compiled styles in the existing headless question fixture.

## Decisions

Keep native layouts unchanged if they already constrain the prompt and do not use the web banner. Use synthetic text in all evidence.

## Tasks

### T-01 Align the coordinator column and adapt the shared note
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ComposerPendingUserInputPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/shell.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectWorkspace.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ThreadBlockerNote.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/question-card-clicks/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/question-card-clicks/verify.mjs | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp build --config apps/web/tests/question-card-clicks/vite.config.ts && node apps/web/tests/question-card-clicks/verify.mjs
