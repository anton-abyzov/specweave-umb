<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=d48a58873971609ac88392e93f35274e44e9e56b head=4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1 at=2026-12-29T04:50:49.142Z -->
# Review: 1921-update-readiness-delay, closing
Verdict: ship

Reviewer context: fresh session (`gemini-4-neon` on Antigravity, reading only on M5).

Reviewed commit: `4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1` (`anton-abyzov/persi` `main`, detached in `/Users/anton/.specwithcode/m4/scratch/2026-12-28-board-b/repositories/anton-abyzov/specwithcode`).

Increment change: `8f4f1a0392e413671e1b136ee52d018e32cf595e` (PR #1775, 7 files). Later commits touching those 7 files through `HEAD`: `ace1810cb4` (`ScheduledTaskTransfer.ts` and `ScheduledTaskRunner.test.ts` only; it adds machine-needs verification to outbound moves and `bringBack` and leaves the increment's `receive` guard and tests untouched).

Findings: 5 total (0 critical, 0 high, 1 medium, 4 low).

## Findings

### [medium] `scripts/studio-fleet/update.py:1112` snapshot loop misses `ValueError`, `KeyError` and `TypeError` caught by `wait_until_answering`

`wait_until_answering` (`scripts/studio-fleet/update.py:398`) catches `(AssertionError, OSError, ValueError, KeyError, TypeError, sqlite3.Error, subprocess.TimeoutExpired)` around `service_answers` -> `_service` -> `release_check.service`. `release_check.service` parses `installation.json`, the plist, and `server-runtime.json` (`scripts/studio-fleet/release_check.py:132,144,173-174`), which raise `json.JSONDecodeError` (`ValueError`), `KeyError`, or `TypeError` when a file is empty, truncated, or missing a key. The verification snapshot loop at `scripts/studio-fleet/update.py:1112` catches only `(AssertionError, OSError, sqlite3.Error, subprocess.TimeoutExpired)`.

Concrete failure: if a crashing restarted service leaves an empty or malformed `server-runtime.json`, `wait_until_answering` tolerates `JSONDecodeError` until `ready_by` and returns `None`, and then the verification snapshot at `scripts/studio-fleet/update.py:1106-1107` raises `JSONDecodeError` out of the `while True` loop before line 1116. The failure receipt omits `verificationSnapshotAttempts` and loses the startup-timeout vs. snapshot-failure classification (`failure['error']` becomes raw `JSONDecodeError`), and any transient parse error before `ready_by` aborts on attempt 1 instead of retrying.

Fix: catch `(AssertionError, OSError, ValueError, KeyError, TypeError, sqlite3.Error, subprocess.TimeoutExpired)` at `scripts/studio-fleet/update.py:1112`.

### [low] `scripts/studio-fleet/update.py:1171-1174` omits `verificationSnapshotAttempts` from verified receipts

`scripts/studio-fleet/update.py:1116` stores `progress['verificationSnapshotAttempts'] = snapshot_attempts` unconditionally after the snapshot loop. Failure receipts inherit it via `{**progress, ...}` (`scripts/studio-fleet/update.py:1191`), while verified receipts copy an explicit allowlist of keys from `progress` (`scripts/studio-fleet/update.py:1171-1174`) that does not include `'verificationSnapshotAttempts'`.

Concrete failure: when an update hits transient verification snapshot failures (such as repeated process-inventory timeouts) and succeeds on a later attempt, the verified receipt records an elevated `timings.readiness` with no `verificationSnapshotAttempts` field showing how many snapshot attempts ran.

Fix: add `'verificationSnapshotAttempts'` to the key tuple at `scripts/studio-fleet/update.py:1171-1174`.

### [low] `scripts/studio-fleet/test-update-apply.py:490-516` has no committed test for the AC-04 startup-timeout branch

Every updated readiness-failure test in `scripts/studio-fleet/test-update-apply.py` (lines 479-499, 500-516, 670-684, 707-712) uses the harness default `service_answers`, so `answering_pid` is non-null and only the `'Updated service answered, but verification snapshot failed: ...'` branch (`scripts/studio-fleet/update.py:1121`) is exercised. `test_a_service_that_never_answers_still_gets_its_full_read_and_rolls_back_on_a_mismatch` (`scripts/studio-fleet/test-update-apply.py:1273-1279`) fails `service_answers` but returns a valid snapshot with a mismatched `archiveSha256`, so it never enters lines 1117-1120.

Concrete failure: a regression that breaks the `'Updated service did not become ready within %d s; last snapshot: %s'` message or drops `verificationSnapshotAttempts` when `answering_pid is None` passes the committed test suite.

Fix: add a committed test in `scripts/studio-fleet/test-update-apply.py` where both `service_answers` and `snapshot_since` fail past `ready_by`, asserting the startup-timeout message and `verificationSnapshotAttempts == 1`.

### [low] `apps/web/src/components/serviceUpdateRunView.test.ts:227-248` omits the AC-03 overdue service-only test

AC-03 asks to exercise both combined and service-only updates in the web view tests. Both overdue assertions in `apps/web/src/components/serviceUpdateRunView.test.ts` test combined updates only: line 231 calls `estimateInstall(step!, at, helperStart + at, true)` and line 242 passes `{ ...estimating(), appTargetVersion: "1.0.70" }`.

Concrete failure: a regression that gates `leftMs: null` or `"Verifying update…"` on `appHalf` / `appTargetVersion !== null` passes the committed test suite.

Fix: add a committed test in `apps/web/src/components/serviceUpdateRunView.test.ts` calling `describeServiceUpdateRun(estimating(), helperStart + 120_000)` (where `appTargetVersion` is `null`) and asserting `"Verifying update…"`, `"2:00 elapsed."`, and no `/left|almost done/`.

### [low] `apps/server/src/scheduledTasks/ScheduledTaskRunner.test.ts:100-127` does not assert the AC-02 definition-row guard

`"reconciling the same runner leaves the verification baseline intact"` writes a record with `definitionHash: "definition"`, which executes the SQL at `apps/server/src/scheduledTasks/ScheduledTaskRunnerRecords.ts:244-249`, but only asserts `SELECT updated_at FROM scheduled_task_runners` (lines 117-125).

Concrete failure: removing `WHERE definition_hash IS NOT excluded.definition_hash` at `apps/server/src/scheduledTasks/ScheduledTaskRunnerRecords.ts:248` would cause identical reconciliations to rewrite `scheduled_task_copy_definitions` pages during update verification while the committed test still passes.

Fix: assert `total_changes()` (or `changes()`) stays unchanged across an identical write and increments when `definitionHash` changes.

## Judgment of ledger-noted ad hoc and reviewer-checked cases

1. **Overdue service-only update (`apps/web/src/components/serviceUpdateRunView.ts:282-307, 446-470`)**: **Right.** At line 303, `leftMs: inPhaseMs >= step.phaseExpectedMs ? null : leftMs` does not depend on `appHalf` (`run.appTargetVersion !== null`). With `appTargetVersion: null`, once `inPhaseMs >= step.phaseExpectedMs`, `estimateInstall` returns `leftMs: null` and bounded monotonic `progress <= 0.97`; `describeServiceUpdateRun` sets `left` to `null` (line 448), renders `"Verifying update…"` when `step.label === "readiness"` (lines 457-458) or `"Installing update…"` otherwise (line 459), and renders `"<elapsed> elapsed."` without remaining time or `"almost done"` (line 462). No other caller of `estimateInstall` exists under `apps/`.
2. **Startup-timeout message (`scripts/studio-fleet/update.py:392-400, 1077, 1095-1121`)**: **Right** for the caught exception classes `(AssertionError, OSError, sqlite3.Error, subprocess.TimeoutExpired)` and `previous service PID` (subject to the medium finding above for `ValueError`/`KeyError`/`TypeError`). When the service never answers before `ready_by`, `wait_until_answering` returns `None`, the snapshot loop runs once (`snapshot_attempts = 1`), assigns `last_refusal` on every non-success path, breaks at line 1114 (`time.monotonic() >= ready_by`), records `progress['verificationSnapshotAttempts'] = 1` at line 1116, and raises `'Updated service did not become ready within %d s; last snapshot: %s'` at lines 1118-1120. `describe_error` (`scripts/studio-fleet/update_receipt.py:9-14`) caps error text at 2,000 characters, and an audit of `assert`/`raise` sites across `update.py`, `release_check.py`, `update_read.py`, `quiescence.py`, `live_database.py`, `update_service.py`, and `database_continuity.py` found no database row contents in caught exception messages.
3. **Definition-row guard (`apps/server/src/scheduledTasks/ScheduledTaskRunnerRecords.ts:241-249`)**: **Right.** Table `scheduled_task_copy_definitions` (`apps/server/src/persistence/Migrations/077_ScheduledTaskCopyDefinitions.ts:15-18`) has only `(task_id TEXT PRIMARY KEY, definition_hash TEXT NOT NULL)`. When `record.definitionHash != null`, `INSERT INTO scheduled_task_copy_definitions (task_id, definition_hash) VALUES (...) ON CONFLICT (task_id) DO UPDATE SET definition_hash = excluded.definition_hash WHERE definition_hash IS NOT excluded.definition_hash` uses SQLite's NULL-safe `IS NOT` predicate and performs 0 row updates when the stored hash already matches, while updating when the hash changes. When `record.definitionHash == null`, `DELETE FROM scheduled_task_copy_definitions WHERE task_id = ...` modifies 0 rows if already absent. On `scheduled_task_runners`, lines 234-239 compare all 10 non-PK, non-`updated_at` columns from `076_ScheduledTaskRunners.ts:23-36` in matching order with row-value `IS NOT`.

## Acceptance criteria

| AC | Code at `HEAD` meets criterion | Committed test proving it |
| --- | --- | --- |
| AC-01 | Yes. `ScheduledTaskTransfer.ts:1080-1091` acquires `ServiceUpdateHold.optional` (provided in `server.ts:995,1355`), bypasses admission only for `request.op === "status"` (read-only in `ScheduledTaskRunnerReceive.ts:536-567`), guards all write ops (`runner-disarm`, `runner-rearm`, `runner-edit`, `runner-stage`, `runner-enable`, `runner-abort`, plus legacy `stage`, `enable`, `release`) with `updateHold.admit("scheduled-task.transfer", ...)`, and maps `ServiceUpdateInProgressError` to HTTP 503 (`awayRoutinesRoute.ts:54-55`). | `apps/server/src/scheduledTasks/ScheduledTaskRunner.test.ts:74-98` (`"a peer can inspect a runner but cannot change it during update verification"`). |
| AC-02 | Yes. `ScheduledTaskRunnerRecords.ts:234-239` guards `scheduled_task_runners` updates across all 10 non-PK, non-`updated_at` columns with row-value `IS NOT`, and lines 244-249 guard `scheduled_task_copy_definitions` with `WHERE definition_hash IS NOT excluded.definition_hash`. | Partial: `apps/server/src/scheduledTasks/ScheduledTaskRunner.test.ts:100-127` proves `scheduled_task_runners.updated_at` stays unchanged on identical write and changes on modified write. **No committed test** asserts the `scheduled_task_copy_definitions` definition-row guard. |
| AC-03 | Yes. `serviceUpdateRunView.ts:303` sets `leftMs: null` once `inPhaseMs >= step.phaseExpectedMs` regardless of `appHalf`, and lines 447-469 display elapsed time and `"Verifying update…"` (for `readiness`) without remaining time or `"almost done"`. | Partial: `apps/web/src/components/serviceUpdateRunView.test.ts:227-248` proves overdue combined updates (`appHalf = true`, `appTargetVersion: "1.0.70"`). **No committed test** covers an overdue service-only update (`appTargetVersion: null`). |
| AC-04 | Mostly yes (see medium finding at `update.py:1112` for `ValueError`/`KeyError`/`TypeError`, and low finding at `update.py:1171-1174` for verified receipts). `update.py:1077,1095-1121` distinguishes `answering_pid is None` from snapshot failure after readiness, records `verificationSnapshotAttempts` on failure receipts, and `describe_error` (`update_receipt.py:9-14`) carries no row contents. | Partial: `scripts/studio-fleet/test-update-apply.py:479-499,500-516,670-684,707-712` prove snapshot failure after readiness and `verificationSnapshotAttempts`. **No committed test** covers the startup-timeout path (`answering_pid is None`) or asserts row-content absence. |
| AC-05 | Continuity and rollback checks in `scripts/studio-fleet/update.py` are untouched by `8f4f1a0392` and subsequent commits through `HEAD`. Historical receipt comparison and attribution-limits reports could not be verified on this Mac. | Continuity and rollback suite: `scripts/studio-fleet/test-update-apply.py` (reported green in `reports/verify.md` via GitHub CI on `4d1c746ea044`). **No committed test** or local report artifact here verifies `reports/install-delay.md` or `reports/natural-recovery.md`. |

## What was not checked

- Could not read `reports/install-delay.md` (it lives on m4 and is not present in `/Users/anton/.specwithcode/m4/scratch/2026-12-28-board-b/.specweave/increments/1921-update-readiness-delay/reports/`).
- Could not read `reports/natural-recovery.md` (also listed in `spec.md` and T-05 `Files`, absent from `reports/` on M5) or the raw evidence logs on m4 (`/Users/antonabyzov/.specwithcode/m4/evidence/install-delay-20261217-193416` and `/Users/antonabyzov/.specwithcode/m4/evidence/1921-close-20261228`).
- Ran no test suites, builds, or live updates (reading-only review; relied on `reports/verify.md` CI evidence and code inspection).
- Did not run `specweave review --record` because the review instructions forbid changing the ledger; the caller can record this report against `4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1`.
