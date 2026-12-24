# Header chips never overlap on any OS

## Problem

On Windows (photo `IMG_1164.HEIC`, December 22, 2026) an open thread's header painted the subagents chip (bot glyph and "24") on top of the Models, reviews and skills button (sparkles and "57"). The same overlap reproduces headless on macOS and Linux at narrow panes.

Cause: `.sws-thread-head-text` holds the title, the clipped chip row, the handoff badge and the subagents chip (`flex: none`). Its `min-width` is a fixed title floor (`min(9rem, 34cqi)`, 0 under a 360px container) and it does not clip. When the box gets narrower than its unshrinkable children, they spill right over the next controls. Windows hits it at wider panes because the window buttons take about 150px of the row (`.wco` padding).

The controls after the title (Skills, Artifacts, Replies, Resolve, actions, Expand, Close) also cannot all fit a 280px thread pane once the Windows inset is taken, so making the box content-sized alone pushes Close under the window buttons.

## Scope

In: the project thread header (`ProjectThreadHeader`) on Windows, macOS and Linux, light and dark, every container width down to the 280px pane minimum; the action menu items for controls that fold. Out: other headers (coordinator top bar, chat view header), the subagent peek's own header (checked, not changed unless it overlaps).

## Acceptance Criteria

- [x] AC-01: At every header width from 280px to 1200px, with a long title, 24+ subagents and a skills count, no two header controls overlap and none leaves the header's content box, with the Windows window-button inset, the macOS traffic-light inset and none (Linux), in light and dark.
- [x] AC-02: The title box is never narrower than its unshrinkable children (model chip floor, handoff badge, subagents chip): the title text gives way to an ellipsis instead.
- [x] AC-03: When the row is too narrow, Skills, Artifacts and Replies fold into the Thread actions menu, with readable labels; choosing one opens its popover near the action menu. Resolve folds the same way at the narrowest tier, and the subagents chip folds last.
- [x] AC-04: Headless before/after screenshots for Windows, macOS and Linux modes are saved in the increment's `reports/` folder.

## Approach

- As built (after review round 1): fold levels are measured, not fixed widths. `headerFold.ts` steps `data-fold` 0 to 4 until every header control ends inside the content box (and a cut title keeps 32px); Resolve only hides since the action menu has it; the handoff badge folds at level 3. Merged in PR #1960 (`b6027949`).
- `apps/web/src/components/studio/shell/shell.css`: title box `min-width: auto` with the title contributing 0 (`width: 0; flex: 0 1 max-content`), so it is sized by its fixed children; container-query fold tiers on `.sws-thread-head` (content box, so the Windows inset counts): at 480px or less Skills, Artifacts, Replies and Resolve fold; at 220px or less the chip row and subagents chip fold.
- Folded popover triggers stay laid out (`position: absolute`, `visibility: hidden`) next to the action menu, so a programmatic click anchors their popover there. Resolve folds with `display: none` like Expand.
- `ProjectThreadHeader.tsx`: wrap the folding controls in `data-fold-label` spans; `foldedHeaderControls` also reads hidden (`visibility`) slots and prefers `data-fold-label`.
- Rejected: clipping the title box (makes subagents unreachable); JS width measurement (CSS container queries already drive the other tiers).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Fold order Skills/Artifacts/Replies/Resolve first, then chip row and subagents chip (reversible).
### Open
- none

## Tasks

### T-01 Title box sized by its controls, fold tiers and menu items
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/shell.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/headerFold.ts, repositories/anton-abyzov/specwithcode/apps/web/src/contextMenuFallback.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectThreadHeader.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectThreadHeader.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/shell/ProjectThreadHeader.test.tsx

### T-02 Headless overlap check across OS modes and evidence
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/header-overlap-check.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mocks.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/README.md | Test: node apps/web/tests/project-workspace/header-overlap-check.mjs
