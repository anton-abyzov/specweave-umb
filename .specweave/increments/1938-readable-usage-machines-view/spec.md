# Readable Usage Machines view

## Problem

Settings > Models > Usage > Machines is hard to read. Anton flagged it on December 18, 2026.

**The accounts grid.** "Accounts by machine" squeezes about 10 providers into equal fixed columns (`table-fixed`), so text is cut off:
- masked addresses, plans, dollar amounts and token counts;
- provider names ("GitHub C…", "Grok Buil…");
- machine names ("swc-env-b6…").

**Below the grid:**
- The two legends and three toggle groups are hard to scan.
- Card headings and ranked labels are cut off.
- Table mode mixes cost rows and token rows with no unit.

**States that look the same:**
- "No use" and "no report" are easy to confuse.
- "no report" also covers five different reasons, including "still reading".
- While machines are still reading, the page says "No use in this period".
- When every machine fails, it says "No subscription use recorded".
- Nothing tells assistive tech that the view is loading.
- The refresh spinner tracks the limits read, not the machine reports.

**Units.** Cost is always an API-equivalent value, but the view never says it is not a charge. 

**Evidence.** The headless fixture `apps/web/tests/usage-machines-layout` uses invented data: 8 machines, 10 providers and long labels. On `main` it reports 1,757 problems in 4 scenes. They are listed in `~/.specwithcode/m4/evidence/1938-usage-machines/before/problems.txt`.

## Scope

**In:**
- The whole Machines section: machine status, the accounts view, controls, the subscription cards with their bar, days chart and breakdown, and table mode.
- Loading, refreshing, partial and failed states.

**Out:**
- Accounting maths. `usageMachineShare.ts`, `usageMachineShareView.ts`, `usageOutsideEstimate.ts` and their tests stay unchanged.
- The report contract.
- Other Usage sections.
- Server attribution of non-DeepSeek open models, which is 1932 T-03. Until then their use is reported under Claude, and this view shows what the report says.

## Acceptance Criteria

- [ ] AC-01: At widths 360, 768 and 1280 px and text at 100% and 200%, in light and dark, the fixture finds no cut-off text, no word split across lines, no text drawn over other text, and no page wider than the window. That covers masked identities, plans, provider and machine names, and values with units.
- [ ] AC-02: Machines can be compared per provider. Each machine that has the provider gets a row with its account, plan, sign-in state in words, how it is billed where the snapshot knows, and its use in the chosen measure, with a bar on one scale within that provider. Machines without the provider are named in one line.
- [ ] AC-03: Each machine has one state, shown in words in one machine list: reporting, reading, could not report, out of reach (last report …), needs an update, may not be read, or older version (totals only). "No use" appears only where a report covers the period and sums to zero.
- [ ] AC-04: Cost is labelled "API-equivalent cost". The view says once that it is not a charge. Table rows carry their unit. A subscription whose requests have no price says so.
- [ ] AC-05: Loading.
  - The first load shows skeletons shaped like the final rows and cards, under `aria-busy`.
  - Machines settle one by one.
  - A refresh keeps the loaded data, with a quiet `role="status"` "Updating" line.
  - An answer from an older round never replaces a newer one.
  - No zero, "no use" or "no use recorded" line appears before the machine that would report it has answered.
  - If every machine fails, the view names the failure and offers to try again.
  - With reduced motion the skeletons do not animate.
- [ ] AC-06: Accounting does not change. Filters, measure, period and the machine filter behave as before. In the fixture, each card's machine shares plus its estimate sum to 100%, and the accounts view's per-machine use equals the report's sums. Existing share and view tests pass unchanged.

## Approach

1. **Machine state** (`machineReadState.ts`, new). One pure function maps a `ShareMachineInput`, plus whether the machine is still reading, to `{ kind, words }`. The list, the accounts rows and the idle line all use it. Unit tests cover every state.
2. **Section** (`UsageMachinesSection.tsx`).
   - Each machine's read settles into the state map on its own.
   - A round counter drops stale answers.
   - The last complete answers stay while a refresh runs.
   - A retry button re-reads.
   - The measure, period and view state are lifted here, so the accounts view and the cards share one control row.
3. **Accounts view.** `MachineAccounts.tsx` replaces `MachineAccountGrid.tsx`, and `machineAccountGridModel.ts` gains requests and the billing kind.
   - The view is grouped by provider, with machine rows.
   - Rows are a CSS grid that stacks into one column in a narrow container.
   - Tooltip text becomes visible text, because the native title is not allowed.
4. **Cards and charts** (`UsageMachines.tsx`, `UsageMachinesCharts.tsx`, `usage-machines.css`):
   - one control row, with the measure label "API-equivalent cost" and a one-line note;
   - one key, listing only the kinds that are present;
   - wrapped headings and rank labels;
   - a note for unpriced requests;
   - table rows grouped by subscription, with a unit column.
5. **Skeletons** (`UsageMachinesSkeleton.tsx`, new): layout-matched placeholders, built from the shared `Skeleton` (`motion-safe` only).
6. **Fixture.** It renders the section's view component on invented data. Scenes: loaded, pending, partial, failed and refreshing. It also checks the share sums, the absence of false zeros and the reduced-motion behaviour.

**Rejected:**
- A horizontally scrolling grid hides comparisons off-screen.
- One card per machine makes it hard to compare one provider across machines.
- An estimated "actual charge" has no data behind it.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01: Group the accounts view by provider, one row per machine. It could instead be grouped by machine.
- D-02: Billing kind comes from the provider snapshot (`isPerTokenProvider`, open-model preset). Rows built only from a report say nothing about billing.
- D-03: One PR, with commits per task.

### Open
- none

## Tasks

### T-01 Machine state, progressive reads and loading states
- AC: AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/machineReadState.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/machineReadState.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/UsageMachinesSection.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/UsageMachinesSkeleton.tsx | Test: vp test run machineReadState; fixture scenes pending, partial, failed, refreshing

### T-02 Accounts by provider with machine rows
- AC: AC-01, AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/MachineAccounts.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/machineAccountGridModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/machineAccountGridModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/usage-machines.css | Test: vp test run machineAccountGridModel; fixture scene loaded at every width and text size

### T-03 Controls, cards, charts and table
- AC: AC-01, AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/UsageMachines.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/UsageMachinesCharts.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/machines/usage-machines.css | Test: fixture verify.mjs exits 0; vp test run src/components/usage

### T-04 Fixture, before and after evidence, review
- AC: AC-01..AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/usage-machines-layout/* | Test: node apps/web/tests/usage-machines-layout/verify.mjs <dir> exits 0; negative checks fail on main
