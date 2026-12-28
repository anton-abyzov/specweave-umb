# Verify — 1921-update-readiness-delay

FAIL · 2026-12-28T18:06:08.677Z · commands from config testing.commands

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
Ran 13 tests in 8.214s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.289s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.078s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 1 (2170s)

```
PR gate: HEAD e3e0301eb against origin/main (merge base e3e0301eb); logs in /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T//studio-pr-gate.RgujAr
Stage 1: 18 jobs, 1 at a time, Vitest worker limit 1 per package
STAGE 1                                      RESULT     SECS
contrast                                     pass          4
apps/web                                     pass       1108
typecheck                                    pass         62
apps/desktop                                 pass        229
infra/relay                                  pass         70
apps/mobile                                  pass         72
packages/client-runtime                      pass         71
packages/shared                              pass         69
scripts                                      pass         82
oxlint-plugin-studio                         pass         53
fleet                                        FAIL        275
packages/contracts                           pass         46
packages/effect-acp                          pass          6
packages/ssh                                 pass         14
packages/effect-codex-app-server             pass          5
apps/chrome-extension                        pass          1
apps/marketing                               pass          1
packages/tailscale                           pass          1
--- fleet (last 25 lines of /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T//studio-pr-gate.RgujAr/fleet.log)
test-update-restore-prestate.py            pass          1
test-update-retention.py                   pass          1
test-update-snapshot-marker.py             pass          0
test-update-timings.py                     pass          2
test-update.py                             pass          5
test-installed-startup.mjs                 skip          -
test-startup.mjs                           skip          -
--- test-update-agent-run.py (last 20 lines of /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T/studio-pr-gate.RgujAr/fleet/test-update-agent-run.py.log)
..............................F.......
======================================================================
FAIL: test_a_plain_request_taken_on_after_the_run_is_retried_as_long_as_the_presss_hold (__main__.TakenOn.test_a_plain_request_taken_on_after_the_run_is_retried_as_long_as_the_presss_hold)
The fleet asks once more without force (a 2-minute window) after the pass took on a run with 6
----------------------------------------------------------------------
Traceback (most recent call last):
  File "/Users/antonabyzov/Projects/github/specweave-umb/repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-update-agent-run.py", line 447, in test_a_plain_request_taken_on_after_the_run_is_retried_as_long_as_the_presss_hold
    self.assertLessEqual(gave_up, pressed + datetime.timedelta(minutes=8))
    ~~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
AssertionError: datetime.datetime(2026, 12, 28, 17, 34, 45, 69138, tzinfo=datetime.timezone.utc) not less than or equal to datetime.datetime(2026, 12, 28, 17, 34, 45, 60744, tzinfo=datetime.timezone.utc)

----------------------------------------------------------------------
Ran 38 tests in 49.241s

FAILED (failures=1)

Fleet tests: 93 run, 1 failed, 275s; skipped acceptance proofs: test-installed-startup.mjs test-startup.mjs

Stage 2: not run here (--no-server); the server suite runs in jobs of its own
PR gate: stage 1 FAILED (1), server passed, 2169s
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 1 (2251s)

```
failed: src/mcp/McpToolAccess.race.test.ts
failed: src/mcp/OrchestratorMcpService.delegateMode.test.ts
failed: src/mcp/OrchestratorMcpService.workGrant.test.ts
failed: src/mcp/personalChatBoundary.test.ts
failed: src/mcp/workGrantAccess.test.ts
failed: src/orchestration-v2/AcpRegistryOrchestratorV2.live.test.ts
failed: src/orchestration-v2/CursorOrchestratorV2.live.test.ts
failed: src/orchestration-v2/MachineLimitHandoff.track.test.ts
failed: src/orchestration-v2/Orchestrator.lifecycle-receipt.test.ts
failed: src/orchestration-v2/Orchestrator.limitRequests.test.ts
failed: src/orchestration-v2/ProjectSettingsUpgrade.integration.test.ts
failed: src/orchestration-v2/ProviderFallbackProjectCompatibility.test.ts
failed: src/orchestration-v2/ProviderFallbackWorker.limitReply.test.ts
failed: src/orchestration-v2/ProviderFallbackWorker.sweepCost.test.ts
failed: src/orchestration-v2/UsageLimitRecoveryWorker.earlyRoom.test.ts
failed: src/orchestration-v2/limitFallbackReturn.accountChange.test.ts
failed: src/orchestration-v2/runtimeLayer.test.ts
failed: src/project/AideBriefingSetup.test.ts
failed: src/project/CoordinatorMessageReceiver.model.test.ts
failed: src/project/CoordinatorRole.test.ts
failed: src/project/EqualCoordinatorMigration.store.test.ts
failed: src/project/LinkedPeerRoute.test.ts
failed: src/project/PersonalPeerSync.test.ts
failed: src/project/PersonalShareEngine.test.ts
failed: src/project/PersonalShareReconciler.test.ts
failed: src/project/ProjectBoard.test.ts
failed: src/project/ProjectLinkNotes.test.ts
failed: src/project/ProjectService.chat.test.ts
failed: src/project/firstFeatureSample.test.ts
failed: src/project/personalShareLink.test.ts
failed: src/serviceUpdate/UpdateInstallGate.starters.test.ts
failed: src/scheduledTasks/ScheduledTaskRunner.provenance.test.ts
failed: src/scheduledTasks/ScheduledTaskRunner.review.test.ts
failed: src/scheduledTasks/ScheduledTaskRunner.serverGate.test.ts
failed: src/scheduledTasks/ScheduledTaskRunner.test.ts
failed: src/scheduledTasks/ScheduledTaskService.once.test.ts
failed: src/scheduledTasks/ScheduledTaskService.providerGate.test.ts
failed: src/scheduledTasks/ScheduledTaskService.turnFailure.test.ts
failed: src/mcp/toolkits/coordinatorMessage/receipts.test.ts
failed: src/mcp/toolkits/designSystems/handlers.test.ts
failed: src/mcp/toolkits/machines/handlers.test.ts
failed: src/mcp/toolkits/orchestrator/migrate.test.ts
failed: src/mcp/toolkits/orchestrator/threadsWait.test.ts
failed: src/mcp/toolkits/project/addFolderlessToMachine.test.ts
failed: src/mcp/toolkits/project/createOnMachine.test.ts
failed: src/mcp/toolkits/project/remoteLaunch.test.ts
failed: src/mcp/toolkits/project/remoteLaunchModel.test.ts
failed: src/mcp/toolkits/pullRequests/handlers.test.ts
failed: src/mcp/toolkits/thread/handlers.test.ts
Server shards: shard 3 failed in 2250.4s
```

## Acceptance criteria

5/5 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x | met | Guard incoming routine writes with update admission while allowing status requests. Verify refusal and retry with a synthetic peer and install gate. |
| AC-02 | x | met | Prevent identical routine reconciliation writes from changing runner timestamps or definition rows. Exercise unchanged and changed records against synthetic SQLite through the runner record API. |
| AC-03 | x | met | Once a phase exhausts its estimate, show elapsed progress without the frozen remaining time. Exercise combined and service-only updates in the web view tests. |
| AC-04 | x | met | Distinguish snapshot failure after service readiness from a service startup timeout. Record attempt count and failure class without row contents. Verify on the synthetic helper. |
| AC-05 | x | met | Compare historical receipts, preserve logs and report limits of attribution. Keep every database continuity and rollback check intact. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antons-macbook-m4max-149 | Merged 8f4f1a0392 (PR 1775, 20 checks passed). At that comm… |  |
| T-02 | done | claude@antons-macbook-m4max-149 | Merged 8f4f1a0392 (PR 1775, 20 checks passed). At that comm… |  |
| T-03 | done | claude@antons-macbook-m4max-149 | Merged 8f4f1a0392 (PR 1775, 20 checks passed). At that comm… |  |
| T-04 | done | claude@antons-macbook-m4max-149 | Merged 8f4f1a0392 (PR 1775, 20 checks passed). At that comm… |  |
| T-05 | done | claude@antons-macbook-m4max-149 | reports/install-delay.md compares helper durations for 1.2.… |  |

5/5 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
