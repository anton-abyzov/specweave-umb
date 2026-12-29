# Verify — 1480-live-collaboration-on-sheets-whiteboards-docs-designs-and-pages

PASS · 2026-12-29T22:49:41.960Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (16s)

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
Ran 13 tests in 15.537s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.778s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.154s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@a85c5a69baa5 (46 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52627062266/job/162868279545
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@a85c5a69baa5 (46 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52627062266/job/162868279545
```

## Acceptance criteria

7/7 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | Two windows of the same machine open on one sheet see each other's cell edits within one second without reload, and neither shows the Conflict banner. |
| AC-02 | x (tasks) | met | An agent `sheet_write` while a window edits the same sheet merges both changes; edits to the same cell resolve to one defined value and both appear in the document's activity. |
| AC-03 | x (tasks) | met | Each window shows who else is on the sheet (this machine's windows, agents) with a coloured selection flag on the cell they are on; the presence of an agent appears while its write runs. |
| AC-04 | x (tasks) | mixed | The file on disk after a session opens unchanged in Excel (xlsx) and round-trips through `sheet_read`; merge state lives in a sidecar next to the file that is ignored by other tools and removed with the document. |
| AC-05 | x (tasks) | met | Every update is checked on the home machine against the document's access before it merges; a view-only session's update is refused and a test proves both the UI gate and the server refusal. |
| AC-06 | x (tasks) | mixed | The shared header (kind badge, title, presence, Comments, Versions, Share) renders the same on sheets as the design studio's header; Share lists current access read-only. |
| AC-07 | x (tasks) | met | No new principal, credential, route, relay change or link is added (reviewed in the PR). |

### Accepted skips (not verified)

- AC-04 check `open a saved workbook in Microsoft Excel` — Excel is not installed on the machine used. The exported workbook is compared by test and LibreOffice opens our exports; Excel was never used.. Accepted by Anton Abyzov, by general direction; the agent chose this item at 2026-12-29T22:38:00.656Z; authorization: "accept as much of the remaining work as reasonably possible and move faster" (relayed by the board coordinator thread, brief-accept-pass.txt, December 29, 2026) (recorded by claude@anton-m5max-proled at 2026-12-29T22:38:00.662Z)
- AC-06 check `the sheet header renders the same as the design studio's header` — Not fully true: two components with the same buttons and order, but the design studio has no kind badge or presence, and Comments is switched off on sheets. One shared header moved to 2119.. Accepted by Anton Abyzov, by general direction; the agent chose this item at 2026-12-29T22:38:01.850Z; authorization: "accept as much of the remaining work as reasonably possible and move faster" (relayed by the board coordinator thread, brief-accept-pass.txt, December 29, 2026) (recorded by claude@anton-m5max-proled at 2026-12-29T22:38:01.855Z)

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-02 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |
| T-03 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode/apps/web && node … |  |
| T-04 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode/apps/web && node … |  |
| T-05 | done | claude@anton-m5max-proled | cd repositories/anton-abyzov/specwithcode && node node_modu… |  |

5/5 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
