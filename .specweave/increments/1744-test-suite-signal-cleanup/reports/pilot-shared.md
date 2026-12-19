# Pilot: packages/shared

Task T-02, December 9, 2026. Audited commit `268b32b73` of `anton-abyzov/specwithcode`.

## Counts

| | Before | After |
|---|---|---|
| Test files | 211 | 204 |
| Static cases | 2,816 | 2,457 |
| Executed tests (vitest JSON) | 3,578 | 3,069 |

Applied: 359 cases, 106 table rows, 7 whole files. Held for over-cut review: 137 cases and 55 table rows (`ledger/pilot-shared/chunk-NN.over-cut-review.tsv`). `fix` rows: 13, not applied.

The executed count after the cuts was measured at 3,068; one case (`usageMerge.test.ts` "keeps all supported providers when encoding a response") was restored afterwards because it is the only test of the usage summary encoder, which brings it to 3,069.

Applied rows by category: copy-style 128, each-row 106, duplicate 86, trivial 71, exotic-edge 41, one-off-fix 10, type-redundant 4, tooling 1, stale 1, mock-mirror 1.

Held rows by category: duplicate 81, each-row 55, exotic-edge 29, trivial 13, copy-style 7, one-off-fix 5, type-redundant 2.

## Exports the removed tests were the last users of

knip's export check reported 13 more unused exports in `packages/shared` than on main (1,477 against 1,464; the 1,464 already on main are out of scope). 11 are still used inside their own file and lost only `export`: `capAsk`, `chartHeight`, `cssLengthToPx`, `decisionTaskState`, `fromYamlString`, `getProviderOptionBooleanSelectionValue`, `getProviderOptionStringSelectionValue`, `isPlaceholderStepText`, `machineShortLabelCandidates`, `modelSizeClass`, `stemSearchWord`. 2 had no user at all and were deleted: `suggestPreferenceKeywords` in `modelLanes.ts`, and `dateTime.ts` with its `./dateTime` package export. No production behaviour changes.

## Rows that wait

Every row in the 16 `*.over-cut-review.tsv` files. They sit in auth and OAuth scope, permissions and shell elevation, team rules, storage and settings files, cross-machine sync and merge, redaction, and usage cost totals.

The 13 `fix` rows, 9 of them wall-clock assertions and 2 slow generated cases:

- `composerInlineTokens.test.ts` "stays fast on unterminated bracket runs"
- `crashReport.test.ts` "stays fast on text built to make the rules backtrack"
- `htmlRender.test.ts` "injects 200 KB of %j in under 50 ms" and "reads a page's head front to back, as a browser does" (fails on a loaded machine: 1,180 to 1,700 ms against a 1,000 ms budget)
- `shell.test.ts` "gives up on a login shell whose rc files ignore SIGTERM"
- `toolOutput.test.ts` "stops looking for a studio-code failure at the same bounds as the result read"
- `taskRepositories.test.ts` "stays fast on a pasted blob with a short repository name"
- `teamRules.test.ts` "matches long hostile patterns without backtracking" and "stays fast on a hostile remote"
- `composerContextClipboard.test.ts` "rejects garbage, other versions, and oversized payloads"
- `providerFallbackEligibility.test.ts` "rejects an explicitly configured model absent from account discovery"

- `toolOutput.test.ts` "joins every page back to the exact text, emoji and multibyte characters on boundaries" (11.8 s, timed out at the 5 s default once under load)
- `usageOutsideEstimate.test.ts` "counts every reset of a regular schedule once, whenever its reset time is told" (13.5 s, timed out the same way)

These two are most of the package's 20 s wall time.

## Audit time

Ten parallel readers took batches 01 to 10 (153 files, about 1,800 cases). The audit started at 19:41:50 UTC and the last of those ledgers was written at 19:50:48 UTC: 9 minutes of wall time, 2 to 9 minutes per reader.

One reader took batches 11 to 16 (69 files, about 1,000 cases) in series, in about 35 minutes. For 16 of those files the first pass judged most cases from their titles and a few line ranges, so they were read again in full before the pilot PR: `threadLifecycleEvidence`, `threadPullRequests`, `threadReference`, `toolOutput`, `usageLimitForecast`, `usageLimitReply`, `usageLimits`, `usageLimits.unreported`, `usageMachineShare`, `usageMachineShareView`, `usageMerge`, `usageOutsideEstimate`, `usageResetLedger`, `usageRunOut`, `usageWindows`, `windowsNpmShim`. The second read added no cuts, restored one (`usageMerge` encode test) and added two `fix` rows.

So 100 files of this package take about 6 minutes of wall time with 10 parallel readers, or about 50 reader-minutes for one reader reading every file in full.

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

## Review round 1 applied

PR [#1478](https://github.com/anton-abyzov/specwithcode/pull/1478), merged as `41475c8212ac0495a08e3ccc7dee543374b38428` on December 9, 2026 after a full `Checks` run, from the over-cut review in `reports/over-cut-review.md`.

| `packages/shared` | Before (main `56431e55c`) | After | Change |
|---|---|---|---|
| Test files | 205 | 205 | 0 |
| Static cases | 2,464 | 2,368 | -96 |
| Executed tests (JSON reporter) | 3,076 | 2,926 | -150 |
| Test lines | 49,364 | 48,402 | -962 |

Since the start of the pilot: 211 files and 3,578 executed tests, now 205 files and 2,926.

### Applied cuts re-read

All 449 applied cuts were read again against the source they guard, in 10 batches. 20 were restored from `21f104c42` as possible sole guards. One is the review's finding, `favicon.test.ts` "accepts provider-supplied image URLs but rejects extension URLs" (the protocol allowlist in `favicon.ts`). The other 19 are medium or low confidence and were restored because keeping a case costs less than losing a guard. The list is `reports/ledger/pilot-shared/restored-after-recheck.tsv`.

Error rate of the first pass on applied cuts: 20 of 449 by this stricter reading, against 1 of 40 in the review's sample.

### Held rows, two review passes

Rule: a held row is cut only when both passes cleared it.

| 192 held rows | Count |
|---|---|
| Cleared by both, cut | 167 (115 cases, 52 table rows) |
| Kept by pass A only | 13 |
| Kept by pass B only | 11 |
| Kept by both | 1 |

The cut rows are `reports/ledger/pilot-shared/cleared-by-both.tsv`. The 25 kept rows stay as whole cases, except the 5 pass A marked `restore-trim`, which keep the assertions it named:

- `assistantCitations.test.ts`: the rendered-quote assertions stay, the "ordinary text" line is gone.
- `favicon.test.ts` "rejects an invalid or unsupported origin %s": `undefined` and `""` are gone, the other four origins stay.
- `gitPatchPath.test.ts`: the bell-character line is gone.
- `htmlRender.test.ts`: the eight refused names stay, with two accepted names.
- `providerFallback.savedUnavailable.test.ts`: the four `providerSetupProblem` checks stay as problem or none, the exact wording and the `coordinatorUnavailableDetail` line are gone.

The 5 rows pass B asked to fold into a neighbouring table stay as whole cases instead, which keeps the same guard.

### Checks

- Typecheck gate: 15 packages, 0 new diagnostics.
- Export check against base: 6 exports only the removed tests used are no longer exported (`ASSISTANT_ICON_SUGGESTIONS`, `suggestAssistantIcon`, `LINKED_PAIR_BACKOFF_MAX_MS`, `RECOMMENDED_LABEL_SUFFIX`, `recommendationOptionLetter`, `formatComposerContextProviderMarker`).
- Package suite: 2,926 tests. Two fail under machine load with a 5 s timeout (`toolOutput.test.ts` paging, `usageOutsideEstimate.test.ts` generated series), both already carry a `fix` row, and both pass when run alone. The base tree fails the same two.
- `check-refs.mjs --git`: 0 references to removed files.
