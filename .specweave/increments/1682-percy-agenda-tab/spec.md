# Percy Agenda: routines grouped by To check, Today, This week and Later

## Problem

The owner asked on December 5, 2026 whether Percy needs a board like the one projects have, for scheduled tasks, daily, weekly and monthly briefs, emails, and "verify". The answer, in `.specweave/reports/threads/2026-12-06-percy-agenda-instead-board-0537da-5cb01d.md`, was no board: the project Board is built from SpecWeave increments and is switched off for Percy, and a brief or an email has two moments, when it is due and whether it went wrong. He answered "Go ahead and do as recommended."

Today Percy's Routines tab is one flat list in the server's order (last edited first). A routine that failed, one that runs in an hour and one that runs next month look the same, so the tab does not answer "what is Percy doing for me today and this week, and what needs a look".

## Scope

In: on the personal assistant only, the Routines tab is named Agenda and groups the same routines into To check, Today, This week, and Later and repeats. Web app only. To check means failed, outcome unknown or overdue; there is no tick, no Done state and no "Add a task" yet.

Out: a "checked" mark per run, a list of past runs, tasks Percy adds from a chat (steps 2 and 3 of the report, each needs stored data); any contract, server, database or phone app change; translations (the pane is English-only today); the Routines tab of code projects, Project settings > Routines and Settings > Routines, which stay as they are.

## Acceptance Criteria

- [ ] AC-01: `routineAgenda` puts each routine in exactly one group by the rules in Approach, with `now` and the time zone pinned in tests: a failed enabled routine, a failed finished one-time routine, a deferred or retrying routine, a routine whose run outcome is unknown, and an enabled timed routine whose next run was due on an earlier day and is not running go to To check; a next run today (or due earlier today, or due on an earlier day and still running) or a last run today goes to Today, so the 08:00 briefing stays under Today after it ran; days +1 to +7 go to This week; day +8, manual, webhook, paused (also when its last run failed), finished one-time and unreadable next runs go to Later and repeats, unless they ran today.
- [ ] AC-02: Inside a group rows follow the defined order, empty groups are left out, no routines returns no groups, and the This week edge is right on March 14, 2027 and November 1, 2026 (clock changes in America/New_York).
- [ ] AC-03: On the personal assistant the tab reads "Agenda" and keeps id `sws-pane-tab-scheduled` and `aria-controls="sws-pane-scheduled"`; on any other project the tab still reads "Routines".
- [ ] AC-04: On the personal assistant the pane heading is "Agenda" and rows sit in `[data-agenda-group]` blocks in the order check, today, week, later, with no block for an empty group; when a linked copy shows a second "here" list, that list is grouped the same way and its rows act on this machine. Without `personal` (a code project's pane and Project settings > Routines) the heading is "Routines", there is no `[data-agenda-group]`, and rows sit in one flat list.
- [ ] AC-05: In the grouped view Run now, Pause or Enable and Thread act on the right routine and machine, a routine without a thread shows no Thread button, and the template picker and quick form still save a routine.
- [ ] AC-06: When Run now ends with an unknown outcome the row moves to To check with its "I checked the previous run" notice, and keyboard focus stays on that row's button; the same holds when Pause moves a row to another group.
- [ ] AC-07: On the personal assistant a routine with both a next run and a last run shows "Next" and "Last ran"; on other projects it shows "Next" only, as today.
- [ ] AC-08: The headless fixture check opens the Agenda tab on `?personal&routines`, finds the group labels "This week" then "Later and repeats", saves desktop (1440px) and phone (390px, no sideways scroll) screenshots, and logs no page errors.

## Approach

All paths are in `repositories/anton-abyzov/specwithcode`.

1. `apps/web/src/studio/routinePresentation.ts`: export `calendarDay` and lift the inner day-offset helper to an exported `calendarDayOffset`. `routineState` and `routineRunTimeLabel` keep their output; Settings > Routines uses them.
2. `apps/web/src/studio/routineAgenda.ts` (new, pure) and its test. `routineAgenda(tasks, { now?, timeZone?, unknownTaskId? })` returns the non-empty groups in fixed order. Option and input types list `| undefined` (the repository compiles with `exactOptionalPropertyTypes`). Days are compared as calendar days in the reader's zone, never as 24-hour spans. TIMED means the schedule is `once`, `fixed_time`, `monthly` or `interval`. First matching rule wins:
   - **To check**: the routine is `unknownTaskId`; or `routineState(task).tone === "failed"` (enabled and failed, or a finished one-time routine that failed; a deferred or retrying routine is recorded as failed and lands here with its "Trying again at" text); or it is enabled, TIMED, not running, and its next run was due on an earlier calendar day.
   - **Today**: enabled, TIMED, next run on today's calendar day; or due on an earlier day and `lastRunStatus === "running"`; or `lastRunAt` on today's calendar day, whatever the schedule or enabled state (a briefing that ran at 08:00, a one-time task that ran this morning, a manual run).
   - **This week**: enabled, TIMED, next run on calendar day today+1 to today+7.
   - **Later and repeats**: everything else.
   - Order. To check: the unknown-outcome row, then last run newest first, then title, then id. Today: rows still to run by next run soonest first, then rows that ran today by last run newest first, then title, id. This week: next run soonest first, then title, id. Later: enabled dated rows by next run, then the rest by title, id.
3. `apps/web/src/studio/projectPaneModel.ts`: `projectPaneTabLabel(tab, personal?)` returns "Agenda" for `scheduled` on a personal project. Tab ids and the label map do not change. No rule is added to `assistantTerms`, whose replacements also reach settings, the palette and notifications.
4. `apps/web/src/components/studio/shell/ProjectPaneBar.tsx`: the tab label comes from `projectPaneTabLabel`.
5. `apps/web/src/components/studio/ProjectRoutines.tsx`, only when `personal`: heading "Agenda"; the main list and the "here" list (shown on a linked copy whose coordinator rests, `routineRunner.ts`) each render one labelled block per group through the existing `rows()` closure with their own target, so every row keeps its actions and its machine; rows show "Last ran" beside "Next"; after an action moves a row to another group, focus returns to that row's button. The empty state, the template picker and the quick form are untouched.
6. Fixture checks in `apps/web/tests/project-workspace/`: relative dates in `routines-fixture.ts`, the Agenda tab name and group labels in `routines-check.mjs` and `routines-layout-check.mjs`, the README lines that describe them.

Rejected: reusing the project Board (increment cards, CLI drops, off for Percy); a rename through `assistantTerms` (changes wording outside the tab); sending every failed routine to To check (a paused routine is how a person silences a broken one, and nothing would ever clear it).

Risks: `ProjectWorkspaceSurface.tsx` and `panes.css` are already over the 1,500-line rule, so this adds nothing to either (existing `.sws-routines-group` and `.sws-routines-summary` styles are reused). Increment 1681 edits `ProjectWorkspaceSurface.tsx` at the same time; this one does not touch it. Component tests must not depend on the test machine's time zone: pin the clock to 18:00 UTC and use offsets of minutes, +3 days and +30 days.

## Decisions

### Asked
- D-01 Build the recommendation of the December 6 report → "Go ahead and do as recommended." (received in this thread, December 6, 2026). Read as step 1, the web-only Agenda; steps 2 and 3 need stored data and their own increments.
### Defaulted (change any before sw-do)
- D-02 A paused routine whose last run failed sits in Later and repeats, not To check → default (reversible).
- D-03 An enabled routine whose run was due on an earlier day and did not start sits in To check → default (reversible).
- D-04 "This week" is the 7 calendar days after today, not the calendar week → default (reversible).
- D-05 The tab is named Agenda only on the personal assistant; Project settings > Routines keeps its name → default (reversible).
### Open
- none

## Closing notes, December 28, 2026

No acceptance criterion was dropped or accepted without proof. AC-08 passed on app `main` at `4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1` only with a temporary one-line stub in the test mock, because the shared fixture page no longer renders without it (`reports/closing/fixture-check.md`).

Moved to `2103-project-page-fixture-checks`: the missing mock export, and `routines-layout-check.mjs`, which T-04 also names and which fails on a code project's Routines row. Until then the Agenda's own assertions in that second check are not verified on current `main`.

## Tasks

### T-01 Agenda grouping rules
- AC: AC-01, AC-02 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/studio/routineAgenda.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/routineAgenda.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/routinePresentation.ts] | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/studio/routineAgenda.test.ts src/studio/routinePresentation.test.ts

### T-02 Agenda tab name on the personal assistant
- AC: AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectPaneModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectPaneModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectPaneBar.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectPaneBar.test.tsx] | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/studio/projectPaneModel.test.ts src/components/studio/shell/ProjectPaneBar.test.tsx

### T-03 Grouped pane with working actions and focus
- AC: AC-04, AC-05, AC-06, AC-07 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectRoutines.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectRoutines.test.tsx] | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/ProjectRoutines.test.tsx src/components/studio/ProjectWorkspace.test.tsx

### T-04 Fixture checks and screenshots
- AC: AC-08 | Files: [repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/routines-fixture.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/routines-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/routines-layout-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/README.md] | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp build && { node tests/project-workspace/serve.mjs & SERVE_PID=$!; sleep 5; PROJECT_UI_OUTPUT="$PWD/../../../../../.specweave/increments/1682-percy-agenda-tab/reports" node tests/project-workspace/routines-check.mjs && node tests/project-workspace/routines-layout-check.mjs; rc=$?; kill $SERVE_PID; exit $rc; }
