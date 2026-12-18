# Resource monitor for the Mac service

## Problem

A Mac that runs Persi as a service from the release archive (`studio-<version>-<commit>.tar.gz`, the fleet's M1, M3 and M4 services) has no machine-resource readings: the archive has no `studio-resource-monitor` helper, so every reading says "The resource monitor is not running on this machine." Increment 1937 put the helper into the Linux archives and deliberately left macOS out.

The helper cannot simply be added. The Mac update agent treats every process beneath the service that it does not know as unfinished work: `scripts/studio-fleet/quiescence.py` `_owned_tree` accepts only the supervisor (`/usr/bin/caffeinate`), the service's own server browser and its own tunnel; `idle_provider_trees` and `update_service.py` `descendant_names` do the same. The server starts the helper at boot and restarts it when it dies (`apps/server/src/resourceTelemetry/NativeTelemetryClient.ts`). With the helper in the archive, the agent already installed on each Mac would refuse the update to that release after the restart, fail the rollback, and refuse every later update. Found by review of app PR 1802 on December 18, 2026 and confirmed in the code.

What already works: a macOS arm64 archive with the helper, extracted into a clean folder and run as a private server, served 10 of 10 frames with status `ok` (1937 `reports/macos-clean-extract.json`).

## Scope

In, phase 1: the Mac update agent sets the service's own resource monitor apart, as it does the tunnel, in every place that reads the service's process tree; tests; nothing else about the tree checks changes. In, phase 2, only after phase 1 is confirmed installed on every affected Mac: the macOS archive carries the helper, the archive check takes a reading from it, and a live reading confirms it on a fleet Mac.

Out: any loosening for other children; Linux (done in 1937); the desktop app (carries its own helper); forced updates or special releases.

## Acceptance Criteria

- [x] AC-01: A direct child of the service, owned by the service's user, whose executable is exactly `<install root>/releases/<20 hex>/resource-monitor/darwin-(arm64|x64)/studio-resource-monitor` of the running release, with nothing beneath it, is set apart in `_owned_tree`: never work, never in `passing`, never stopped or waited for. At most one.
- [x] AC-02: The same process is refused, as today, when any part differs: another path or release folder, another user, not a direct child, a child beneath it, a second copy, or the same basename elsewhere. Tests cover each case.
- [x] AC-03: `idle_provider_trees`, the page-mode proof after a restart (`update_apply.py`), the reap inventory and `update_service.py` `descendant_names` treat the set-apart helper consistently; the existing quiescence, page-mode and update tests pass unchanged apart from added cases.
- [ ] AC-04: A release with AC-01 to AC-03 is confirmed installed (service release version, agent record version beside it) on every Mac that runs the service from the archive, by a supported read, before phase 2 merges. The confirmation names each machine and version.
- [ ] AC-05: `release.sh` builds the macOS helper and `bundle.mjs` carries it in the macOS archive; `bundle.mjs` no longer accepts `--no-resource-monitor`; `verify-bundle.mjs` requires the helper on every platform and takes a reading from the macOS one.
- [ ] AC-06: After the phase 2 release installs by the normal schedule, each fleet Mac's update to it succeeds without a refusal, the next update after it also succeeds, and an authorized read of a Mac service's stream shows status `ok` with CPU and memory close to independent macOS samples.
- [ ] AC-07: Each phase has an independent review by Gemini 4 Neon with no open high finding and green required CI before merge.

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
- D-03 No version floor in the update plan (T-01, `reports/t01-update-path.md`): the tree checks run from the helpers of the release being installed (`updates/helpers/<version>/`), not from the installed agent, so the first release with the Mac helper is installed by helpers that know it. The two-step order stays for rollback and downgrade safety.
- D-04 Phase 2 merge gate (coordinator, December 18, 2026): reachable Macs alone do not establish compatibility. Phase 2 merges only when every affected installed Mac, M1 included, is confirmed on a release with phase 1, or when a tested backwards-compatible rollout protects older and offline hosts. M1's grant is revoked and is respected: no workaround.
### Open
- none

## Tasks

### T-01 Read the update path and settle the version floor
- AC: AC-04 | Files: .specweave/increments/1940-mac-service-resource-monitor/reports/ | Test: python3 -B repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-update-agent-refresh.py

### T-02 Set the helper apart in the Mac update agent
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-fleet/quiescence.py, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/update_service.py, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-quiescence.py, repositories/anton-abyzov/specwithcode/docs/studio/updates.md | Test: bash repositories/anton-abyzov/specwithcode/scripts/studio-fleet/run-tests.sh

### T-03 Review, CI and merge of phase 1
- AC: AC-07 | Files: .specweave/increments/1940-mac-service-resource-monitor/reports/ | Test: gh pr checks <pr> --required

### T-04 Confirm the phase 1 agent on every affected Mac
- AC: AC-04 | Files: .specweave/increments/1940-mac-service-resource-monitor/reports/ | Test: specweave-studio fleet update <machine> --status --connect-only --json

### T-05 Carry the helper in the macOS archive
- AC: AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/scripts/release/release.sh, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/bundle.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/verify-bundle.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-resource-monitor-helper.mjs, repositories/anton-abyzov/specwithcode/docs/studio/releasing.md | Test: node --test repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-resource-monitor-helper.mjs

### T-06 Live confirmation after the normal release
- AC: AC-06 | Files: .specweave/increments/1940-mac-service-resource-monitor/reports/ | Test: node repositories/anton-abyzov/specwithcode/scripts/studio-verify/machine-resources/grade.mjs --require-disk
