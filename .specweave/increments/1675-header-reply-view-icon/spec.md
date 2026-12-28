# Thread header reply and view control is one icon

## Problem

Every thread header carries a chip that reads "Concise · Folded steps" next to the settings gear. On December 5, 2026 the owner sent a screenshot of it and asked whether the header needs a name that long: "maybe we could just keep it concise, and when you hover over it, it explains what it is. When you click, you see other options."

The chip joins two unrelated settings with a dot and explains neither:

- "Concise" is the project's response style, which is what agents are told (Concise or Detailed).
- "Folded steps" is how much of the work this conversation shows (Results only, Folded steps, Everything). The first level's internal name is also "concise", which is why a one-word chip was tried on November 19 (app PR #735) and widened again a day later: one word could not say which setting it named.

It is one component, `apps/web/src/components/chat/TimelineDetailMenu.tsx`, rendered in three headers:

- the worker thread panel (`apps/web/src/components/studio/shell/ProjectThreadHeader.tsx`),
- the coordinator's top bar (`apps/web/src/components/studio/ProjectWorkspaceSurface.tsx`),
- the chat header (`apps/web/src/components/chat/ChatHeader.tsx`), which serves chats, Percy and a thread opened on its own route.

The label costs about 150 px in a row that already folds the thread title, and two pairs of container rules in `shell.css` exist only to hide it piece by piece as the row narrows.

## Scope

In: the trigger of `TimelineDetailMenu` in all three headers, its tooltip, its tests, the `apps/web/tests/reply-chip` headless fixture, and the CSS that folded the label.

Out: the menu's options and where each choice is saved, the keyboard shortcut, the Settings rows for both settings, and the names of the levels.

## Acceptance Criteria

- [ ] AC-01: In the worker thread header, the coordinator top bar and the chat header the control shows an icon and no text at any width, and in the project headers it is the same size as the icon buttons beside it.
- [ ] AC-02: Hovering or focusing it shows, for a thread in a project, "Agent replies in this project" with the current style and that style's one-line description, then "Conversation shows" with the current level and its description; without a project only the second block shows.
- [ ] AC-03: The tooltip says "Applies to: This thread" when the thread has its own level, says the project's checkouts use different styles when they disagree, and ends with the shortcut for the next level when one is bound.
- [ ] AC-04: Clicking it opens the same menu as before, with the same groups and choices, and each choice saves where it did.
- [ ] AC-05: The button's accessible name still states both values ("Agent replies: Concise. Show: Folded steps"), and a thread with its own level still shows the button in its on state.
- [ ] AC-06: The label-folding container rules for this control are gone from `shell.css`, and the headless fixture asserts no label, a square trigger, no overflow at 900 px and 560 px in light and dark, and the tooltip text.

## Approach

1. `TimelineDetailMenu.tsx`: drop the label span. The project appearance becomes a plain `sws-icon-button` (no width override); the chat appearance becomes `Button size="icon-xs"`. The tooltip body becomes two small blocks built from phrases the menu already uses ("Agent replies in this project", "Conversation shows", "Applies to", "This thread", "Next level") plus the existing label and description tables, so no new translated phrase is needed apart from the mixed-styles sentence.
2. `shell.css`: remove the four `[data-timeline-detail-replies]` and `[data-timeline-detail-label]` container rules and the comment that describes the folding order.
3. Tests: `TimelineDetailMenu.test.tsx` asserts no text in the trigger and the tooltip content; `apps/web/tests/reply-chip/verify.mjs` checks the new contract and writes the screenshots.

Rejected: moving the control into project settings only. The view level is per conversation, has a shortcut and is changed while reading; the response style already has its Settings row. Rejected: a one-word label. It was tried in PR #735 and cannot say which of the two settings it names.

Risk: an icon alone does not show the current values at a glance. The tooltip and the accessible name do, and the on state still marks a thread with its own level.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Icon only in every header, with a tooltip that explains both settings and their current values; click opens the unchanged menu. (Owner's own suggestion, December 5, 2026.)
- D-02: The control stays in the header; it does not move into project settings.
- D-03: The icons stay as they are: the message icon when the thread has a project (replies and view), the list icon when it has none (view only).
- D-04: No release request; the app's release cadence picks the change up.
### Open
- none

## Tasks

### T-01 Icon-only trigger with an explaining tooltip
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/TimelineDetailMenu.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/TimelineDetailMenu.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/chat/TimelineDetailMenu.test.tsx src/i18n

### T-02 Remove the label-folding rules and update the headless fixture
- AC: AC-01, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/shell.css, repositories/anton-abyzov/specwithcode/apps/web/tests/reply-chip/verify.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/reply-chip/main.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp build --config apps/web/tests/reply-chip/vite.config.ts && node apps/web/tests/reply-chip/verify.mjs

### T-03 Review, merge, close
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: .specweave/increments/1675-header-reply-view-icon/reports | Test: green CI on the app pull request head, adversarial review on Gemini 4 Neon
