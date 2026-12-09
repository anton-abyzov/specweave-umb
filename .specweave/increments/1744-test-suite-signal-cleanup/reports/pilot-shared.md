# Pilot: packages/shared

Task T-02, December 9, 2026. Audited commit `268b32b73` of `anton-abyzov/specwithcode`.

## Counts

| | Before | After |
|---|---|---|
| Test files | 211 | 204 |
| Static cases | 2,816 | 2,456 |
| Executed tests (vitest JSON) | 3,578 | 3,068 |

Applied: 360 cases, 106 table rows, 7 whole files. Held for over-cut review: 137 cases and 55 table rows (`ledger/pilot-shared/chunk-NN.over-cut-review.tsv`). `fix` rows: 11, not applied.

Applied rows by category: copy-style 128, each-row 106, duplicate 86, trivial 71, exotic-edge 41, one-off-fix 10, type-redundant 5, tooling 1, stale 1, mock-mirror 1.

Held rows by category: duplicate 81, each-row 55, exotic-edge 29, trivial 13, copy-style 7, one-off-fix 5, type-redundant 2.

## Rows that wait

Every row in the 16 `*.over-cut-review.tsv` files. They sit in auth and OAuth scope, permissions and shell elevation, team rules, storage and settings files, cross-machine sync and merge, redaction, and usage cost totals.

The 11 `fix` rows, 9 of them wall-clock assertions:

- `composerInlineTokens.test.ts` "stays fast on unterminated bracket runs"
- `crashReport.test.ts` "stays fast on text built to make the rules backtrack"
- `htmlRender.test.ts` "injects 200 KB of %j in under 50 ms" and "reads a page's head front to back, as a browser does" (fails on a loaded machine: 1,180 to 1,700 ms against a 1,000 ms budget)
- `shell.test.ts` "gives up on a login shell whose rc files ignore SIGTERM"
- `toolOutput.test.ts` "stops looking for a studio-code failure at the same bounds as the result read"
- `taskRepositories.test.ts` "stays fast on a pasted blob with a short repository name"
- `teamRules.test.ts` "matches long hostile patterns without backtracking" and "stays fast on a hostile remote"
- `composerContextClipboard.test.ts` "rejects garbage, other versions, and oversized payloads"
- `providerFallbackEligibility.test.ts` "rejects an explicitly configured model absent from account discovery"

Two more cases are slow without asserting time: `toolOutput.test.ts` "joins every page back to the exact text" (11.8 s) and `usageOutsideEstimate.test.ts` "counts every reset of a regular schedule once" (13.5 s). Together they are most of the package's 20 s wall time.

## Audit time

10 parallel readers covered 153 files (about 1,800 cases) in 2 to 10 minutes each, all inside 10 minutes of wall time. The remaining 58 files were read by one reader in series. One reader handles 12 to 17 files of this size per pass, so 100 files is 7 readers and about 10 minutes of wall time, or roughly 60 to 70 reader-minutes.

## Tool limits

Inventory of `apps packages scripts infra oxlint-plugin-studio` at the audited commit: 4,415 files, 49,434 static cases, about 56,500 executed by estimate, in 10 s.

| Shape | Count | What the tool does |
|---|---|---|
| Test call that is not a statement (assigned, returned, passed as an argument) | 51 cases in 33 files | `apply` refuses the row |
| Case made in a loop | 152 | Listed once; delete removes all iterations |
| Case made by a helper function | 11 | Not seen as cases |
| Dynamic title (template or variable) | 215 | Matched by source text, not by the runtime title |
| `.each` table that is not an inline array | 165 | Row count unknown; `each-row` refused, whole case can go |
| `describe.each` | 102 | Cases inside counted once |
| Conditional cases (`skipIf`, `runIf`, inside `if`) | 2,996 | Counted as if they run |
| Python test files | 96 | Not parsed |
| Test files under `.github` | 3 | Not parsed |

An `each-row` cut is applied only when the table is an inline array with no spread and the remaining rows keep the callback's types. Unused helpers whose initializer may have a side effect are reported, not removed (48 in the stress run, 1 in the pilot).

## Rubric changes proposed

1. Add an `area` or `hold` column. The pilot used separate `over-cut-review` files because the ledger has no place for it.
2. Define the `each-row` row id (`N/rowM`, 1-based) and the twin format for a row.
3. Add categories for a test of a dead export, a title that contradicts its assertion, and a diagnostic or heuristic check.
4. Add privacy redaction and per-token billing to the high-consequence list, or say they are out.
5. Say whether "data loss" covers display parsers and computed values, or only stored data.
6. Split copy-style from labels that gate logic (a label a later branch compares against is behaviour).
7. Allow a `trim` verdict for a case that mixes one keeper assertion with several low-signal ones. Today it is keep or delete.
8. Wall-clock guards against catastrophic backtracking fit both `fix` and "documented performance guard". Pick one: the pilot used `fix`.
