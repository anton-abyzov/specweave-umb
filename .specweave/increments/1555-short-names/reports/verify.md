# Verify — 1555-short-names

PASS · 2026-11-28T22:42:23.638Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (8s)

```
test_absent_and_idempotent (__main__.SafetyTests.test_absent_and_idempotent) ... ok
test_dirty_and_untracked_preserved (__main__.SafetyTests.test_dirty_and_untracked_preserved) ... ok
test_existing_empty_and_atomic_race_preserved (__main__.SafetyTests.test_existing_empty_and_atomic_race_preserved) ... ok
test_final_readback_detects_descendant_and_staging (__main__.SafetyTests.test_final_readback_detects_descendant_and_staging) ... ok
test_incomplete_runtime_and_release_never_pass (__main__.SafetyTests.test_incomplete_runtime_and_release_never_pass) ... ok
test_legacy_fetch_repair_preserves_dirty_or_custom_checkouts (__main__.SafetyTests.test_legacy_fetch_repair_preserves_dirty_or_custom_checkouts) ... ok
test_missing_or_diverged_upstream_is_preserved (__main__.SafetyTests.test_missing_or_diverged_upstream_is_preserved) ... ok
test_new_and_legacy_clones_fetch_and_track_future_feature (__main__.SafetyTests.test_new_and_legacy_clones_fetch_and_track_future_feature) ... ok
test_offline_bundle_and_bad_digest (__main__.SafetyTests.test_offline_bundle_and_bad_digest) ... ok
test_remote_drift_preserves_old_checkout (__main__.SafetyTests.test_remote_drift_preserves_old_checkout) ... ok
test_scoped_transport_preserves_identity_and_rejects_redirects (__main__.SafetyTests.test_scoped_transport_preserves_identity_and_rejects_redirects) ... ok
test_unpushed_commit_preserved (__main__.SafetyTests.test_unpushed_commit_preserved) ... ok
test_unsafe_paths_urls_and_symlinks (__main__.SafetyTests.test_unsafe_paths_urls_and_symlinks) ... ok

----------------------------------------------------------------------
Ran 13 tests in 7.979s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.324s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.077s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specweave (config testing.ownerCommands)
### `npm run test:unit:fast` → exit 0 (37s)

```
 [2m[90m↓[39m[22m tests/unit/cli/repair-status-desync.test.ts [2m([22m[2m20 tests[22m[2m | [22m[33m20 skipped[39m[2m)[22m
 [2m[90m↓[39m[22m tests/unit/cli/validate-status-sync.test.ts [2m([22m[2m14 tests[22m[2m | [22m[33m14 skipped[39m[2m)[22m
 [2m[90m↓[39m[22m tests/unit/core/lazy-loading/agent-sdk-integration.test.ts [2m([22m[2m20 tests[22m[2m | [22m[33m20 skipped[39m[2m)[22m
 [2m[90m↓[39m[22m tests/unit/cli/commands/cleanup-cache.test.ts [2m([22m[2m10 tests[22m[2m | [22m[33m10 skipped[39m[2m)[22m
 [2m[90m↓[39m[22m tests/unit/increment/duplicate-prevention.test.ts [2m([22m[2m7 tests[22m[2m | [22m[33m7 skipped[39m[2m)[22m
 [32m✓[39m tests/unit/review/review-policy-gate.test.ts [2m([22m[2m18 tests[22m[2m)[22m[33m 26316[2mms[22m[39m
     [33m[2m✓[22m[39m round-trips the header and groups task Files by repository, leaving bookkeeping out [33m 1152[2mms[22m[39m
     [33m[2m✓[22m[39m --record stamps a review written elsewhere with model, family, author, repository and commit [33m 1278[2mms[22m[39m
     [33m[2m✓[22m[39m --record refuses without --model, without a verdict line, or with a --head that is not a commit id [33m 1488[2mms[22m[39m
     [33m[2m✓[22m[39m refuses with no review, naming the policy and the next command [33m 1141[2mms[22m[39m
     [33m[2m✓[22m[39m refuses a same-family review and names it [33m 1282[2mms[22m[39m
     [33m[2m✓[22m[39m refuses a fix first verdict and a review older than verification [33m 1412[2mms[22m[39m
     [33m[2m✓[22m[39m passes a squash-merged review and refuses when the reviewed files changed after it [33m 2958[2mms[22m[39m
     [33m[2m✓[22m[39m refuses a reviewed commit the repository does not have [33m 1175[2mms[22m[39m
     [33m[2m✓[22m[39m a cross-family policy takes any other family; without Required nothing changes [33m 1225[2mms[22m[39m
     [33m[2m✓[22m[39m orders by the recorded time, not checkout file times [33m 1120[2mms[22m[39m
     [33m[2m✓[22m[39m a review recorded before verify fails even when its file is newer [33m 1126[2mms[22m[39m
     [33m[2m✓[22m[39m an unclassified family or a Fable author never makes a review cross-family [33m 1010[2mms[22m[39m
     [33m[2m✓[22m[39m a deep policy refuses a standard review; a pinned model matches across provider spellings [33m 1087[2mms[22m[39m
     [33m[2m✓[22m[39m keeps a repository path with spaces and cannot be cut short by a value [33m 1333[2mms[22m[39m
     [33m[2m✓[22m[39m checks wildcard task Files and takes a path starting with a colon literally [33m 2578[2mms[22m[39m
     [33m[2m✓[22m[39m keeps underscores inside a model id and strips only the marks around it [33m 1667[2mms[22m[39m
     [33m[2m✓[22m[39m with a required policy, an older same-family fix first does not block a newer matching ship [33m 1941[2mms[22m[39m
     [33m[2m✓[22m[39m review.reviewer yields to an increment policy; an explicit --reviewer runs with a warning [33m 1341[2mms[22m[39m
 [32m✓[39m tests/unit/review/review.test.ts [2m([22m[2m20 tests[22m[2m)[22m[33m 36399[2mms[22m[39m
     [33m[2m✓[22m[39m names the author family from the ledger, with claims as the fallback [33m 1166[2mms[22m[39m
     [33m[2m✓[22m[39m carries the ACs, Approach, tasks with Files, and the diff since the base [33m 1287[2mms[22m[39m
     [33m[2m✓[22m[39m keeps the leading space of the first diff stat row, like the rows after it [33m 1792[2mms[22m[39m
     [33m[2m✓[22m[39m --brief prints the brief and runs nothing [33m 1308[2mms[22m[39m
     [33m[2m✓[22m[39m picks Codex for Claude-written code and Claude for OpenAI-written code [33m 1172[2mms[22m[39m
     [33m[2m✓[22m[39m honours --reviewer and review.reviewer, and explains when none fits [33m 1190[2mms[22m[39m
     [33m[2m✓[22m[39m defaults to GPT-6.1-Sol in a read-only Codex sandbox [33m 1116[2mms[22m[39m
     [33m[2m✓[22m[39m parses the verdict line [33m 1117[2mms[22m[39m
     [33m[2m✓[22m[39m runs the reviewer with the brief, writes the report and a ledger note, exit 0 on ship [33m 1234[2mms[22m[39m
     [33m[2m✓[22m[39m exit 3 on fix first and when the answer has no verdict; the close gate notes fix first [33m 1365[2mms[22m[39m
     [33m[2m✓[22m[39m keeps every run's report: the ledger note names the file of that run, review-<reviewer>.md is the latest [33m 1415[2mms[22m[39m
     [33m[2m✓[22m[39m prints the report path relative to where it was run [33m 1252[2mms[22m[39m
     [33m[2m✓[22m[39m warns when the reviewer is the author's own family [33m 1121[2mms[22m[39m
     [33m[2m✓[22m[39m exit 1 when the reviewer fails, times out or none is installed [33m 2098[2mms[22m[39m
     [33m[2m✓[22m[39m a reviewer that exits non-zero is an error even when it prints a verdict [33m 1650[2mms[22m[39m
     [33m[2m✓[22m[39m {out} reaches the command as an environment variable, never as shell text [33m 1821[2mms[22m[39m
     [33m[2m✓[22m[39m a timeout stops the whole process tree and returns promptly [33m 5470[2mms[22m[39m
     [33m[2m✓[22m[39m kills a descendant that ignores SIGTERM and detached from the pipes [33m 3931[2mms[22m[39m
     [33m[2m✓[22m[39m Ctrl-C on specweave review kills the reviewer, even one that ignores SIGTERM [33m 3983[2mms[22m[39m
     [33m[2m✓[22m[39m runReviewer reads {out} when the command writes it, stdout otherwise [33m 909[2mms[22m[39m

[2m Test Files [22m [1m[32m532 passed[39m[22m[2m | [22m[33m5 skipped[39m[90m (537)[39m
[2m      Tests [22m [1m[32m10205 passed[39m[22m[2m | [22m[33m97 skipped[39m[90m (10302)[39m
[2m   Start at [22m 17:14:43
[2m   Duration [22m 36.89s[2m (transform 13.05s, setup 5.38s, import 24.97s, tests 323.01s, environment 26ms)[22m
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (785s)

```

> verify:pr
> bash scripts/studio-verify/pr-gate.sh --jobs 1 --no-server

PR gate: HEAD 8de873d1fa9 against origin/main (merge base 8b381ad512c); logs in /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T//studio-pr-gate.519rBC
Stage 1: 18 jobs, 1 at a time
STAGE 1                                      RESULT     SECS
contrast                                     pass          4
typecheck                                    pass         46
fleet                                        pass        229
apps/chrome-extension                        pass          2
apps/desktop                                 pass         18
apps/marketing                               pass          1
apps/mobile                                  pass         16
apps/web                                     pass        318
infra/relay                                  pass         19
oxlint-plugin-studio                         pass          9
packages/client-runtime                      pass         14
packages/contracts                           pass          5
packages/effect-acp                          pass          4
packages/effect-codex-app-server             pass          0
packages/shared                              pass         14
packages/ssh                                 pass          8
packages/tailscale                           pass          0
scripts                                      pass         77
Stage 2: not run here (--no-server); the server suite runs in jobs of its own
PR gate: stage 1 passed, server passed, 784s
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 0 (839s)

```

> test:server:sharded
> node scripts/release/test-sharded.mjs --shards 6 --out /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T/tmp.SBoYLe2U1q

Running the server suite as 6 shards; logs in /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T/tmp.SBoYLe2U1q
SHARD  EXIT  SECONDS  FILES  TESTS  FAILED
1      0       553.6    242    3420        0
2      0       561.3    256    3901        0
3      0       683.4    257    3156        0
4      0       600.2    257    3265        0
5      0       838.5    258    3990        0
6      0       748.7    259    3350        0
Server shards: passed in 838.5s
```

## Acceptance criteria

8/8 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x | met | `specweave create-increment "<long title>"` creates `NNNN-<slug>` where the slug follows the rule (at most 5 words, at most 40 characters, word boundary, fillers dropped). A title of 5 or fewer short words keeps its words. |
| AC-02 | x | met | `specweave create-increment "<title>" --name <name>` keeps a name that follows the rule unchanged. A longer name is cut to the rule, and the CLI says so on stderr. |
| AC-03 | x | met | Existing increment folders with long names still resolve by number and by full folder name. No length check is added to `parseIncrementId`. |
| AC-04 | x | met | The sw-increment skill states the rule and shows `--name` with 3 to 5 words. |
| AC-05 | x | met | SpecWithCode generated branch names ask for 3 to 5 words, and the descriptive fragment is capped at 5 words and 40 characters. Prefixes are outside the cap and custom mode is untouched. Existing PR head branches pass through `sanitizeBranchFragment` unchanged. |
| AC-06 | x | met | Saved report file names use the rule for the title part, keep the date prefix and trailing key, and `reportKeyFromFileName` still reads old and new names. The report download name uses the rule too. |
| AC-07 | x | met | The `increment: "new"` launch brief and the launch `branch` parameter description ask for a short name (`--name` with 3 to 5 words). |
| AC-08 | x | met | The thread folder chip shows a folder of up to 40 characters in full at the `sm` width and truncates in the middle beyond that. The changed-files directory row gives up its leading folders before the last one, so `.specweave/increments/1550-card...` shows the increment folder. (Checked by width class `sm:max-w-80` and the head/tail split in `ThreadMetaRow.test.tsx` and `ChangedFilesTree.test.tsx`; no pixel measurement was taken.) |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/.specwithcode/m4/verify/specweave && … |  |
| T-02 | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/.specwithcode/m4/verify/specweave && … |  |
| T-03 | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/.specwithcode/m4/verify/specwithcode/… |  |
| T-04 | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/.specwithcode/m4/verify/specwithcode/… |  |

4/4 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
