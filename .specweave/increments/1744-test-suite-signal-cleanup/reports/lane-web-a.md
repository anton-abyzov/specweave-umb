# Lane web-a: apps/web/src/components/{studio,settings,chat}

Audited commit `529580a60` of `anton-abyzov/specwithcode`. PR: https://github.com/anton-abyzov/specwithcode/pull/1467 , merged as `cf76635e9` (squash). Full `Checks` dispatch run 48420416337 green; PR gate 46 checks green.

| | Before | After |
|---|---|---|
| Test files | 604 | 564 |
| Static cases | 6,733 | 5,129 |
| Executed (inventory estimate) | 7,451 | 5,716 |

Executed counts from CI and wall seconds: not measured separately (inventory estimates only; see the CI run on the branch).

Applied deletes before the addendum re-check: copy-style 1,047, duplicate 342, trivial 165, exotic-edge 99, mock-mirror 95, each-row 82, one-off-fix 42, heuristic 6, source-grep 4, type-redundant 2, stale 2 (1,848 deletes remain applied after the 373 holds). By hand: 52 trim rows, 1 fold (`ThreadPlanReview` reviewSummary unit test), 2 fix rows (`documentReadability` no wall clock, `ProjectWorkspace.updateSend` fake timers). 10 keep-unsure rows.

Addendum re-check (December 9, 2026, four over-cut patterns): 373 of the 2,221 delete rows were moved out of the PR into `ledger/web-a/chunk-NN.addendum-hold.tsv` (original rows in `*.pre-addendum`). Held for the over-cut review: 334 rows in `ledger/web-a/chunk-NN.over-cut-review.tsv` (not applied; T-12 clears them).

Cross-check (10 readers, ~10% of deletes each): agreement 93-100% per group; 5 reversed rows were removed from the ledgers before applying (`useConversationFollow` resize, `settingsScopeAxis` unavailable scope, `BrowserLinkTargetSetting` reset, `UsageLimitRecoveryBanner` excluded row, `MachineColor` no nickname).

Gates: web typecheck gate passed (0 new diagnostics); `knip --include exports` listed nothing new under the lane paths; check-refs: 0 references, no emptied package; no shardWeights entry for deleted files. Not run locally: the full web suite (CI run dispatched).

Ledgers: `.specweave/increments/1744-test-suite-signal-cleanup/reports/ledger/web-a/` (chunk-01 to chunk-46, xcheck-group-*.md).

Missing coverage noted by readers (high-consequence UI gates): `AccessRequestCard` `acceptBlockedOn` gate (allow buttons disabled on a person-only tailnet) and the answer failure round trip. Appended to `missing-coverage.md`.

## Follow-up: cleared over-cut rows (PR #1497, `0c4ba6095`, December 9, 2026)

Both review passes cleared 474 held rows (`ledger/web-a/over-cut-cleared-AB.tsv`). Applied 470 delete rows with `apply.mjs`: 444 cases and 42 table rows removed, 9 test files deleted. Not applied: 3 `fold` rows (by hand only) and 1 each-row (`RelayedMessage` row 6, not in the table). The other 233 held rows stay held. Full `Checks` run 48455024097 and all 41 PR checks green.

Pass A's 10 applied-sample over-cut claims, checked with `git grep` over all test files on `origin/main`:

| # | Test | Surviving guard | Outcome |
|---|---|---|---|
| 1 | `BackgroundWorkStrip.dom` popover opens subagent thread | none (only Stop tests) | restored, trimmed to open + click |
| 2 | `ExpandedImagePreview` local video preview | none (L81 tests thumbnail only) | restored |
| 3 | `AcpRegistryIcon` single-flight and cache | none | restored (confirmed lost) |
| 4 | `AddDeviceDialog` build without Connect | `AddDeviceDialog.logic.test.ts:42` covers the plan only, not the rendered fallback text | restored |
| 5 | `ConnectAdminUsage` refresh keeps numbers | none (other files mock it) | restored |
| 6 | `SettingsScopeSentence` preview tab app window | `settingsPageScope.test.ts:51` covers options only, not the sentence or no machine picker | restored |
| 7 | `ProjectWorkspace` sources once for split replies | none | restored (in `ProjectWorkspace.render.test.tsx`) |
| 8 | `BoardPane.view` closes on Escape with replace | none | restored |
| 9 | `BoardPane.view` Enter/Space does not open card | none | restored, trimmed (groupBar part dropped) |
| 10 | `folderBrowser.logic` projectPlaces | `useProjectFolderChoice.test.ts:51` | not restored (claim false) |

9 of 10 restored. Local run of the 8 touched files: 48 tests pass.
