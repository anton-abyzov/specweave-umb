# 1709 closure audit, December 28, 2026

**Result:** open. Seven of the eight current criteria are met in code; AC-11 has two gaps, and a review is still needed. Code read at app `main` `377464c15` by one auditor and a second agent that tried to refute each finding. AC-01, AC-02 and AC-05 were superseded or merged; `spec.md` records how.

| Criterion | Result | Evidence |
|---|---|---|
| AC-03 | Met in code, no test | `SettingsSidebarNav.tsx:174,493-501`, `SettingsAreaTabs.tsx:74` |
| AC-04 | Met | `settings.model-usage.tsx:13-35`, `UsageProviderSettings.test.tsx:316-336` |
| AC-06 | Met in code, partly tested | `SortableOrderList.tsx:82-295`, `sortableOrder.logic.test.ts:17-45` |
| AC-07 | Met | `ModelTracksSettings.tsx:549-639,734-751`, `ModelTracksSettings.reorder.test.tsx:147-158` |
| AC-08 | Met | `settingsSearch.ts:193-203`, `ModelSettingsPanel.tsx:73-81` |
| AC-09 | Met in code, redirects untested | `settings.model-defaults.tsx:16-20`, `settings.agents.tsx:7-47`, `settings.model-overview.tsx:4-11` |
| AC-10 | Met | `MachineDifferenceNote.tsx:52-148`, `MachineDifferenceNote.test.tsx:86-125` |
| AC-11 | Gap | `settings.model-usage.tsx:23-24` |

## Gaps

**AC-11, translation.** "Reconnect … to see its usage." and "Connect an environment to see its usage." skip translation and are in no catalog, so they show in English in every language. PR #1406 added them.

**AC-11, lint.** The criterion says web lint passes. It does not. Lint over the files and folders of 1558 and 1709 at `377464c15` found 66 errors and 249 warnings. By `git blame`, none of the 66 errors is on a line written by 1558 or 1709; they come from other work, some older than both. The full lint run was killed for lack of memory (exit 137), so the rest of the app was not checked.

## Limits

- Drag, the row menu, the move message and Undo have no test. PR #1467 later removed the tests that named the AI group order, the offline-machine line and the "This machine only" switch. They passed at `e45938d18`.
- No review report for PR #1406 or #1414 is in the repository.
- Verify: every command passes, using green CI at `377464c15`. It fails only on open criteria; each shows as open because T-02, the review task, covers them all.
- No lint receipt from December 8 was found on linux-mini, and CI does not run the full lint. M5's receipts could not be read.
