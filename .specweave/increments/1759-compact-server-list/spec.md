# Compact MCP server list

## Problem

Anton, December 10, 2026, on M5 in Project settings > Environment > "Your servers on Anton M5MAX PROLED": "It's a long, scrollable list. It should be improved, maybe with some kind of a collapse panel or whatever is the best solution."

Each server is a card of four or five lines: name and an Added chip, the kind ("Web address"), an AI tool chip and "Codex: from the X plugin". About 180 px a server at 1000 px wide, so five servers fill the screen. Most of his servers come from Codex plugins, which SpecWithCode cannot edit, and they push his own editable servers down the list. A 17-server fixture like his machine measures 1,812 px tall (`reports/before-light-1000-full.png`).

## Scope

In: the server list in `ServerList.tsx`: denser rows, groups by source with collapsible headers, an All / Added / Off filter beside the search, phrases in all 8 languages, component tests, a headless before/after fixture.

Out: the "Compare by AI tool" matrix, the add flow, the account connectors group, server-side scans.

## Acceptance Criteria

- [ ] AC-01: Each server is one compact row: name, an Off or This project chip when it applies, its AI tool chips and the Turn off / Turn on / Remove buttons on the first line; kind, origin and "Turn it on in {tool}" on one muted second line. The always-on "Added" chip is gone.
- [ ] AC-02: Rows are grouped by source: Added by you (any entry SpecWithCode edits), This project, From plugins, Only in other folders, in that order. A header shows only when more than one group is present; it is a button with `aria-expanded`, the group name and its count.
- [ ] AC-03: When the list is longer than 8 servers and has servers of the owner's own, the plugin and other-folder groups start collapsed, and the collapsed header previews the first server names. Every group starts open otherwise.
- [ ] AC-04: Beside the search, an All / Added / Off filter (buttons with `aria-pressed` and counts) narrows the list. A search or a filter other than All opens every group that has a match. Search, "Compare by AI tool" and "Refresh configurations" keep working as before.
- [ ] AC-05: The 17-server fixture at 1000 px is at least 40% shorter than before, with no sideways scroll at 390 px, light and dark; before/after screenshots are in `reports/`.

## Approach

`serverRows.ts` gains `serverRowGroup(row)` and `filterServerRowsByState`. `ServerList.tsx` renders grouped compact rows with local open/closed state per group and the state filter. CSS stays in Tailwind classes plus `connections.css`. New phrases go in a `phrases/serverList/` sub-catalog for all 8 languages. Rejected: an inner max-height scroller (the settings modal already scrolls) and per-row expand panels (hide the actions, add a click per server).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Plugin and other-folder groups start collapsed on long lists, because SpecWithCode cannot edit them and they bury the owner's own servers → default (reversible).
### Open
- none

## Tasks

### T-01 Grouped compact server list with state filter
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/ServerList.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/serverRows.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/serverRows.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/connections/NativeConnectionsPanel.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ | Test: `pnpm --filter @specweave-studio/web exec vp test run src/components/connections src/i18n`

### T-02 Headless before/after evidence
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/server-list-view/, .specweave/increments/1759-compact-server-list/reports/ | Test: `node apps/web/tests/server-list-view/verify.mjs <reports>` after building the fixture
