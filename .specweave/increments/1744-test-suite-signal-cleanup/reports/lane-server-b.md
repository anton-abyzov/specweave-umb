# Lane server-b: `apps/server/src/project/`, `apps/server/src/provider/`

Task T-07, December 9, 2026. Audited at `anton-abyzov/specwithcode` `529580a60`, applied on `main` after #1449, #1450, #1454 and #1455 merged.

## Counts

| Folder | Files before | Files after | Static before | Static after | Executed est. before | Executed est. after |
|---|---|---|---|---|---|---|
| `project/` | 207 | 206 | 2,494 | 2,464 | 2,636 | 2,587 |
| `provider/` | 171 | 171 | 2,295 | 2,280 | 2,637 | 2,621 |
| Lane | 378 | 377 | 4,789 | 4,744 | 5,273 | 5,208 |

The executed estimates come from the inventory. `.each` rows are counted, and loops and helpers count once.

Executed in CI (vitest JSON of the server shards, passed plus skipped):

| Folder | Executed before | Executed after | File seconds before | File seconds after |
|---|---|---|---|---|
| `project/` | 2,736 | 2,687 | 103.7 | 129.6 |
| `provider/` | 2,799 | 2,786 | 131.3 | 120.6 |
| Lane | 5,535 | 5,473 | 235.0 | 250.2 |

"Before" for each folder is read from the other folder's branch run, which still had it unchanged: run [48418131923](https://github.com/anton-abyzov/specwithcode/actions/runs/48418131923) (provider branch) and run [48418125247](https://github.com/anton-abyzov/specwithcode/actions/runs/48418125247) (project branch). The seconds are sums of per-file time on shared runners in two different runs. The 62 removed tests are small, so the difference in seconds is runner load, not a result of the purge.

## What was applied

| | `project/` | `provider/` |
|---|---|---|
| Cases deleted | 30 | 15 |
| Table rows deleted | 19 | 1 |
| Whole files deleted | 1 (`projectWorkspaceIosText.test.ts`, source-grep) | 0 |
| Hand trims (wording, constants, pinned version) | 7 cases | 6 cases |

Deleted rows by category:

- `project/`: each-row 19, duplicate 16, copy-style 5, heuristic 3, dead-export 2, trivial 1, stale 1, source-grep 1, exotic-edge 1.
- `provider/`: copy-style 6, duplicate 4, each-row 1, type-redundant 1, trivial 1, one-off-fix 1, heuristic 1, exotic-edge 1.

Fixed: `ProjectBoard.test.ts` had two cases with millisecond budgets (`426 < 375` failed once in CI). They now count file reads with a `readFile` spy. On a cold read, each increment file is read at most once. On a warm read, nothing is read again. With the Board's detail cache switched off, both cases fail.

Added coverage:

- `McpSignInRpc.test.ts` now covers the refusal of `mcpSignInStatus` and `mcpSignInCancel` without the settings scope.
- `CodexProvider.test.ts` has three custom OpenAI route keys that no test set before. Mutation checked.

Un-exported because only removed tests used them, with no behaviour change:

- `project/`: `rankChangedFiles`, `specHeadingTitle`, `sumGrepCounts`.
- `provider/`: `museModelName`, `grokModelDisplayName`, `stillOutdatedMessage`, `writeBatchedMessages`, `folderOf` (`commandWatch.ts`), `checkedProviderBinary`, `withCheckedBinary`.

Knip `--exports` on `apps/server` lists 1,101 unused exports on `main` and 1,101 on the lane branches. Typecheck gate on `apps/server`: 0 new diagnostics.

## Held

311 delete or fold rows are in `ledger/server-b/*.over-cut-review.tsv`: 100 in `project/` and 211 in `provider/`. None is applied. They come from three sources:

- Readers marked 230 rows as high-consequence.
- A path backstop moved 60 more. It matched file names for worktree, repository, git, grants, guards, migration, outbox, sync, peer, share, link, secret, auth, credentials, login, elicitation, ACP, drivers, usage, installation, spawn and the agent instruction text.
- After the first over-cut review, all 86 applied deletes were re-read against its four patterns. 21 were doubtful and were restored and moved here:
  - `project/`: the blockers cap, the problem cut, never-set versus removed context, the `outdated --global` argv, the starter denylist classes, planned versus active, the skill catalog table, schema-invalid versus malformed files, the unfinished-setup count, the connector negation regex, DST and half-hour offsets, three knowledge ranking weights, and the trailing-slash system folder row.
  - `provider/`: two subscription label branches, the Console sign-in without a login, the SpecWithCode server rename, the logo type row, and the direct test of `isLocalModelSlug`.

Not changed, listed as `fix` in the ledger: 16 wall-clock or sleep bounds.

- `project/`: `IncrementIndex`, `ProjectContextAdapters`, `ProjectFaviconResolver`, `ProjectConnectionTransport`, `knowledgeText`, `memorySecretScan`.
- `provider/`: `CodexInstallation`, `AcpRegistryProbe`, `AcpSessionRuntime.processTree`, `commandWatch`, `cursorUsageLimits`, `loginWatch` (2), `makeManagedServerProvider.installProbe`, `makeManagedServerProvider`.

Not audited: `provider/acp/AcpRegistrySupport.test.ts` (23 cases), held back while #1455 was open.

Declined trims, kept whole because the text is agent guidance the owner tunes, or a permissions gap record:

- 4 in `RuntimeInstructions.test.ts`.
- `ProjectWorkspaceService.test.ts` (the never-"Studio" guard).
- `ProjectRepositoryDiscovery.test.ts` (the repository list agents read).
- `AgentProtectedPaths.test.ts` (the known-gap asserts).

Their `RuntimeInstructions` deletes are held, not applied.

## Cross-checks

- A random sample of 48 cut rows (20% of the unheld, 10% of the held) was re-read by a second reader per 5 batches. It agreed with 47 (98%). The reversal, a `codexUsageLimits` row that is the only guard of the `workspace_member_usage_limit_reached` billing denial, is kept.
- The pattern re-check after the pilot review held 21 of the 86 applied rows (24%). Most fall under pattern 2 (shared branch, separate predicate) or pattern 3 (sole row of a class), or are the sole guard of a user-visible branch.

## Missing coverage

See `reports/missing-coverage-server-b.md`. Two tests were added in the PRs. Six are left for T-13: the `TemporaryProjects` sweep, the `/logout` predicate, `readGhToken` `--user`, the Grok binary preference, the resting briefing seat, and the portable favicon path.

## Pull requests

| PR | Folder | Merge commit | Full `Checks` dispatch |
|---|---|---|---|
| [#1463](https://github.com/anton-abyzov/specwithcode/pull/1463) | `project/` | `8bf76f35e7d02b451b36c6d3d019c2cf8d652e3b` | [48418125247](https://github.com/anton-abyzov/specwithcode/actions/runs/48418125247), green on attempt 2 |
| [#1464](https://github.com/anton-abyzov/specwithcode/pull/1464) | `provider/` | `d9aa1bcb69ae00764839f7ba3b5e159a9d7154bd` | [48418131923](https://github.com/anton-abyzov/specwithcode/actions/runs/48418131923), green on attempt 1 |

Attempt 1 of the project run failed one test outside the lane: `src/serviceLauncher.test.ts` "service state persistence serializes shutdown with launcher recovery" (`expected false to be true`, server shard 4). The branch does not touch that file. The failed job passed on rerun with no code change. It is a flaky test for the T-03 ledger.

## Follow-up: cleared over-cut rows (#1498)

The over-cut review cleared 285 of the 311 held rows (`ledger/server-b/over-cut-cleared-AB.tsv`). Both review passes found 0 errors in 40 sampled applied cuts, so nothing was restored. [#1498](https://github.com/anton-abyzov/specwithcode/pull/1498) applied only the cleared rows and merged as `e43b9f82d6323bfb500204de8fc487e459a77155`. Its full `Checks` dispatch, run [48455395611](https://github.com/anton-abyzov/specwithcode/actions/runs/48455395611), was green on attempt 1.

| Folder | Files before | Files after | Static before | Static after | Executed in CI before | Executed in CI after |
|---|---|---|---|---|---|---|
| `project/` | 206 | 205 | 2,464 | 2,383 | 2,687 | 2,596 |
| `provider/` | 171 | 170 | 2,280 | 2,164 | 2,786 | 2,636 |
| Lane | 377 | 375 | 4,744 | 4,547 | 5,473 | 5,232 |

"Before" is the state after #1463 and #1464. The CI run counted 171 provider files, not 170, because `main` gained one provider test file from other work between the two measurements. File seconds in that run: `project/` 111.0, `provider/` 126.5.

- Applied: 234 rows, as 197 cases and 37 table rows. Two files lost their last case and were deleted: `project/PersonalAssistantMigration.test.ts` and `provider/acp/GrokAcpCliProbe.test.ts`.
- Skipped: 51 `each-row` rows that `apply.mjs` refuses. For 43, the remaining rows would change the table's inferred row type. For 8, the table is not an inline array. They stay in the suite. The list is in `~/.specwithcode/m4/scratch/2026-12-09-test-cleanup/server-b/cleared/apply.log`.
- The cleared set had no `fold` or `trim` rows.
- Still held: 26 rows that the review did not clear.
- 17 helpers lost `export`: `clockJumped`, `hasLegacyDefaultName`, `makeFirstPassOfRun`, `allowedSkillsCwd`, `isHotFileCandidate`, `openIncrementTitle`, `findUpdateRefusal`, `summarizeSetupTimings`, `ASSISTANT_ACCESS_OFF_MESSAGE`, `snapshotRetryDelayMs`, `CLAUDE_PROMPT_CACHE_1H_TTL_MS`, `CLAUDE_PROMPT_CACHE_5M_TTL_MS`, `STUDIO_OUTPUT_FORMATTING_INSTRUCTIONS`, `ACP_STDERR_TAIL_MAX_CHARS`, `vscodeExtensionDirectories`, `copilotGhSignInMessage`, `parseHomebrewLatestVersion`.
- Left for T-13: 6 exports with no user at all, where the fix is deleting production code. They are `makeStandbyWatch`, `mergeProviderSnapshots`, `selectProvidersByKind`, `PROVIDER_ADAPTER_PROCESS_CHAINS`, `HEADLESS_ENVIRONMENT_HELPERS`, and `ThreadUpdateTool` in `mcp/toolkits/orchestrator/tools.ts` (outside this lane).
- Typecheck gate on `apps/server`: 0 new diagnostics. The 105 edited test files pass locally (1,998 tests).

## Paths

- Ledger: `.specweave/increments/1744-test-suite-signal-cleanup/reports/ledger/server-b/`
- Scratch: inventory, batches, verdicts, cross-check results and knip outputs are in `~/.specwithcode/m4/scratch/2026-12-09-test-cleanup/server-b/`.
