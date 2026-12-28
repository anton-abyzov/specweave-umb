# Verify — 1958-remote-unlock-locked-mac

PASS · 2026-12-19T08:53:04.620Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (10s)

```
test_absent_and_idempotent (__main__.SafetyTests) ... ok
test_dirty_and_untracked_preserved (__main__.SafetyTests) ... ok
test_existing_empty_and_atomic_race_preserved (__main__.SafetyTests) ... ok
test_final_readback_detects_descendant_and_staging (__main__.SafetyTests) ... ok
test_incomplete_runtime_and_release_never_pass (__main__.SafetyTests) ... ok
test_legacy_fetch_repair_preserves_dirty_or_custom_checkouts (__main__.SafetyTests) ... ok
test_missing_or_diverged_upstream_is_preserved (__main__.SafetyTests) ... ok
test_new_and_legacy_clones_fetch_and_track_future_feature (__main__.SafetyTests) ... ok
test_offline_bundle_and_bad_digest (__main__.SafetyTests) ... ok
test_remote_drift_preserves_old_checkout (__main__.SafetyTests) ... ok
test_scoped_transport_preserves_identity_and_rejects_redirects (__main__.SafetyTests) ... ok
test_unpushed_commit_preserved (__main__.SafetyTests) ... ok
test_unsafe_paths_urls_and_symlinks (__main__.SafetyTests) ... ok

----------------------------------------------------------------------
Ran 13 tests in 9.488s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.439s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.093s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@e84437224143 (22 passing checks): https://github.com/anton-abyzov/persi/actions/runs/50455493587/job/155686697015
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@e84437224143 (22 passing checks): https://github.com/anton-abyzov/persi/actions/runs/50455493587/job/155686697015
```

- Working directory: . (explicit)
### `python3 .specweave/increments/1958-remote-unlock-locked-mac/reports/check-acceptance.py` → exit 0 (0s)

```
Verified 31 original requirements, 94 task links, 34 successful receipts and 8 outcomes.
```

## Acceptance criteria

8/8 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-84 | x (tasks) | met | The signed helper works in the logged-in Mac session without a privileged service. On a locked Mac it accepts permitted input and leaves the session locked after a test that submits nothing. |
| AC-85 | x (tasks) | met | The helper refuses input outside the active user’s session. It checks the lock and foreground app before each character and Return, then aborts and erases the record if either changes. |
| AC-86 | x (tasks) | met | An installed viewer can request control when the host is already locked only with a verified link, both grants and a compatible helper. Older peers and viewers that do not opt in keep the locked notice without frames. |
| AC-87 | x (tasks) | met | The desktop viewer shows a current lock-screen picture or a Locked panel. Keys work in either case. Clicks require a current picture at both ends. Browsers have no lock-screen controls. |
| AC-88 | x (tasks) | met | The viewer sends a fixed-size sealed record, clears the field and keeps the password out of logs and storage. Each device gets one submission per 10 seconds. Three failed submissions or unsuccessful Return presses pause input for 15 minutes. |
| AC-89 | x (tasks) | met | The owner can grant and revoke Can unlock per device. Turning it on requires local authentication. Existing control grants stay unchanged and the consent text explains the scope of access. |
| AC-90 | x (tasks) | met | After unlock, a visible banner names the controlling device within 2 seconds. Loss of the banner or authorization triggers immediate re-lock. Ordinary disconnects allow 45 seconds to reconnect. The helper also re-locks on unexpected exit and the host checks the result. |
| AC-91 | x (tasks) | met | Audit history records grant changes, unlock outcomes and re-lock failures without exposing password length or keystroke timing. No agent interface can request an unlock. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antonm5axproled | grep -q "D-19.5" .specweave/increments/1958-remote-unlock-l… |  |
| T-02 | done | claude@antonm5axproled | grep -qi "tier" .specweave/increments/1958-remote-unlock-lo… |  |
| T-03 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-04 | done | native1958 | cd repositories/anton-abyzov/specwithcode && bash native/sc… |  |
| T-05 | done | bridge1958 | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-06 | done | bridge1958 | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-07 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-08 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-09 | done | viewer1958 | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-10 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-11 | done | codex@antonm5axproled | grep -q "Can unlock" repositories/anton-abyzov/specwithcode… |  |
| T-12 | done | codex@antonm5axproled | grep -qi "verdict" .specweave/increments/1958-remote-unlock… |  |
| T-13 | done | codex@antonm5axproled | grep -qi "proof limit" .specweave/increments/1958-remote-un… |  |
| T-14 | done | claude@antonm5axproled | grep -qi "tier" .specweave/increments/1958-remote-unlock-lo… |  |
| T-15 | done | viewer1958 | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-16 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-17 | done | bridge1958 | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-18 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-19 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-20 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-21 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-22 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-23 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-24 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && bash native/sc… |  |
| T-25 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-26 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-27 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-28 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-29 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-30 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-31 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-32 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-33 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-34 | done | codex@antonm5axproled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |

34/34 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
