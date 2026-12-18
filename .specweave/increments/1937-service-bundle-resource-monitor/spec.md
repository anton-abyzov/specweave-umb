# Ship the resource monitor in service archives

## Problem

A machine that runs Persi as a service from the release archive (`studio-<version>-<commit>.tar.gz` on macOS, `studio-<version>-linux-<arch>-<commit>.tar.gz` on Linux) has no machine-resource readings. The server starts, advertises the `machineResources` capability and answers every subscription with status `unavailable`: "The resource monitor is not running on this machine."

Evidence, December 18, 2026: on the paired Linux host (server 1.3.3, systemd user service) 31 of 31 frames over 63 s were `unavailable`. Both v1.3.3 archives were listed and contain no `resource-monitor/` folder. `scripts/studio-fleet/bundle.mjs` on `main` (`938e2eefdf`) never copies the helper and writes `resourceTelemetry: "unavailable-until-verified-sidecar"` into the manifest. Only the desktop packages and the Windows CLI zips carry the helper. Receipt: `.specweave/increments/1904-machine-resource-leaderboard/reports/live/linux-mini-stream-1.3.3.json`.

## Scope

In: the helper inside the Linux service archives the release builds (x64, arm64), at the path the server already searches; a build step for it on the release Mac; archive verification of its place, mode, target and, where it can run, a real reading; a Linux reading in CI; release docs.

Out: the macOS service archive (see D-03); server search-path changes; musl-libc hosts (the server does not look for a bundled helper there); the Windows zips and desktop packages (already carry it); signing the macOS helper with the Developer ID; any forced update or special release.

## Acceptance Criteria

- [x] AC-01: `bundle.mjs` refuses a Linux bundle without `--resource-monitor`, needs `--no-resource-monitor` said aloud for macOS, keeps the `resourceTelemetry` manifest key that installed installers read, refuses a helper built for another target or a dynamically linked Linux one, and writes the helper to `resource-monitor/<platform>-<arch>/studio-resource-monitor` with mode 0755, indexed in `studio-manifest.json`.
- [x] AC-02: `verify-bundle.mjs` on a Linux archive fails when the helper is missing, not executable after extraction, or built for another target, and takes a real reading from it when the verifying machine matches the bundle's target.
- [x] AC-03: `release.sh` builds one helper per Linux archive and passes it to that `bundle.mjs` call; the release self-test and staging retention tests pass with the new staging folder.
- [x] AC-04: A static Linux x64 helper built by the same command gives a real reading on Linux in CI.
- [x] AC-05: The macOS archive built from the branch has no helper, says so in its manifest, and passes `verify-bundle.mjs`; the existing fleet install and update tests pass unchanged.
- [x] AC-06: A Linux x64 archive built from the branch with the helper cross-built on a Mac, extracted into a clean folder on a Linux host and started on a private port, serves frames with status `ok`, CPU and resident memory close to `/proc`.
- [x] AC-07: An independent review finds no open high finding, and required CI is green.

## Approach

1. `scripts/studio-fleet/resource-monitor-helper.mjs` (new): bundle path, Rust target per platform, executable header inspection (ELF machine and `PT_INTERP`, Mach-O CPU), a probe that speaks the sidecar protocol for one machine sample, and `build` and `probe` commands. Linux targets are `*-unknown-linux-musl`: static, so one file runs on any glibc, and a Mac links them with `rust-lld`, which rustup ships. Verified on the release Mac: both targets build in about 7 s with the existing toolchain.
2. `bundle.mjs`: exactly one of `--resource-monitor <file>` (required for Linux) or `--no-resource-monitor` (macOS); the helper is checked against the target and copied with mode 0755 before indexing; the manifest keeps `resourceTelemetry` and gains `resourceMonitor: { path, sha256 }` when a helper is inside.
3. `verify-bundle.mjs`: place, digest, mode and target of the helper in the extracted archive; a probe when the host matches.
4. `release.sh` `stage_bundle`: build each helper into `$STAGE/resource-monitor-<sha12>/`, pass it on; retention patterns learn the folder.
5. PR gates in `checks.yml`: the fleet gate builds the helpers on macOS, the Linux worker rollout gate builds the static Linux x64 helper and takes a reading.
6. `docs/studio/releasing.md`: the bundle stage row.

Rejected: publishing the Linux single-executable archive that CI already builds with the helper (changes how every Linux service installs and arrives after the Mac publish); downloading the helper at install time (a second download and trust path); fetching CI-built glibc helpers into the Mac release (depends on a workflow that only runs when native sources change).

Risks: the release runner needs the two musl targets; the release workflows now install them and the build command adds a missing one through rustup. The cross-link on the release runner itself is first exercised by the next release. The Linux reading in the release is by file format only; CI and AC-06 take the real one. The Linux memory guard counts the helper as the server's own process (review finding, fixed in the same PR).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Linux helper libc → static musl, cross-linked on the release Mac (reversible).
- D-02 A bundle without a helper → build failure, not a warning (reversible).
- D-03 macOS service archive → no helper in this increment (review finding, verified). The Mac update agent (`scripts/studio-fleet/quiescence.py` `_owned_tree`, `update_service.py` `descendant_names`) treats every process beneath the service that it does not know as unfinished work. A macOS archive with the helper makes the server start it at boot, and the agent already on each fleet Mac would then refuse the update and every later one. It needs two releases: first an agent that sets the helper apart, then the archive that carries it. A macOS archive with the helper was built and read from a clean extract (10 of 10 frames `ok`), so only the agent work remains. Follow-up increment.
### Open
- none

## Tasks

### T-01 Helper module, bundle and archive check
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-fleet/resource-monitor-helper.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-resource-monitor-helper.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/bundle.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/verify-bundle.mjs | Test: node --test repositories/anton-abyzov/specwithcode/scripts/studio-fleet/test-resource-monitor-helper.mjs

### T-02 Release stage, retention, CI and docs
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/scripts/release/release.sh, repositories/anton-abyzov/specwithcode/scripts/release/release_common.sh, repositories/anton-abyzov/specwithcode/scripts/release/staging_retention.py, repositories/anton-abyzov/specwithcode/.github/workflows/ci.yml, repositories/anton-abyzov/specwithcode/docs/studio/releasing.md | Test: bash repositories/anton-abyzov/specwithcode/scripts/release/release-self-test.sh

### T-03 Built archives from a clean extract, macOS and Linux
- AC: AC-05, AC-06 | Files: .specweave/increments/1937-service-bundle-resource-monitor/reports/ | Test: node repositories/anton-abyzov/specwithcode/scripts/studio-fleet/verify-bundle.mjs <built archive>

### T-04 Review, CI and merge
- AC: AC-07 | Files: .specweave/increments/1937-service-bundle-resource-monitor/reports/ | Test: gh pr checks <pr> --required
