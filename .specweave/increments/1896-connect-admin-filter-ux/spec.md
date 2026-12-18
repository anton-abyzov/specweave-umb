# Easier Accounts filtering in Connect admin

## Problem

In Settings > Machines > Connect admin > Accounts, every filter sits behind "Add filter": the common questions (2 or more machines, active in the last 7 days, founders, has a phone, new) each take 3 to 4 clicks and typing. With nothing set, the row shows only "Filters" and "Add filter", so the owner cannot see what can be narrowed. Keyboard use has gaps: removing a chip or clearing filters drops focus to the page body, the field list announces buttons as list items, a chip's editor opens away from the chip, the match count unmounts on every reload, the empty result has no way out, and Escape in the search box leaves Settings. The owner asked on December 16, 2026 for an easy, good UI/UX filter (screenshot in the coordinator thread).

## Scope

In: always-visible quick filters for the 5 common questions; active filters visible (pressed quick filters, chips for custom values); one-click removal and Clear filters (also in the empty state); keyboard and screen-reader fixes listed above; headless checks with synthetic accounts and screenshots. Out: relay or API changes, URL format changes, debounced search, a new sort control.

## Acceptance Criteria

- [ ] AC-01: Five quick filters show at all times as one toggle group: "2+ machines" (`machines=2-`), "Active last 7 days" (`seen=7d`), "Founders only" (`founder=yes`), "Has a phone" (`phones=1-`), "Joined last 7 days" (`joined=7d`). One click applies or removes each; they combine with each other, with advanced filters and with sort; the URL keeps them.
- [ ] AC-02: A pressed quick filter shows as pressed (check icon, `aria-pressed`) and is not repeated as a chip; any other value shows as a removable chip. "Clear filters" shows whenever a filter is on, and an empty filtered result offers "Clear filters" too.
- [ ] AC-03: Every advanced filter stays: ranges, founder number, plan, machine limit, date ranges, sort and direction.
- [ ] AC-04: Keyboard: the quick filters are one Tab stop with arrow keys; removing a chip moves focus to the next chip, the previous one or "Add filter"; Clear filters focuses the first quick filter; a chip's editor opens under the chip, focuses its first input and returns focus to the chip on Escape; the editor has Back; Escape in the search box clears it (or blurs) and does not leave Settings.
- [ ] AC-05: The match count stays mounted as a polite live region, keeps the last number while loading (`aria-busy`), and the Sort control does not move.
- [ ] AC-06: Search text never goes into the URL; a quick filter click with a search on runs exactly one search; typing runs none.
- [ ] AC-07: Verified headless with synthetic accounts at 390, 700 and 1100 px, light and dark, with no horizontal scroll; screenshots in `reports/`.

## Approach

Base design: one-click quick filters (`ToggleGroup multiple`, precedent `ProjectSkillsSettings.tsx`), with keyboard grafts from a three-design panel (scores and rejected ideas in `reports/design-panel.md`). Logic: `QUICK_FILTERS`, `quickFiltersOn`, `withQuickFilters` in `ConnectAdminFilters.logic.ts`; components in `ConnectAdminFilters.tsx`; empty state and Escape in `ConnectAdminSettings.tsx`; 4 new phrases in the 8 `connectAdminFilters` catalogs. The headless harness lives in the scratch worktree only (1744 removed unrun harnesses from the repo) and is copied to `reports/harness/`.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Search stays submit-only (Enter or Search); no debounce, since each search asks Clerk → default.
- D-02 A quick filter replaces a custom value of the same field (pressing "2+ machines" over `machines=3-`) → default; the change is visible.
- D-03 "Show all" keeps its label; it clears the search only, filters stay, now visible as pressed toggles → default.
### Open
- none

## Tasks

### T-01 Quick filter logic
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ConnectAdminFilters.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ConnectAdminFilters.logic.test.ts | Test: `pnpm --filter @specweave-studio/web exec vp test run src/components/settings/ConnectAdminFilters.logic.test.ts`

### T-02 Filters row, popover and focus
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ConnectAdminFilters.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ConnectAdminFilters.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/connectAdminFilters/ | Test: `pnpm --filter @specweave-studio/web exec vp test run src/components/settings/ConnectAdmin src/i18n`

### T-03 Accounts section: empty state, Escape, loading count
- AC: AC-02, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ConnectAdminSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ConnectAdminSettings.test.tsx | Test: `pnpm --filter @specweave-studio/web exec vp test run src/components/settings/ConnectAdmin`

### T-04 Headless check with synthetic accounts
- AC: AC-04, AC-07 | Files: .specweave/increments/1896-connect-admin-filter-ux/reports/ | Test: `node verify.mjs` in the harness, headless Chrome, exit 0

### T-05 Review, merge
- AC: AC-01..AC-07 | Files: .specweave/increments/1896-connect-admin-filter-ux/reports/ | Test: Gemini 4 Neon review `Verdict: ship`; required CI green; PR merged
