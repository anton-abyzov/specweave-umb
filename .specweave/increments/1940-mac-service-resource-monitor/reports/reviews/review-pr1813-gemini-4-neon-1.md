# Review: PR #1813 (1940 phase 1: Mac update helpers resource monitor)
Verdict: fix first · risk: high · 4 files · 4 findings (0 critical, 1 high, 1 medium, 2 low)

- **Reviewer**: `gemini-4-neon` on Antigravity (Google), fresh independent session
- **Date**: December 18, 2026
- **PR**: https://github.com/anton-abyzov/persi/pull/1813 (`fix/mac-update-agent-resource-monitor`)
- **Reviewed commit**: `0008a44ae370c8bbdb73a5f04dd825a3dff89a1d` (base `f0dd51e1158a928fee078b431ff3b7c74a4ad2be`)
- **Increment**: `1940-mac-service-resource-monitor` (phase 1, AC-01 through AC-03, T-01 / T-02)
- **Diff scope**: `scripts/studio-fleet/quiescence.py`, `scripts/studio-fleet/update_service.py`, `scripts/studio-fleet/test-quiescence.py`, `docs/studio/updates.md` (+251 / -15)

## Findings

### [HIGH] `_reap_inventory` skips kernel executable verification, letting a spoofed `ps comm` child bypass `idle_providers` and `reap_descendants`
- **Where**: `scripts/studio-fleet/quiescence.py:682`, `scripts/studio-fleet/quiescence.py:345`, `scripts/studio-fleet/quiescence.py:839`, `scripts/studio-fleet/quiescence.py:948`
- **What happens**:
  - `_reap_inventory` calls `_assert_resource_monitor(argv_reader(pid), None, monitor)` (`quiescence.py:682`), and `_assert_resource_monitor` accepts `kernel_executable in (None, posixpath.realpath(listed))` (`quiescence.py:345`).
  - On macOS, `/bin/ps -ww -axo pid=,ppid=,uid=,lstart=,comm=` (`quiescence.py:98`) prints `argv[0]`, not the kernel vnode path (verified on this Mac: `exec -a /fake/path/studio-resource-monitor /bin/sleep 5` prints `comm=/fake/path/studio-resource-monitor` while `proc_pidpath` returns `/bin/sleep`).
  - Any direct child of the Node service owned by the same user (for example, a shell in a `node-pty` terminal running `exec -a <running-release>/resource-monitor/darwin-arm64/studio-resource-monitor <cmd>`) satisfies `_resource_monitors` structurally and passes `_assert_resource_monitor(..., None, monitor)` without `proc_pidpath` ever being called.
- **Concrete failure modes (reproduced against commit `0008a44ae370c8bbdb73a5f04dd825a3dff89a1d`)**:
  1. `idle_providers` (`quiescence.py:833-852`) returns `{}` (idle) instead of raising `UnexpectedDescendants([500])`. As a result, `database_restart.py:217` (`quiet()`) concludes no user work runs and restarts the service, cutting off live user work; `idle_agents.py:207,213` fails to reset the quiet window and proceeds to reap idle provider servers despite an unrecognized non-monitor child running directly beneath the service.
  2. `reap_descendants` (`quiescence.py:912-965`) spares the spoofed process (`processCount: 0`, no signals) instead of raising `UnexpectedDescendants([500])`, breaking AC-02 and leaving a held reap reporting 0 survivors while the next `capture_quiescence` refuses on pid 500.
- **Fix**: Both callers of `_reap_inventory` (`idle_providers` at `quiescence.py:839` and `reap_descendants` at `quiescence.py:948`) already receive `executable_reader` (defaulting to `read_executable`). Pass `executable_reader` into `_reap_inventory`, call `_assert_resource_monitor(argv_reader(pid), executable_reader(monitor['pid']), monitor)` at line 682, and tighten line 345 to `kernel_executable == posixpath.realpath(listed)` (remove `None` from the allowed values).

### [MEDIUM] Four refusal tests in `ResourceMonitorQuiescence` do not prove the stated refusal mechanism
- **Where**: `scripts/studio-fleet/test-quiescence.py:748-765`, `scripts/studio-fleet/test-quiescence.py:802-817`
- **What happens**:
  1. In `test_anything_else_named_like_the_monitor_still_keeps_the_update_waiting`, `'started in a terminal'` (`test-quiescence.py:748-749`, adds pid `110` `/bin/zsh` as parent of `500`) and `'a process beneath it'` (`test-quiescence.py:750`, adds pid `501` `/bin/sh` as child of `500`) only assert `assertRaisesRegex(AssertionError, 'unexpected')` without inspecting `caught.exception.offenders`. Even if `item['parent'] == root_pid` or `item['pid'] not in parents` were removed from `_resource_monitors`, pid `110` and pid `501` still trigger `UnexpectedDescendants` on their own and both subtests still pass (while silently breaking `reap_descendants` and `descendant_names`).
  2. `test_a_reap_refuses_and_signals_nothing_when_the_monitor_is_not_the_running_release_s` (`test-quiescence.py:802-809`) tests only a mismatched `service_argv`, never a spoofed `ps comm` with a different kernel executable (`kernel={500: '/bin/sleep'}`).
  3. `test_idle_providers_do_not_see_the_monitor_and_still_refuse_a_lookalike` (`test-quiescence.py:811-817`) mutates `values[500]['executable'] = '/tmp/studio-resource-monitor'`, which fails `_resource_monitors`'s regex and never reaches `_assert_resource_monitor`. Neither a mismatched release nor a spoofed kernel executable is tested on `idle_providers`, and the happy-path call at line 813 never invokes its `executable_reader`.
- **Fix**: Assert `UnexpectedDescendants` with `500 in {item['pid'] for item in caught.exception.offenders}` across all cases in `test_anything_else_named_like_the_monitor_still_keeps_the_update_waiting`, and add spoofed-kernel (`kernel={500: '/bin/sleep'}`) and mismatched-release refusal cases to both `reap_descendants` and `idle_providers` tests.

### [LOW] `_assert_resource_monitor` does not verify zero-argument `argv` or absence of a controlling terminal
- **Where**: `scripts/studio-fleet/quiescence.py:333-346` (compare comment at `:292`, `_assert_managed_tunnel` at `:283-284`, `_idle_server` at `:780-785`)
- **What happens**: The doc comment at `quiescence.py:292` states `"started directly by the service with no arguments"`, matching `NativeTelemetryClient.ts:606` (`ChildProcess.make(executablePath, [], ...)` over pipes, no TTY). `native/resource-monitor/src/main.rs:795` ignores CLI arguments and stays alive until stdin EOF. If the service's own monitor is not running (during restart backoff or after 5 crashes in 60 s -> `unavailable` in `NativeTelemetryClient.ts:761-773`) and a user runs `exec <running-release>/resource-monitor/darwin-arm64/studio-resource-monitor [args]` in a Persi `node-pty` terminal, quiescence treats it as the service's monitor and restarting the service kills that terminal. Severity is low once the High finding above is fixed because `proc_pidpath` pins the binary to the read-only telemetry helper itself.
- **Fix**: Pass `argv_reader(monitor['pid'])` into `_assert_resource_monitor` and require `isinstance(monitor_arguments, list) and len(monitor_arguments) == 1` (and optionally reject `KERNEL_PROCESS(monitor['pid'])[1]` when on Darwin, matching `_idle_server`).

### [LOW] Real symlinked store / migrated-home resolution is not tested on disk
- **Where**: `scripts/studio-fleet/test-quiescence.py:773-783`
- **What happens**: `test_the_legacy_store_and_the_branded_store_of_a_legacy_home_are_known` uses nonexistent `/private/person/...` paths where `posixpath.realpath` is a no-op.
- **Fix**: Add a `tempfile.TemporaryDirectory()` test with a real symlinked store or home (mirroring `/var` -> `/private/var` and `migrate_home.py` `~/.specweave-studio` -> `~/.specwithcode`) where `service_arguments[1]` and `launch.sh` use the symlinked path while `ps`/`proc_pidpath` report the resolved path.

## Area-by-Area Verification

1. **Matching logic (`quiescence.py:299-346`)**:
   - `_resource_monitor_executable` uses `re.escape(store)` + `/releases/[0-9a-f]{20}/resource-monitor/darwin-(?:arm64|x64)/studio-resource-monitor` with `.fullmatch(...)` (`quiescence.py:329`), rejecting traversal, non-digest release names (`current`), Linux helpers, and trailing/leading garbage.
   - `RESOURCE_MONITOR_MAX = 1`, direct child (`parent == root_pid`), matching `uid`, leaf (`pid not in parents`), no loosening for unrelated children.
   - Broken in `_reap_inventory` due to `kernel_executable=None` (High finding above); minor argv/TTY omission (Low finding above).
2. **Real Mac service matching**:
   - Verified against `apps/server/src/resourceTelemetry/ResourceMonitorBinary.ts:157`, `apps/server/src/resourceTelemetry/NativeTelemetryClient.ts:606`, `scripts/studio-fleet/install.py:226`, `scripts/studio-fleet/release_check.py:162`, `scripts/studio-fleet/studio_paths.py`, `scripts/studio-fleet/bundle.mjs:113`, `scripts/studio-fleet/resource-monitor-helper.mjs:31`, `scripts/studio-fleet/migrate_home.py`, and built `apps/server/dist/binCli-*.mjs` (co-located beside `bin.mjs`, so `import.meta.dirname` resolves directly to `<real release>`).
   - `_release_stores(home)` includes `root/install`, `user/.specwithcode/install`, `user/.local/share/specweave-studio`, and `posixpath.realpath` of each, covering branded homes, legacy homes, migrated symlinked homes, and symlinked parent directories.
3. **All process-tree readers**:
   - `_owned_tree` 7-tuple return verified across `_capture` (`quiescence.py:429,461`), `stop_server_browser` (`quiescence.py:546`, index `[4]`), `_reap_inventory` (`quiescence.py:678`), and tests (`test-idle-agents.py:390,490`, `test-reap.py:242`).
   - `update_apply.py` page mode: `_owned_tree` strips `monitors` from `others` (`quiescence.py:399-400`) before `passing` is populated (`:401-404`), so the real monitor never enters `passing` and `_children_exit` never waits for it; a fake monitor is refused by `_assert_resource_monitor` in `_capture`.
   - `update_service.py:214-217`: `resource_monitor_pids` added to `spared` consistently with `managed_tunnel_pids` and `server_browser_pids`, with the `or tree` fallback preserving `studio-resource-monitor=1` when nothing else is present.
   - `apps/server/src/serviceUpdate/ServiceUpdateDescendants.ts:55-61`: already lists `"studio-resource-monitor"` in `ACCEPTED_CHILDREN`.
   - `database_restart.py:217`, `idle_agents.py:207,213`, and `reap_descendants` (`quiescence.py:948`) are all affected by the High finding in `_reap_inventory`.
4. **T-01 claim and version floor**:
   - Verified true. `update_request.AGENT_FILES` (`scripts/studio-fleet/update_request.py:417-420`) excludes `quiescence.py`, `update.py`, and `update_service.py`. `update_agent.py` (`extract_helpers`, `verify_helpers`, `helper_command` at `:977`, `update_agent_reap.py:130`) and `remote_update.py:164,196,205,211` execute snapshot, reap, and apply from the target release's `deployment-helpers` archive (`updates/helpers/<target-version>/`).
   - No version floor is required in the update plan. Paths where code older than phase 1 still reads a service running the helper:
     1. Downgrading a phase-2 Mac service to a release older than phase 1 (target helpers archive is pre-phase-1).
     2. Running `scripts/studio-fleet/update.py` directly from a local git checkout older than phase 1 against a phase-2 service.
   - Both paths refuse safely at snapshot without losing work. Rolling out phase 1 fleet-wide before phase 2 (per T-01 and AC-04) keeps rollback/downgrade to the phase-1 release safe.
5. **Audit of `ResourceMonitorQuiescence` tests (`test-quiescence.py:681-825`)**:
   - Contains 11 test methods (with 16 refusal subtests in `test_anything_else_named_like_the_monitor_still_keeps_the_update_waiting`). Positive tests (`701`, `712`, `718`, `726`, `790`, `819`) and `test_a_refused_lookalike_is_named_by_pid` (`767`) prove their stated assertions; gaps are documented in the Medium and Low findings above.

## Verification Run

Executed focused tests from `/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-916ec78c/repositories/anton-abyzov/specwithcode/scripts/studio-fleet` on commit `0008a44ae370c8bbdb73a5f04dd825a3dff89a1d`:

- `python3 -B test-quiescence.py`: 69 tests OK (0.339 s)
- `python3 -B test-reap.py`: 50 tests OK (514.007 s)
- `python3 -B test-idle-agents.py`: 43 tests OK (4.098 s)
- `python3 -B test-update-page-mode.py`: 46 tests OK (114.561 s)
- `python3 -B test-update-refusal.py`: 18 tests OK (5.278 s)
- Empirical repro (`python3 -B -c ...` importing `quiescence` with `ps comm=MONITOR` and `executable_reader -> '/bin/sleep'`): `capture_quiescence` raised `UnexpectedDescendants([500])`; `idle_providers` returned `{}` and `reap_descendants` returned `processCount: 0, signals: []`.
