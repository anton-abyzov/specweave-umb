# Lane web-b report (increment 1744 T-10)

Scope: `apps/web/src` except `components/studio`, `components/settings`, `components/chat` (lane web-a), plus `apps/web/vite`. Audited against `origin/main` at 529580a60, rebased to current main before the PRs.

| | Before | After |
|---|---|---|
| Test files | 991 | 969 |
| Static cases (lane) | 10,455 | 9,152 |
| of which studio/ | 1,722 | 1,550 |
| of which components/ (outside web-a folders) | see PR #1472 | 4,446 |
| of which rest (root, lib, hooks, cloud, browser...) | | 3,156 |

Executed (PR Gate, vitest unit project, web-wide so it includes lane web-a): after #1473, the last to merge, the run executed 793 files and 9,756 tests (plus 1 skipped file in the other shard, 9,963 tests). Studio PR #1471 ran 72 files and 1,034 tests in its shard. Static cases cut by this lane: 1,303 (10,455 to 9,152). Table rows cut (each-row) come on top.

Rows: 1,765 delete rows read, 1,585 applied (cases, table rows, 24 whole files), 180 moved to hold by the Neon-pattern re-check (`*.recheck-hold.tsv`, 118 files), 208 held for over-cut review (`*.over-cut-review.tsv`, 54 files), 84 trim rows and 2 fix rows done by hand, 1 fold not applied.

Categories of applied rows are in the ledgers (mostly copy-style, duplicate, each-row, mock-mirror, trivial, exotic-edge).

Cross-check: 22 readers over 5-batch groups sampled about 10% of delete rows; agreement about 95% (one to two reversals per group where a test was the only guard, e.g. `resolveRelayClerkTokenOptions`, `setSlideNotes`, sample-brand names guard). Reversed rows were restored.

Addendum re-check (four Neon patterns: round-trip-only twins, separate enum predicates, address/scheme/path allowlist rows, only direct test of a gated helper): 24 readers re-read all 1,765 delete rows; 180 doubtful rows (10%) are held in `ledger/web-b/*.recheck-hold.tsv`, 114 of them "duplicate", 32 each-row.

Late files (PR #1455 merged): `screenShareClient.test.ts` kept whole (21 cases: key proof, nonce, tamper, refusals); `SheetView.test.tsx` 1 delete and 3 trims (`111-late.tsv`).

Other: `vite/excalidrawAssets.test.ts` (whiteboard frame CSP) wired into the web unit project (`apps/web/vite.config.ts`), 3 tests pass. knip `--include exports`: no new unused exports in apps/web. Typecheck gate on apps/web: 0 new diagnostics. `shardWeights.json` lists no web file. `check-refs`: 0 references, no emptied package.

Ledgers: `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1744-test-suite-signal-cleanup/reports/ledger/web-b/`

Missing coverage noted: none new from readers beyond what the re-check kept.

PRs, all merged: #1471 studio (76 files) `40ad8658ffcc718f189f63e4deeb577713c4804f`, #1472 components (258) `217ec1b40cdfebfec785d9d5cd81f13de00211f2`, #1473 rest (170) `ad8c9db3a246188cdd5e9a889073f3d7bcd0c180`.

CI notes: #1472 failed once on `startDesignFromCode.test.ts` (my trim dropped the long-brief input that triggers the set_title hint); restored, now green. #1473 failed once on Windows x64 install and launch (installer smoke, unrelated to a test-only diff; `main` is not branch-protected so it was never required); the rerun passed.

## Follow-up: cleared rows and restores (PR #1495, merged `03da9e5958653492fb6a89badc91a33cfd15a48b`)

- Applied 125 of the 126 rows in `ledger/web-b/over-cut-cleared-AB.tsv` with `apply.mjs` (111 cases and 14 table rows removed from 64 files); the 126th (`displayDates.test.ts`, the `Z.json` table row) was removed by hand because its row index had shifted. 262 held rows stay held.
- Restored: `ChatMarkdown.pathlist.test.tsx` drag-out; `selectionActions.test.ts` the two `scroll` rows; `BranchToolbar.logic.test.ts` whitespace-run collapse; `ChatView.logic.test.ts` refocus on null/body. For each, `git grep` over test files on `origin/main` found no surviving test of the same branch, so none was skipped.
- Net static cases: about -108 (111 removed, 3 whole cases restored), table rows -13. Local: typecheck gate 0 new diagnostics; the 69 touched test files ran 1,181 tests, all passing. CI on #1495: PR checks all green (the dispatched `Checks` run sat queued behind the runner backlog and was cancelled after the PR's own `Checks` run passed).

