# Resource monitor for the Mac service

## Problem

A Mac that runs Persi as a service from the release archive (`studio-<version>-<commit>.tar.gz`, the fleet's M1, M3 and M4 services) has no machine-resource readings: the archive has no `studio-resource-monitor` helper, so every reading says "The resource monitor is not running on this machine." Increment 1937 put the helper into the Linux archives and deliberately left macOS out.

The helper cannot simply be added. The Mac update agent treats every process beneath the service that it does not know as unfinished work: `scripts/studio-fleet/quiescence.py` `_owned_tree` accepts only the supervisor (`/usr/bin/caffeinate`), the service's own server browser and its own tunnel; `idle_provider_trees` and `update_service.py` `descendant_names` do the same. The server starts the helper at boot and restarts it when it dies (`apps/server/src/resourceTelemetry/NativeTelemetryClient.ts`). With the helper in the archive, the agent already installed on each Mac would refuse the update to that release after the restart, fail the rollback, and refuse every later update. Found by review of app PR 1802 on December 18, 2026 and confirmed in the code.

What already works: a macOS arm64 archive with the helper, extracted into a clean folder and run as a private server, served 10 of 10 frames with status `ok` (1937 `reports/macos-clean-extract.json`).

## Scope

In, phase 1: the Mac update agent sets the service's own resource monitor apart, as it does the tunnel, in every place that reads the service's process tree; tests; nothing else about the tree checks changes. In, phase 2, only after phase 1 is confirmed installed on every affected Mac: the macOS archive carries the helper, the archive check takes a reading from it, and a live reading confirms it on a fleet Mac.

Out: any loosening for other children; Linux (done in 1937); the desktop app (carries its own helper); forced updates or special releases.

## Acceptance Criteria

- [ ] AC-01: A direct child of the service, owned by the service's user, whose executable is exactly `<install root>/releases/<20 hex>/resource-monitor/darwin-(arm64|x64)/studio-resource-monitor` of the running release, with nothing beneath it, is set apart in `_owned_tree`: never work, never in `passing`, never stopped or waited for. At most one.
- [ ] AC-02: The same process is refused, as today, when any part differs: another path or release folder, another user, not a direct child, a child beneath it, a second copy, or the same basename elsewhere. Tests cover each case.
- [ ] AC-03: `idle_provider_trees`, the page-mode proof after a restart (`update_apply.py`), the reap inventory and `update_service.py` `descendant_names` treat the set-apart helper consistently; the existing quiescence, page-mode and update tests pass unchanged apart from added cases.
- [ ] AC-04: The agent release with AC-01 to AC-03 is confirmed installed (agent record version) on every Mac that runs the service from the archive, by a supported read, before phase 2 merges. The confirmation names each machine and version.
- [ ] AC-05: `release.sh` builds the macOS helper and `bundle.mjs` carries it in the macOS archive; `bundle.mjs` no longer accepts `--no-resource-monitor`; `verify-bundle.mjs` requires the helper on every platform and takes a reading from the macOS one.
- [ ] AC-07: Each phase has an independent review by Gemini 4 Neon with no open high finding and green required CI before merge.

## Scope narrowed on December 29, 2026

Anton's general direction, relayed by the M5 project coordinator, is to close shipped work and move what is left to a named follow-up. The board agent chose this item. Anton did not name it.

- Criterion AC-06 (every Mac updates to the monitor release and the one after it without a refusal, and a live reading matches macOS) and its task T-06 moved whole to `2115-mac-update-refusals-with-monitor`. It is not met: M1 needed three attempts at 1.3.15, and update refusals still happen on M1, M3 and M4. The evidence points away from the normal monitor but does not rule a second copy out (`reports/refusals-2026-12-29.md`). The live reading part passed on M1 on December 24, 2026, on 1.3.31.
- The open question about a version floor was settled in T-01: none is needed, because the process check runs from the helpers of the release being installed (`reports/t01-update-path.md`).

## Approach

Phase 1, `scripts/studio-fleet/quiescence.py`: a `_resource_monitors(root_pid, uid, executable, descendants)` beside `_managed_tunnels`, matching by structure and by the release folder of the service's own `bin.mjs` (taken from the verified service command, not from `ps comm` alone), filtered out of `others` right after the tunnels in `_owned_tree`. A capture also proves the kernel executable of the matched process, as `_assert_managed_tunnel` does. `update_service.py` `descendant_names` leaves it out the way it leaves out the tunnel. Tests in `test-quiescence.py`, `test-update-quiescence.py`, `test-update-page-mode.py`.

The helper exits when the service closes its input, so the restart replaces it; the agent neither signals nor waits for it. Confirm that an old helper still exiting right after the restart cannot be read as a leftover of the new service (it is a child of the old process, already gone from the new tree).

Phase 2 reverts 1937's macOS exception: `release.sh` `stage_bundle` builds `darwin-arm64` with `resource-monitor-helper.mjs build`, `bundle.mjs` and `verify-bundle.mjs` require a helper everywhere.

Order matters: the agent that applies release N is the one installed by release N-1. Phase 1 must be the installed agent on a Mac before that Mac is offered an archive with the helper. A Mac that skipped the phase 1 release would be stranded, so AC-04 is a hard gate and phase 2 also needs a floor: the update plan must not offer the phase 2 archive to an agent older than phase 1. Check how `make_update_plan.py` and `update_request.AGENT_RECORD` can express that; if they cannot, that is a task of its own.

Risks: this is the code that decides whether a Mac service may restart. A wrong match strands a machine or lets real work be cut off. Hence exact-path matching, one process, no children, kernel-proved executable, and tests for every refusal.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Two releases, agent first → yes (coordinator's instruction, December 18, 2026).
- D-02 Match by exact release path and structure, not by basename → yes.
### Open
- Whether the update plan can refuse the phase 2 archive to an older agent, or needs a new field. Settle in T-01.

## Tasks

### T-01 Read the update path and settle the version floor
- AC: AC-04 | Files: .specweave/increments/1940-mac-service-resource-monitor/reports/ | Test: python3 -B repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-update-agent-refresh.py

### T-02 Set the helper apart in the Mac update agent
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-fleet/quiescence.py, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/update_service.py, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-quiescence.py, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-update-quiescence.py, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-update-page-mode.py | Test: bash repositories/anton-abyzov/specwithcode/scripts/studio-fleet/run-tests.sh

### T-03 Review, CI and merge of phase 1
- AC: AC-07 | Files: .specweave/increments/1940-mac-service-resource-monitor/reports/ | Test: gh pr checks <pr> --required

### T-04 Confirm the phase 1 agent on every affected Mac
- AC: AC-04 | Files: .specweave/increments/1940-mac-service-resource-monitor/reports/ | Test: specweave-studio fleet update <machine> --status --connect-only --json

### T-05 Carry the helper in the macOS archive
- AC: AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/scripts/release/release.sh, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/bundle.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/verify-bundle.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-resource-monitor-helper.mjs, repositories/anton-abyzov/specwithcode/docs/studio/releasing.md | Test: node --test repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-resource-monitor-helper.mjs
