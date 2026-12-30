# Review: PR #1813 (1940 phase 1: Mac update helpers resource monitor, round 2)
Verdict: ship · risk: low · 4 files · 1 finding (0 critical, 0 high, 0 medium, 1 low)

- **Reviewer**: `gemini-4-neon` on Antigravity (Google), fresh independent session
- **Date**: December 18, 2026
- **PR**: https://github.com/anton-abyzov/persi/pull/1813 (`fix/mac-update-agent-resource-monitor`)
- **Reviewed commit**: `de4afac0268d4dbe4bb7b574074fb61cb74f4266` (base `f0dd51e1158a928fee078b431ff3b7c74a4ad2be`; round 1 `0008a44ae370c8bbdb73a5f04dd825a3dff89a1d`)
- **Increment**: `1940-mac-service-resource-monitor` (phase 1, AC-01 through AC-03, T-01 / T-02)
- **Diff scope**: `scripts/studio-fleet/quiescence.py`, `scripts/studio-fleet/update_service.py`, `scripts/studio-fleet/test-quiescence.py`, `docs/studio/updates.md` (+346 / -19)

## Disposition of Round 1 Findings

1. **[HIGH] `_reap_inventory` skipped kernel executable verification (`0008a44ae3`)** — **Resolved**.
   - `_reap_inventory` (`scripts/studio-fleet/quiescence.py:670-696`) now accepts `executable_reader` (passed by both `idle_providers` at `:853-854` and `reap_descendants` at `:962-963`) and runs `_assert_resource_monitor` with the service's argv, the monitor's argv, `executable_reader(monitor['pid'])`, and `KERNEL_PROCESS(monitor['pid'])`.
   - `_assert_resource_monitor` (`scripts/studio-fleet/quiescence.py:351`) now requires `isinstance(kernel_executable, str) and kernel_executable == posixpath.realpath(listed)` (`None` is rejected). Any `(AssertionError, OSError)` reading a monitor in `_reap_inventory` (`:693-694`) fails closed with `UnexpectedDescendants([monitor])`.
2. **[MEDIUM] Four refusal tests did not prove their stated refusal mechanisms (`0008a44ae3`)** — **Resolved**.
   - `test_anything_else_named_like_the_monitor_still_keeps_the_update_waiting` (`scripts/studio-fleet/test-quiescence.py:752-782`) now checks `500` is in `caught.exception.offenders` for every case.
   - `test_a_monitor_in_a_terminal_or_with_a_child_is_not_set_apart_anywhere` (`:784-795`) proves the structure checks directly through `resource_monitor_pids` (returning `set()` for both cases and `{500}` for the real monitor) as well as `capture` naming pid `500`.
   - `test_what_only_the_kernel_can_tell_refuses_in_a_capture_a_reap_and_the_idle_read` (`:797-820`) runs all six `KERNEL_LOOKALIKES` cases across `capture`, `reap`, and `idle read`, asserting `UnexpectedDescendants` with `offenders == [500]` and `table.signals == []`.
   - `test_a_monitor_that_exits_before_its_kernel_read_refuses_a_reap_by_name` (`:822-830`) tests an unreadable monitor in `reap_descendants`; `test_idle_providers_do_not_see_the_real_monitor` (`:888-893`) asserts `executable_reader` is actually called with `[500]`.
3. **[LOW] `_assert_resource_monitor` did not verify zero-argument `argv` or absence of a controlling terminal (`0008a44ae3`)** — **Resolved**.
   - `_assert_resource_monitor` (`scripts/studio-fleet/quiescence.py:350-352`) now requires `arguments == [listed]` and `known is not None and known[1] is False`.
4. **[LOW] Symlinked store resolution was not tested on disk (`0008a44ae3`)** — **Resolved**.
   - `test_a_store_reached_through_a_link_matches_as_the_file_system_resolves_it` (`scripts/studio-fleet/test-quiescence.py:832-857`) exercises a real `tempfile.TemporaryDirectory()` symlink parent on disk for both the matching release and a mismatched release.

## Findings

### [LOW] `KERNEL_PROCESS(monitor['pid'])` in `_capture` bypasses the `kernel()` churn check when a monitor exits mid-capture
- **Where**: `scripts/studio-fleet/quiescence.py:454-456` (compare `kernel()` at `:442-448` and `update.py:1368-1397`)
- **What happens**: `_capture` wraps `argv_reader` and `executable_reader` in `kernel(reader, target)`, which catches `AssertionError`, checks `assert tree() == first, 'Owned process identities changed during inventory'`, and classifies a vanished process as `BUSY_REFUSALS` (`REFUSAL busy AssertionError`). At `:456`, `KERNEL_PROCESS(monitor['pid'])` is called directly and returns `None` rather than raising `AssertionError` when the monitor exits in the narrow window after `executable_reader(500)` and before `KERNEL_PROCESS(500)`. `_assert_resource_monitor` then raises `UnexpectedDescendants([monitor])` (`'Owned service has unexpected descendants'`) instead of `'Owned process identities changed during inventory'`.
- **Verified**: Reproduced against `de4afac026` with a monitor exiting at each read boundary in `_capture`:
  - before `argv_reader`: `AssertionError('Owned process identities changed during inventory')`
  - before `executable_reader`: `AssertionError('Owned process identities changed during inventory')`
  - before `KERNEL_PROCESS`: `UnexpectedDescendants('Owned service has unexpected descendants')`
  - before `second = tree()`: `AssertionError('Owned process identities changed during inventory')`
- **Impact**: Fail-closed and non-blocking. Neither `update_apply.py:94` (`PASSING_CHILD_REFUSALS`) nor `update_agent.py:85` (`PROCESS_REFUSALS`) strands on `'Owned service has unexpected descendants'`; the only effect is a `REFUSAL descendants studio-resource-monitor=1 pid:<pid>` log line (and a one-time quiet-window reset in `idle_agents.py:165` if an idle window was active) instead of `REFUSAL busy`.
- **Fix (optional)**: Check `known = KERNEL_PROCESS(monitor['pid'])` and, if `known is None`, run `assert tree() == first, 'Owned process identities changed during inventory'` before calling `_assert_resource_monitor` (a live process with `known is None`, such as off macOS, still keeps `tree() == first` and refuses with `UnexpectedDescendants([monitor])`).

## Audit of Specific Questions

1. **Can anything that is not the service's own helper still be set apart in any reader?**
   - **No.** Every decision-making reader (`_capture`, `assert_quiescence`, page-mode `passing` capture, `idle_providers`, `reap_descendants`) now gates on both `_resource_monitors` (direct child, same uid, leaf with no children, exact store/release/arch regex, max 1) and `_assert_resource_monitor` (running release matches `service_arguments[1]`, exact `[listed]` kernel argv, `proc_pidpath == realpath(listed)`, readable Darwin `PROC_PIDTBSDINFO` with no controlling terminal). `stop_server_browser` (`quiescence.py:554`) never signals monitors and is bracketed before (`:616`) and after (`:626`) by `_capture`.
2. **Does the stricter proof refuse the real helper in any normal case?**
   - **No.** Verified against the actual runtime stack:
     - `release_check.py:162` and `install.py:226` pin `launch.sh` to `[node, <release>/bin.mjs, 'start', ...]`, so `service_arguments[1]` is always `<release>/bin.mjs`.
     - `NativeTelemetryClient.ts:606` (`ChildProcess.make(executablePath, [], ...)`) spawns via `@effect/platform-node-shared` `NodeChildProcessSpawner.js:267` with `detached: true` (`nodeChildProcessSpawner.js:2`) and `shell: undefined`. Verified empirically on macOS with Node 22 and an ad-hoc signed binary at both real and symlinked parent paths: `ps -ww -axo comm=` equals `executablePath`, `read_argv` returns `[executablePath]`, `read_executable` (`proc_pidpath`) equals `realpath(executablePath)`, and `kernel_process` returns `(birth, False)` (no controlling terminal).
     - `native/resource-monitor/src/main.rs` and `machine.rs` do not spawn child processes in production (`Command::new("/bin/sh")` at `machine.rs:1288` is inside `#[test]`).
     - A monitor restarting or stopping between snapshot and apply leaves `quiescence_core` unchanged (`test-quiescence.py:744-750`). Off macOS, `kernel_process` returns `None` and fails closed consistently with `_idle_server` and `relay_ownership`; unit tests mock `KERNEL_PROCESS` in `ResourceMonitorQuiescence.setUp`.
3. **Is any reader of the service's tree still inconsistent?**
   - **No blocking inconsistencies.** `update_service.descendant_names` (`scripts/studio-fleet/update_service.py:198-221`) is called only as a fallback in `update.py:1377` (`offender_names(error) or descendant_names(...)`) to format refusal diagnostics after a check has already refused. When `_assert_resource_monitor` rejects a lookalike, `offender_names(error)` already populates `studio-resource-monitor=1 pid:<pid>` so `descendant_names` is not invoked. Keeping `descendant_names` `ps`-only matches `managed_tunnel_pids` and `server_browser_pids` and preserves its no-argv privacy guarantee. I agree with the author's design.
4. **Do the tests prove what they claim?**
   - **Yes.** All 13 test methods in `ResourceMonitorQuiescence` (`scripts/studio-fleet/test-quiescence.py:681-902`) assert the specific failure mode, offending PID, signal list, or reader invocation claimed.

## Verification Run

Executed focused tests from `/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-916ec78c/repositories/anton-abyzov/specwithcode/scripts/studio-fleet` on commit `de4afac0268d4dbe4bb7b574074fb61cb74f4266`:

- `python3 -B test-quiescence.py`: 71 tests OK (0.279 s)
- `python3 -B test-reap.py`: 50 tests OK (407.208 s)
- `python3 -B test-idle-agents.py`: 43 tests OK (2.481 s)
- `python3 -B test-update-page-mode.py`: 46 tests OK (153.542 s)
- `python3 -B test-update-refusal.py`: 18 tests OK (4.917 s)
- Empirical macOS check with Node `child_process.spawn` at real and symlinked parent paths: `argv == [ps]`, `proc_pidpath == realpath(ps)`, `kernel_process()[1] is False`.
- Empirical exit-timing check across `_capture` read boundaries confirming the Low finding at `quiescence.py:456`.
