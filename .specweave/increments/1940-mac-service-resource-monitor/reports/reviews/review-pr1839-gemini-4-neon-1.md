# Review: PR #1839 (1940 phase 2: Carry resource monitor in macOS service archive, round 1)
Verdict: ship · risk: low · 5 files · 2 findings (0 critical, 0 high, 1 medium, 1 low)

- **Reviewer**: `gemini-4-neon` on Antigravity (Google), fresh independent session
- **Date**: December 18, 2026
- **PR**: https://github.com/anton-abyzov/persi/pull/1839 (`feat/mac-archive-resource-monitor`)
- **Reviewed commit**: `dda8716e1539e04f21c0a3e41e1680caabc4e6b5` (base `origin/main` `a37076eec5f9ee343acfcffb92112b9d51d5a740`)
- **Increment**: `1940-mac-service-resource-monitor` (phase 2, T-04 / AC-05 through AC-07)
- **Diff scope**: `docs/studio/releasing.md`, `scripts/release/release.sh`, `scripts/studio-fleet/bundle.mjs`, `scripts/studio-fleet/verify-bundle.mjs`, `scripts/studio-fleet/test-resource-monitor-helper.mjs` (+55 / -64)

## Findings

### [MEDIUM] `manifest.platform === undefined` exemption lets a `.tar.gz` archive omit both `platform` and `resourceMonitor` and still pass verification
- **Where**: `scripts/studio-fleet/verify-bundle.mjs:154-157` (compare `validateArtifactIdentity` in `scripts/studio-projects/version.mjs:28-43` and legacy fixture in `scripts/studio-projects/release-version.test.mjs:20-29,128-137`)
- **What happens**: `validateArtifactIdentity` does not require `manifest.platform` or `manifest.arch`. The new assertion at `verify-bundle.mjs:154-157` checks `manifest.platform === undefined || manifest.resourceMonitor`, added so the legacy `0.2.0` directory fixture in `release-version.test.mjs` (which omits `platform`) continues to pass. Because the exemption is not restricted to directory fixtures, any `.tar.gz` release archive whose `studio-manifest.json` omits `platform` and `resourceMonitor` bypasses the resource-monitor check entirely.
- **Verified**: Built a synthetic `studio-1.3.7-aaaaaaaaaaaa.tar.gz` with a valid `studio-manifest.json` omitting `platform` and `resourceMonitor`, then ran `node scripts/studio-fleet/verify-bundle.mjs --archive <path> --version 1.3.7 --commit aaaaaaaaaaaa`. It exited `0` with `"resourceMonitor":{"bundled":false}`.
- **Impact**: Non-blocking today because `scripts/studio-fleet/bundle.mjs:51-56,161-162` always validates and emits `platform` (`"darwin"` or `"linux"`) and `resourceMonitor`, and `test-resource-monitor-helper.mjs:103-107` guards `bundle.mjs`. However, `verify-bundle.mjs` is the independent release verifier and would not catch a future regression or malformed `.tar.gz` archive that drops `platform`.
- **Fix**: Restrict the exemption to non-archive directory fixtures (`!archive && manifest.platform === undefined`), or update the `release-version.test.mjs` fixture and require `manifest.platform` and `manifest.resourceMonitor` unconditionally when verifying a `.tar.gz` archive.

### [LOW] `verify-bundle.mjs` resource-monitor enforcement has only source-regex tests, no behavioral test
- **Where**: `scripts/studio-fleet/test-resource-monitor-helper.mjs:99-133` (compare `scripts/studio-projects/release-version.test.mjs:101-140`)
- **What happens**: `test-resource-monitor-helper.mjs:108-110` checks `verify-bundle.mjs` by matching literal error message strings in source text rather than executing `verify-bundle.mjs`. Meanwhile, `release-version.test.mjs` invokes `verify-bundle.mjs` only through the `platform: undefined` escape hatch. No automated test runs `verify-bundle.mjs` against a `platform: "darwin"` (or `"linux"`) fixture with missing `resourceMonitor`, wrong hash, or non-executable helper permissions.
- **Impact**: Low. The verification code at `verify-bundle.mjs:150-188` is short and clear, and `release.sh` runs `verify-bundle.mjs` on real bundles during staging. Still, a behavioral test would catch logic regressions (such as the `platform === undefined` exemption above) that regex assertions miss.
- **Fix (optional)**: Add a fixture test invoking `verify-bundle.mjs` with `platform: "darwin"` and omitted `resourceMonitor` (assert non-zero exit and `/The bundle names no resource monitor/`), plus one valid helper fixture asserting `"bundled":true`.

## Audit of Specific Questions

1. **`scripts/release/release.sh` `stage_bundle` (`:858-883`)**:
   - **Hardcoded `--platform darwin --arch arm64`**: Matches the rest of the macOS release and install pipeline. `sign_artifacts` (`release.sh:897`) hardcodes `--arch arm64`, `update_agent.py:48` hardcodes `PLATFORM = 'darwin-arm64'`, and `scripts/install.sh:192` rejects `darwin-x64`.
   - **Staging cleanup and retention**: `helpers="$STAGE/resource-monitor-$SHA12"` is cleaned at stage start (`release.sh:865`), matched by `prune_superseded_candidates` (`scripts/release/release_common.sh:485`), and matched by `staging_retention.py:32` (`test-staging-retention.py`: 17/17 OK).
   - **Rust toolchain / target on release runners**: `aarch64-apple-darwin` is pre-installed in `.github/workflows/release-macos.yml:239` and `.github/workflows/release-stage.yml:140-146` (`scripts/release/run_record.py:87` maps `'bundle'` to `'build.mac'`), and `resource-monitor-helper.mjs:244` also invokes `rustup target add` if missing. `stage_bundle` runs after `stage_build` (not concurrently), reusing `native/resource-monitor/target` without contention.
   - **Signing, notarization, and Gatekeeper**: `stage_bundle` bundles an ad-hoc linker-signed Mach-O inside `studio-$VERSION-$SHA12.tar.gz`. Verified via `codesign -dvv` that existing native Mach-O binaries in the same archive (`node-pty` `spawn-helper` and `@napi-rs/keyring` `.node`) carry the exact same `Signature=adhoc`, `flags=0x20002(adhoc,linker-signed)`, `TeamIdentifier=not set`. Neither `update_agent.py` (`urllib` + `tarfile`) nor `scripts/install.sh` (`curl`/`wget` + `tar`) applies `com.apple.quarantine`, so Gatekeeper does not block fleet or CLI installs. `Persi.app`, DMG, and desktop ZIP signing is unaffected (`build-desktop-artifact.ts:1215-1217,2589-2647` stages and Developer ID signs its own copy, verified by `mac-signature.mjs:57-65,94-109`).

2. **All callers of `bundle.mjs` and fixture manifests**:
   - `bundle.mjs` is invoked only from `scripts/release/release.sh:868,876`. All static readers (`test-resource-monitor-helper.mjs`, `runtime-package.test.mjs`, `test-update-agent-refresh.py`) and `verify-bundle.mjs` callers (`release.sh:846,850`, `release-version.test.mjs:119`) pass. `.github/workflows/checks.yml:1218-1233` builds `darwin-arm64`, `linux-x64`, and `linux-arm64` helpers and exports `STUDIO_RESOURCE_MONITOR_HELPER` for `run-tests.sh`.

3. **`verify-bundle.mjs` `manifest.platform === undefined || manifest.resourceMonitor` rule**:
   - Analyzed in the Medium finding above.

4. **Update safety, rollback, downgrade, desktop app, `install.py`, M3 at `1.2.2`, and the merge gate**:
   - **Old Mac service (< 1.3.6, no monitor) updating forward to phase 2**: Safe. Verified in `update_agent.py:890-978` and at tag `v1.2.2` that the installed agent downloads and runs the **target** release's `deployment-helpers` (`update.py` + monitor-aware `quiescence.py`). The old running service has no monitor before restart, and `make_update_plan.py:44-62` preserves `fromSourceCommits` across releases.
   - **In-update rollback (`update.py:1211-1325`, `restart_old_release`)**: Safe. Runs inside the same target-release `update.py` process (monitor-aware `quiescence.py`). If the new service started (`:1214-1310`), `snapshot()` and `assert_quiescence()` (`:1263`) accept the new monitor, `launchctl bootout` stops the new service (closing the monitor's stdin pipe), DB backup and old pointers are restored, and `launchctl bootstrap` restarts the old release. If `service_stopped and not service_started` (`:1318-1322`), `restart_old_release` restores pointers and bootstraps the old release directly without invoking old helpers.
   - **Later downgrade**: Blocked automatically by `release_policy.py:41` (`validate_upgrade`). A manual downgrade from phase 2 to `1.3.6` succeeds because `1.3.6` `quiescence.py` recognizes `_resource_monitors`. A manual downgrade from phase 2 to pre-`1.3.6` using pre-`1.3.6` helpers fails closed with `UnexpectedDescendants: studio-resource-monitor` (no data loss).
   - **Desktop app's own service (`Persi.app`)**: Unaffected. Runs its embedded server via `DesktopBackendConfiguration.ts:193-225,548-580,911-921,950-961` using `Contents/Resources/resource-monitor/studio-resource-monitor`, never the `.tar.gz` archive or `quiescence.py`.
   - **`install.py` fresh install**: Safe. `validate_manifest` / `validate_package` accept the new manifest fields, `install.py:172` (`tarfile.extractall`) preserves `0o755` on the helper, verifies all SHA-256 digests, and records `resourceTelemetry: "bundled"` (`install.py:286`; read cleanly by `readback.py:79`; `test-install.py` 28/28 OK).
   - **Can M3 at `1.2.2` be harmed if PR 1839 merges before M3 updates?** No, not during normal forward updates or in-update rollbacks, because M3's `1.2.2` agent downloads and executes the target release's monitor-aware `deployment-helpers`. The only failure case would be a manual post-activation downgrade back to `1.2.2` using `1.2.2` helpers after M3 has already upgraded to phase 2 (and that fails closed without data loss).
   - **Plain answer on the merge gate**: **"All fleet Macs on `1.3.6` or newer" is sufficient; the separate optional archive proposed in `delivery-v1.3.6.md` is not needed.** Because `update_agent.py` executes `update.py` and `quiescence.py` from the target release's `deployment-helpers` archive (confirmed back to `1.0.48` and `1.2.2`), older or offline Macs upgrading forward are never stranded by old helpers, and once fleet Macs are on `1.3.6+`, even a manual rollback to the previous release (`1.3.6`) uses monitor-aware helpers. Adding a permanent second optional Mac archive plus capability-proof negotiation across `release.sh`, `make_update_plan.py`, `SHA256SUMS`, and `update_agent.py` is unnecessary complexity for an edge case that only arises on manual invocation of pre-`1.3.6` helpers against a running phase 2 service. Note that while the gate policy is sufficient, the gate itself is not yet satisfied until M3 (currently `1.2.2`) finishes updating to `1.3.6` and M1 (`grant_revoked`) is accounted for under AC-04.

5. **Does `quiescence.py` on `main` accept the running monitor launched from the unpacked archive path?**
   - **Yes.** End-to-end verified:
     - `bundle.mjs:102-106` packages the helper at `<release>/resource-monitor/darwin-arm64/studio-resource-monitor` (`0o755`).
     - `apps/server/dist/bin.mjs` and `binCli-*.mjs` live at the top level of `<release>/`; `ResourceMonitorBinary.ts:157` (`binCli-Br-5ek3w.mjs:46354`) resolves `path.resolve(import.meta.dirname, "resource-monitor", platformKey, executableName)` to `<release>/resource-monitor/darwin-arm64/studio-resource-monitor`, matching `_RESOURCE_MONITOR_TAIL` (`quiescence.py:301`) and `_release_stores` (`quiescence.py:304-313`, covering branded, legacy, and symlinked stores).
     - `install.py:225-230` and `update.py:808-819` exec `<node> <release>/bin.mjs start ...` with no Node flags before `bin.mjs`, matching `service_arguments[1]` in `quiescence.py:346-349`.
     - `NativeTelemetryClient.ts:606-619` spawns `ChildProcess.make(executablePath, [], ...)` directly (no shell, empty argv, direct child of Node, same uid, no controlling terminal under launchd, single instance via `Effect.acquireRelease`).
     - `native/resource-monitor/src/main.rs` and `machine.rs` spawn no child processes in production (`Command::new` at `machine.rs:1288` is inside `#[test]`), satisfying `item['pid'] not in parents` (`quiescence.py:331`).
     - Verified empirically on macOS with a long release path (`.../releases/0123456789abcdef0123/resource-monitor/darwin-arm64/studio-resource-monitor`): `ps -ww -axo ... comm=` returns the full untruncated path matching `read_argv()[0]`, and `read_executable()` (`proc_pidpath`) equals `realpath(exe)`.
     - Standalone `scripts/install.sh` installs (`runtime/versions/<version>`) are outside `quiescence.py`.

## Verification Run

Executed focused tests from `/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-916ec78c/repositories/anton-abyzov/specwithcode` on commit `dda8716e1539e04f21c0a3e41e1680caabc4e6b5`:

- `bash scripts/release/release.sh --self-test`: 149 passed, 0 failed (main 72/72, retries 22/22, desktop 23/23, channel 30/30, stub command existence + unchanged repo verified)
- `node --test scripts/studio-fleet/test-resource-monitor-helper.mjs`: 4 pass, 1 skip (`STUDIO_RESOURCE_MONITOR_HELPER` unset)
- `node --test scripts/studio-fleet/runtime-package.test.mjs`: 6 pass, 0 fail
- `node --test scripts/studio-projects/release-version.test.mjs`: 7 pass, 0 fail
- `python3 -B scripts/release/test-staging-retention.py`: 17 tests OK (0.878 s)
- `python3 -B scripts/studio-fleet/test-quiescence.py`: 71 tests OK
- `python3 -B scripts/studio-fleet/test-update-agent-refresh.py`: 30 tests OK (6.402 s)
- `python3 -B scripts/studio-fleet/test-release-check.py`: 15 tests OK (0.937 s)
- `python3 -B scripts/studio-fleet/test-install.py`: 28 tests OK (27.460 s)
- Empirical `verify-bundle.mjs` test against synthetic `studio-1.3.7-aaaaaaaaaaaa.tar.gz` omitting `platform` and `resourceMonitor` (confirmed exit 0 with `"resourceMonitor":{"bundled":false}`).
- Empirical `codesign -dvv` check on `node-pty` `spawn-helper` and `@napi-rs/keyring` `.node` (confirmed ad-hoc linker-signed, `TeamIdentifier=not set`).
- Empirical macOS `quiescence.py` kernel-read test on a long release path (confirmed untruncated `comm`, matching `read_argv`, and `proc_pidpath == realpath(exe)`).
