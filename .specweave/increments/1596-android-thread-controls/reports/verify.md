# Verify — 1596-android-thread-controls

PASS · 2026-11-29T03:57:08.024Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (11s)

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
Ran 13 tests in 10.711s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.345s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.090s

OK
recorded
```

## Acceptance criteria

9/9 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | `ServerProviderModel` decodes `capabilities.optionDescriptors` into `ProviderOptionDescriptor` (select with choices, or boolean, with optional `currentValue`), drops unknown option types without failing the model, and encodes them back. |
| AC-02 | x (tasks) | met | A thread's model choices, grouping, family-first layout, recent picks, search (typos and capability words) and option summary match the iPhone's `ModelChoice`, `ModelPicker` and `ModelTraits` on the same inputs. |
| AC-03 | x (tasks) | met | In an open thread, a model chip opens a model picker sheet (current family, recent, providers with logos, search); an options menu sets each option the model takes and the runtime mode. The pick and options show as pending and are sent once, as `modelSelection` on the next `message.dispatch`; a failed send restores them. |
| AC-04 | x (tasks) | met | The new thread screen uses the same picker and options instead of the flat dropdown, and launches with the chosen model and options. |
| AC-05 | x (tasks) | met | The thread menu opens a handoff sheet that lists eligible machines and the reasons others are not, checks one with `handoffMode.preflight`, continues with `handoffMode.handOff` (or `handoffMode.continueHere` from a saved checkpoint), and opens the continued thread. An uncertain result is journaled before dispatch, never retried automatically, and shown as in doubt. |
| AC-06 | x (tasks) | met | A thread bound to a SpecWeave increment shows a task pill; it and the thread menu open an increment sheet read with `projects.threadIncrementProgressRead` (tasks, criteria, verification, source path), with distinct unbound and unavailable states. |
| AC-07 | x (tasks) | met | The thread menu opens a thread info sheet: title, project, machine, provider with its logo, model, status, tasks, updated time, a copyable ID and the latest message. |
| AC-08 | x (tasks) | met | A command or tool row whose output was withheld offers "Show full output", which calls `orchestration.getTurnItem` and shows the output, with an error state when it fails. |
| AC-09 | x (tasks) | met | Sample data covers model options, handoff, a bound increment and withheld output; `./gradlew test :app:assembleDebug` passes, including fake-machine `LiveEngineTest` cases for send with a model, increment read, getTurnItem and handoff. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antons-macbook-m4max | be7e4d2c0: ProviderOptionDescriptor + ProviderOptionDescrip… |  |
| T-02 | done | claude@antons-macbook-m4max | be7e4d2c0: ModelChoices/ModelTraits/ModelPicker + ModelPick… |  |
| T-03 | done | claude@antons-macbook-m4max | LiveThreadControls.kt (send with model, handoff journal, in… |  |
| T-04 | done | claude@antons-macbook-m4max | 857e75620: ModelPickerSheet, ModelOptionsChip, new thread p… |  |
| T-05 | done | claude@antons-macbook-m4max | ThreadSheets.kt handoff/increment/info sheets, WithheldOutp… |  |
| T-06 | done | claude@antons-macbook-m4max | README and provider-logos docs; gradlew test assembleDebug … |  |

6/6 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
