# Report cards stay readable at every thread pane width and on phones

## Problem

On M4 (screenshot December 22, 2026) an inline report card in a right-side thread pane showed its title one character per line, down the whole card, beside the four header buttons (Share, Install as app, Pin to side panel, Open report).

Cause: `.html-report-card-head` is one flex row. The title block is `min-w-0 flex-1` with `overflow-wrap: anywhere`; the button group is `shrink-0` and cannot wrap. When the card is narrower than icon + buttons, the title takes all the shrinkage and breaks after every character. The only relief is `@media (max-width: 480px)`, which reads the window, not the card: a thread pane can be 300px wide inside a 1600px window, so the rule never fires. On a phone the rule fires but the button group still cannot wrap, so buttons are clipped by the card's `overflow: hidden`.

## Scope

In: the report card and stage (Play) card headers in `HtmlRenderFrame` on the web app, at every card width from 240px up, in desktop panes and phone viewports, light and dark; a headless layout check with screenshots; an audit of the other report and artifact card surfaces (web, mobile, iOS, Android), fixing any with the same defect. Out: the report reader, the page inside the card, redesigning the buttons.

## Acceptance Criteria

- [ ] AC-01: At card widths 240px to 960px inside a wide window, the report title is never narrower than 120px while any header button is on its row; it wraps to at most 2 lines and ends in an ellipsis, with the full title in a tooltip.
- [ ] AC-02: At the same widths, and in 320px, 375px and 430px phone viewports, every header button lies inside the card, none overlap, and the header does not scroll sideways; buttons that do not fit beside the title move below it and wrap onto further rows.
- [ ] AC-03: The layout follows the card's own width, not the window's: a pane of the same width lays out identically in an 800px and a 1600px window, and no header rule reads the window's width.
- [ ] AC-04: A headless check asserts AC-01 to AC-03 for the report card (four buttons), the stage card and an earlier-version card, in light and dark, fails on the code before the fix, and saves before and after screenshots in `reports/`.
- [ ] AC-05: The other surfaces that show report or artifact cards (web timeline report card, thread artifacts, project artifacts, pinned page tab, mobile app feed, iOS, Android) are audited and the result recorded in `reports/audit.md`; any with the same defect is fixed here.

## Approach

- `apps/web/src/index.css`: the header wraps (`flex-wrap`); icon and title form one block with a real floor (`.html-report-card-main`, `flex: 1 1 15rem`) so the buttons drop below it before it is squeezed; the action group (`.html-report-card-actions`) wraps, loses `shrink-0`, sits at the end beside the title and at the start below it; the title clamps to 2 lines. The header's `@media (max-width: 480px)` rules go. No `container-type` on the card: it would add layout containment around the card's dialogs for a padding tweak, and wrapping needs no query.
- `HtmlRenderFrame.tsx`: both headers use `.html-report-card-main` and `.html-report-card-actions`; the title sits in the app Tooltip (the lint rule refuses a native `title=`).
- Wrapping, not a pixel breakpoint, is the mechanism: the button count is 1, 3 or 4 and the labels are translated, so no fixed width knows when they fit.
- `apps/web/tests/report-card-layout/`: a fixture that mounts the real `HtmlRenderFrame` in a resizable wrapper, and `verify.mjs`, which measures rectangles in headless Chromium and takes screenshots.
- Rejected: icon-only buttons when narrow (labels are the affordance; wrapping keeps them); JS width measurement (CSS does it).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Buttons keep their labels and wrap below the title when narrow, rather than folding into a menu (reversible).
- D-02: Long titles clamp at 2 lines with a tooltip (reversible).
### Open
- none

## Tasks

### T-01 Headless layout fixture and check for the report card
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/report-card-layout/index.html, repositories/anton-abyzov/specwithcode/apps/web/tests/report-card-layout/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/report-card-layout/fixture.css, repositories/anton-abyzov/specwithcode/apps/web/tests/report-card-layout/vite.config.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/report-card-layout/verify.mjs | Test: node apps/web/tests/report-card-layout/verify.mjs (fails before the fix)

### T-02 Header wraps by its own width; title floor and clamp
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/index.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/HtmlRenderFrame.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/HtmlRenderFrame.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/chat/HtmlRenderFrame.test.tsx && node apps/web/tests/report-card-layout/verify.mjs

### T-03 Audit the other card surfaces and save evidence
- AC: AC-04, AC-05 | Files: .specweave/increments/1994-report-card-narrow-panes/reports/audit.md | Test: ls .specweave/increments/1994-report-card-narrow-panes/reports/*.png
