# Verify — 1577-token-spend-cuts

PASS · 2026-12-01T15:45:46.020Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (13s)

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
Ran 13 tests in 12.612s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.501s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.122s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (1067s)

```

> verify:pr
> bash scripts/studio-verify/pr-gate.sh --jobs 1 --no-server

PR gate: HEAD dce89dd95 against origin/main (merge base dce89dd95); logs in /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T//studio-pr-gate.OdFNRW
Stage 1: 18 jobs, 1 at a time
/Users/antonabyzov/.specwithcode/m4/worktrees/specweave-umb/token-spend-cuts/repositories/anton-abyzov/specwithcode/scripts/studio-verify/jobs.sh: child setpgid (85566 to 85566): Operation not permitted
STAGE 1                                      RESULT     SECS
contrast                                     pass          4
typecheck                                    pass         57
fleet                                        pass        330
apps/chrome-extension                        pass          2
apps/desktop                                 pass         30
apps/marketing                               pass          1
apps/mobile                                  pass         26
apps/web                                     pass        469
infra/relay                                  pass         35
oxlint-plugin-studio                         pass         18
packages/client-runtime                      pass         21
packages/contracts                           pass          7
packages/effect-acp                          pass          5
packages/effect-codex-app-server             pass          1
packages/shared                              pass         18
packages/ssh                                 pass          8
packages/tailscale                           pass          0
scripts                                      pass         33
Stage 2: not run here (--no-server); the server suite runs in jobs of its own
PR gate: stage 1 passed, server passed, 1067s
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 0 (1170s)

```

> test:server:sharded
> node scripts/release/test-sharded.mjs --shards 6 --out /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T/tmp.1BFuUplE3K

Running the server suite as 6 shards; logs in /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T/tmp.1BFuUplE3K
SHARD  EXIT  SECONDS  FILES  TESTS  FAILED
1      0       745.2    246    3234        0
2      0       808.7    260    3864        0
3      0       982.2    262    3499        0
4      0       875.1    261    3716        0
5      0      1169.5    262    4038        0
6      0      1053.1    263    3353        0
Server shards: passed in 1169.6s
```

## Acceptance criteria

8/8 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x | met | A review thread (`routing.taskClass` "review", an "Adversarial review:" title, or a `delegate_task` review with `taskClass: "review"` or `role: "review"`) has its advisor off unless the thread's own Advisor choice is On: no advisor guidance, Claude's own advisor disabled, and the studio-code `advisor` tool refuses. A delegated review child is created with `advisorMode: "off"`, so its menu shows Off. |
| AC-02 | x | met | A Claude session started with an explicit tool list (read-only sandbox, advisor consults) gets `ENABLE_CLAUDEAI_MCP_SERVERS=false`, so claude.ai connectors are not loaded; sessions with the preset tool list are unchanged. |
| AC-03 | x | met | A review delegation for an increment with recorded reviews tells the reviewer the last reviewed commit, its verdict and report, and to review only the diff since that commit (everything if it is unreachable). The automatic adversarial review prompt says the same when records exist. |
| AC-04 | x | met | A fourth review round (three or more distinct reviewed commits recorded for the increment, or three earlier review delegations from the thread under the same title) is refused by `delegate_task` unless the calling run was started by a person's own message; the refusal tells the agent to ask the owner. A manual review start is never refused. |
| AC-05 | x | met | A Claude coordinator thread whose last run ended more than an hour ago (prompt cache lapsed) and whose native context is above 100K tokens starts its next run in a fresh native session with the capped thread summary handoff instead of resuming, unless the old session still has running native work. |
| AC-06 | x | met | A Claude thread can launch at most 10 native subagents (Agent tool, forks included) per run; the 11th launch is denied with a reason, and a repeated hook call for the same tool use counts once. |
| AC-08 | x | met | A Fable thread's native subagents run on Opus 5.5; other models' subagents run on the thread's model (owner, November 30: "use what's recommended"). |
| AC-07 | x | met | Memory notes `decision_advisor_order_complex_track`, `decision_per_thread_review_mode` and `reference_token_and_cache_economics` describe the new behaviour. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-02 | done | claude@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-03 | done | claude@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-04 | done | claude@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-05 | done | claude@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-06 | done | claude@antonm5axproled | test -s .specweave/increments/1577-token-spend-cuts/reports… |  |
| T-07 | done | claude@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-08 | done | claude@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |

8/8 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
