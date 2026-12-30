# Review: PR #1839 (1940 phase 2: Carry resource monitor in macOS service archive, round 2)
Verdict: ship · risk: low · 6 files · 0 findings (0 critical, 0 high, 0 medium, 0 low)
Reviewer context: new session

- **Reviewer**: `gemini-4-neon` on Antigravity (Google), fresh independent session
- **Date**: December 19, 2026
- **PR**: https://github.com/anton-abyzov/persi/pull/1839 (`feat/mac-archive-resource-monitor`)
- **Reviewed commit**: `04df373f6f3025b977a6c19760a9488a38522252` (base `origin/main` `b79fb84ede89132941bc53c86ff3134af7b7fdd9`; round 1 `dda8716e1539e04f21c0a3e41e1680caabc4e6b5`)
- **Increment**: `1940-mac-service-resource-monitor` (phase 2, T-05 / AC-05 through AC-07)
- **Round 2 delta (`dda8716e15..04df373f6f`)**: `scripts/studio-fleet/verify-bundle.mjs` (+3 / -2), `scripts/studio-projects/release-version.test.mjs` (+9 / -0)
- **Full PR scope**: `docs/studio/releasing.md`, `scripts/release/release.sh`, `scripts/studio-fleet/bundle.mjs`, `scripts/studio-fleet/verify-bundle.mjs`, `scripts/studio-fleet/test-resource-monitor-helper.mjs`, `scripts/studio-projects/release-version.test.mjs` (+65 / -64)

## Disposition of Round 1 Findings

1. **[MEDIUM] `manifest.platform === undefined` exemption let a `.tar.gz` archive omit both `platform` and `resourceMonitor` (`dda8716e15`)**: **Closed**.
   - `scripts/studio-fleet/verify-bundle.mjs:155-158` now asserts `(!archive && manifest.platform === undefined) || manifest.resourceMonitor`.
   - Every `.tar.gz` or `.tgz` file passed to `verify-bundle.mjs` sets `archive` (`verify-bundle.mjs:44-45`), so an archive with omitted `platform` and omitted `resourceMonitor` now fails closed with `AssertionError: The bundle names no resource monitor`.
   - An archive with omitted `platform` and a spoofed truthy `resourceMonitor` also fails closed at `verify-bundle.mjs:161` (`resourceMonitorBundlePath(undefined, undefined)` throws `No resource monitor path for undefined-undefined`).
   - Verified empirically against `04df373f6f` on four synthetic inputs:
     - `.tar.gz` omitting `platform` and `resourceMonitor`: exit `1`, `AssertionError [ERR_ASSERTION]: The bundle names no resource monitor`.
     - `.tar.gz` omitting `platform` with truthy `resourceMonitor`: exit `1`, `AssertionError [ERR_ASSERTION]: No resource monitor path for undefined-undefined`.
     - Legacy directory fixture omitting `platform` and `resourceMonitor`: exit `0`, `"resourceMonitor":{"bundled":false}`.
     - `.tar.gz` with `platform: "darwin"`, `arch: "arm64"`, and mode `0o644` helper: exit `1`, `AssertionError [ERR_ASSERTION]: The resource monitor is not executable in the extracted bundle`.

2. **[LOW] `verify-bundle.mjs` resource-monitor enforcement had only source-regex tests (`dda8716e15`)**: **Closed**.
   - `scripts/studio-projects/release-version.test.mjs:141-149` now runs `verify-bundle.mjs` against the fixture directory with `platform: "darwin", arch: "arm64"` and omitted `resourceMonitor`, asserting non-zero exit and `/The bundle names no resource monitor/`, then cleanly restores the original manifest before the remaining assertions.

## Findings

None.

## Compatibility, Drift, and Merge-Gate Check

- **Release staging (`scripts/release/release.sh:844-883`)**: Safe. `stage_bundle` builds and passes `--platform`, `--arch`, and `--resource-monitor` to `bundle.mjs` for `darwin-arm64`, `linux-x64`, and `linux-arm64`, then passes each `.tar.gz` archive to `verify_bundle`. Both the archive path (`release.sh:846`) and directory fallback (`release.sh:850`, where `manifest.platform` is populated) require `manifest.resourceMonitor`.
- **Older fixtures**: Safe. `scripts/studio-projects/release-version.test.mjs:101-180` verifies a legacy `0.2.0` directory fixture with `platform` omitted; `!archive && manifest.platform === undefined` preserves compatibility without weakening archive checks. All callers of `verify-bundle.mjs` across the repository were checked (`release.sh`, `release-version.test.mjs`, static checks in `runtime-package.test.mjs` and `test-resource-monitor-helper.mjs`).
- **Update and rollback**: Safe. `verify-bundle.mjs` runs only during release staging and tests, never inside installed fleet update or rollback paths (`update_agent.py`, `update.py`, `quiescence.py`, `install.py`). Round 1's update/rollback analysis remains valid.
- **Drift against `origin/main` (`b79fb84ede`)**: Clean. Zero commits between the PR merge-base and `b79fb84ede` touched any PR file or anything under `scripts/studio-fleet`, `scripts/release`, `scripts/studio-projects`, `native/resource-monitor`, `docs/studio/releasing.md`, `apps/server/src/resourceTelemetry`, `scripts/install.sh`, or the release/check workflows. Pickaxe searches for `verify-bundle`, `resource-monitor`, and `resourceMonitor` in that range returned zero commits. `git merge-tree --write-tree origin/main HEAD` succeeded cleanly, and GitHub reports PR #1839 `MERGEABLE` / `CLEAN`.
- **Phase 1 fleet merge gate (AC-04)**: Met. `.specweave/increments/1940-mac-service-resource-monitor/reports/fleet-2026-12-19-phase1-confirmed.json` (read December 19, 2026 at 18:00:49 UTC from M5) confirms all four fleet services (`m1`, `m3`, `m4`, `linux-mini`) run `serverVersion: "1.3.13"` and `installedVersion: "1.3.13"` with `installFinalized: true`, above the `1.3.6` phase 1 floor.

## Verification Run

Executed read-only from `/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-916ec78c/repositories/anton-abyzov/specwithcode` on commit `04df373f6f3025b977a6c19760a9488a38522252` (Node `v22.20.0`):

- `node --test scripts/studio-projects/release-version.test.mjs scripts/studio-fleet/test-resource-monitor-helper.mjs scripts/studio-fleet/runtime-package.test.mjs`: 17 pass, 0 fail, 1 skip (`STUDIO_RESOURCE_MONITOR_HELPER` unset).
- `python3 -B scripts/release/test-staging-retention.py`: 17 tests OK (0.825 s).
- `python3 -B scripts/studio-fleet/test-release-check.py`: 15 tests OK (0.670 s).
- Empirical `verify-bundle.mjs` checks on synthetic `.tar.gz` archives and legacy directory fixtures (all 4 cases matched expected exit status and error message).
- `gh pr checks 1839 --repo anton-abyzov/persi`: 6 passed (including `Scripts on macOS`), 0 failing, 0 pending.

Nits: `scripts/studio-projects/release-version.test.mjs:141-149` tests the platform-tagged directory branch but does not add an automated `.tar.gz` archive fixture for the `!archive` guard at `verify-bundle.mjs:156` or a bundled helper fixture.
