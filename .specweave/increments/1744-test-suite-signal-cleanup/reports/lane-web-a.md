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
