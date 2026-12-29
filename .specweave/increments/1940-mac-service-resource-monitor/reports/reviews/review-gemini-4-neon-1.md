<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=dc8dc56cb98dd75825de712fc30dba1cb7a7fd9a head=7a8c5df3392ea8bb10331470069c06669830eaf8 at=2026-12-29T13:53:26.769Z -->
# Review: 1940 Name the refusing processes in update receipts (PR #2230)
Verdict: ship · risk: low · 2 files · 1 finding (1 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity reviewing Claude Opus 5.6, commit `7a8c5df3392ea8bb10331470069c06669830eaf8`)

## Scope and Checks

Reviewed diff `origin/main...7a8c5df3392ea8bb10331470069c06669830eaf8` (`fix/1940-receipt-names-processes`) in `anton-abyzov/persi`:

- `scripts/studio-fleet/update_receipt.py:9-16` (`describe_error`)
- `scripts/studio-fleet/test-update-refusal.py:165-178` (`test_a_receipt_names_the_processes_that_refused`)

Verification run against `7a8c5df3392ea8bb10331470069c06669830eaf8` in a clean scratch export:

- `python3 -B scripts/studio-fleet/test-update-refusal.py` — 19 tests OK
- `python3 -B scripts/studio-fleet/test-quiescence.py` — 71 tests OK
- `python3 -B scripts/studio-fleet/test-update-quiescence.py` — 19 tests OK
- `python3 -B scripts/studio-fleet/test-fleet-health.py` — 30 tests OK
- Direct verification of `describe_error` with 200 offenders (60-char basenames): 597 chars, ends with `and 192 more]`, strips directory path; both current `update_agent_recovery.refused_before_restart` and frozen `test-fixtures/agent-1.0.65/update_agent_recovery.refused_before_restart` return `True`, and `refusal_proof` returns `None` on both.

## Checklist Audit

1. **Receipt `error` / `rollbackError` readers:** All readers classify refusals identically with the trailing ` [pid N name (parent M)]` suffix.
   - `scripts/studio-fleet/update_agent_recovery.py:422-425` (`refused_before_restart`): substring match (`phrase in error`) against `RETRYABLE_REFUSALS + PROCESS_REFUSALS`; `'rollbackError'` is checked by key presence only (`:425`, `:562`, `:584`).
   - `scripts/studio-fleet/update_agent_recovery.py:432-437, 448` (`refused_unchanged` / `refusal_proof`): 5-key set is unchanged; matches `startswith('AssertionError: ' + reason)` for `RETRYABLE_REFUSALS`, so `UnexpectedDescendants` stays `None` as before. `:787-791` (`disk_refusal`) matches `startswith('AssertionError: ' + DISK_REFUSAL)`, unaffected.
   - `scripts/studio-fleet/test-fixtures/agent-1.0.65/update_agent_recovery.py:229-232, 245-251, 359` and `scripts/studio-fleet/test-fixtures/agent-1.0.65/update_agent.py:70-71, 1196-1210`: identical substring, prefix, and key-presence logic.
   - `scripts/studio-fleet/update_agent.py:1132, 1149, 1185, 1194` and `scripts/studio-fleet/update_agent_pause.py:114-142`: delegates receipt checks to `update_agent_recovery.py`; `refusal_reason` parses helper stdout/stderr, not receipts.
   - `scripts/studio-fleet/fleet_health.py:252-258`: reads `receipt.get('error')` into `details['receiptError']` for display; classification depends on `last.get('result')` and `receipt.get('rollback')`.
   - `scripts/studio-fleet/fleet_rollout.py:1112-1113, 1135-1141`: does not read receipt JSON files, only reports receipt paths from `lastInstall`.
   - `scripts/studio-fleet/release_retention.py:558`, `scripts/studio-fleet/install_progress.py:146-156`, `scripts/studio-fleet/rehearse_update.py:381`: key-presence, non-error fields, or display only.
   - `apps/server/src/releases/ReleaseRunService.ts:80-85, 108-109`, `apps/desktop/src/updates/serviceInstallMarker.ts:78-119`, `apps/web/src/components/sidebar/SidebarRestartToUpdate.logic.ts:723-744`: server only decodes `phase`, `timings`, `verifiedAt` for verified receipts; desktop only reads `helperPid`; web does not read receipt JSON files.
2. **No argument, path, or secret leakage:** `scripts/studio-fleet/quiescence.py:98` queries `/bin/ps -ww -axo pid=,ppid=,uid=,lstart=,comm=` (never `args=` / `argv[1:]`), and `quiescence.py:48-49` applies `posixpath.basename` plus `re.sub(r'[^A-Za-z0-9._+-]', '_', ...)[:40] or '_'`. Directory paths and normal `argv[1:]` never reach the receipt. See low finding below for processes that rewrite `argv[0]` / `process.title` on macOS.
3. **Bounded text:** `scripts/studio-fleet/update_receipt.py:13-16` caps `message` at 2,000 chars (`+ '...'`), and `quiescence.py:37, 48-55` caps `error.detail()` to `OFFENDERS_SHOWN = 8` entries of 40-char basenames plus `' and %d more'` (~597 chars for 200 offenders with 60-char basenames). Total length stays bounded well below agent JSON/receipt limits (`4 << 20` / `64 << 20`).
4. **Test coverage:** `scripts/studio-fleet/test-update-refusal.py:165-178` verifies the exact `write_preflight_failure` receipt `error` format, directory-path stripping to basename, 5-key schema preservation, `PROCESS_REFUSALS` matching, and empty-`offenders` omission.

## Findings

## [low] scripts/studio-fleet/quiescence.py:49, 98 and scripts/studio-fleet/update_receipt.py:15 macOS `ps -o comm=` exposes process-mutated `argv[0]` / `process.title`
On macOS, `/bin/ps -ww -axo pid=,ppid=,uid=,lstart=,comm=` reports `argv[0]`, not kernel `p_comm` (`ucomm=`). Verified locally on macOS with `node -e 'process.title = "node --api-key=sk-secret12345"'`: `ps -o comm=` emits `node --api-key=sk-secret12345`, and `UnexpectedDescendants.detail()` sanitizes that to `node_--api-key_sk-secret12345` (up to 40 chars). Standard `argv[1:]` arguments and directory prefixes are never exposed, and this behavior is pre-existing in `quiescence.py:49, 98` (already written to `REFUSAL` lines and `pageChildRefusals`), but `update_receipt.py:15` now also writes it into `receipt['error']` and `receipt['rollbackError']` (`0o600` local files). If a future hardening pass wants strict immunity against `setproctitle`/`process.title`, resolve the basename from the kernel executable path or `ucomm=`.

Nits: `scripts/studio-fleet/update_receipt.py:15` appends `error.detail()` after the 2,000-char cap and duck-types `offenders` without checking `callable(getattr(error, 'detail', None))` (safe today since `UnexpectedDescendants` is the only class with `.offenders`); `scripts/studio-fleet/test-update-refusal.py:165-178` does not directly exercise `OFFENDERS_SHOWN` (>8) truncation or invoke `update_agent_recovery.refused_before_restart` end-to-end on the written receipt.
