<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=de9868f5036b78d4a72b3f7ff369e5462f5508cd head=094ff7824c3d70b303b15bbd6d4e3dfa4d9b5a26 at=2026-12-25T07:30:48.739Z -->
# Review: PR #2047 Give the server an app's share of the CPU on busy Macs
Verdict: ship · risk: low · 3 files · 3 findings (1 medium, 2 low)
Reviewer context: new session (cross-family, commit `094ff7824c3d70b303b15bbd6d4e3dfa4d9b5a26`, branch `2030-server-app-policy`)

## [medium] apps/desktop/src/backend/DesktopBackendConfiguration.test.ts:884 five darwin-default `it.effect` tests bypass `layerTaskPolicy` and spawn real `/usr/sbin/taskpolicy` under `TestClock`

`layerEnvironment` defaults `platform` to `"darwin"` (`apps/desktop/src/backend/DesktopBackendConfiguration.test.ts:78`), and `withHarness` stubs `ChildProcessSpawner` with `layerTaskPolicy` (`DesktopBackendConfiguration.test.ts:160`) so tests do not depend on the host. Five other `it.effect` tests in the same file build `DesktopBackendConfiguration.layer` directly with `layerEnvironment(...)` and `Effect.provide(NodeServices.layer)` without providing `layerTaskPolicy`, then call `configuration.resolvePrimary`:

- `apps/desktop/src/backend/DesktopBackendConfiguration.test.ts:851-896` ("environment observability endpoints win over the persisted settings file")
- `apps/desktop/src/backend/DesktopBackendConfiguration.test.ts:898-953` ("logs structured context when persisted observability settings cannot be read")
- `apps/desktop/src/backend/DesktopBackendConfiguration.test.ts:955-985` ("resolvePrimary captures backend output in dev so child logs can be persisted")
- `apps/desktop/src/backend/DesktopBackendConfiguration.test.ts:1414-1461` ("prefers the external packaged resource monitor over the copy inside the asar")
- `apps/desktop/src/backend/DesktopBackendConfiguration.test.ts:1463-1506` ("prefers the release resource monitor when both development builds exist")

Failure scenario: all five tests invoke `NodeServices.layer`'s real `ChildProcessSpawner` on `/usr/sbin/taskpolicy -a /usr/bin/true`. On macOS they spawn five real OS processes inside `it.effect` (measured 271 ms, 61 ms, 38 ms, 241 ms and 38 ms: 649 ms of the 1,007 ms total for all 30 tests, vs. 9-21 ms for the stubbed tests); because `it.effect` runs on `TestClock` (`docs/internals/testing.md`), `Effect.timeout("2 seconds")` never advances on wall time, so a stalled host probe hangs until the Vitest timeout. On Linux and Windows hosts (including Ubuntu CI runners), `/usr/sbin/taskpolicy` fails with `ENOENT` and emits spurious `"This Mac refused an app's CPU rank; starting the server without it."` warnings (including into the captured logger array in the line 898 test).

Fix: provide `Layer.provide(layerTaskPolicy(0))` to `DesktopBackendConfiguration.layer` in all five tests, or route them through `withHarness` with optional `layerEnvironment` overrides.

## [low] apps/desktop/src/backend/DesktopBackendConfiguration.ts:571 probe omits `forceKillAfter`, leaving timeout cleanup dependent on `SIGTERM`

`withAppCpuRank` spawns `/usr/sbin/taskpolicy -a /usr/bin/true` via `ChildProcess.make` with only `stdin`/`stdout`/`stderr: "ignore"` and wraps `spawner.exitCode(...)` in `Effect.timeout("2 seconds")`. In the patched `@effect/platform-node-shared` `NodeChildProcessSpawner.ts:475-496`, `terminateProcessGroup` only escalates from `SIGTERM` to `SIGKILL` when `options.forceKillAfter` is set; otherwise it waits 1,000 ms (`processGroupGraceMillis`) and blocks indefinitely on `yield* Deferred.await(exitSignal)` inside the uninterruptible `Effect.acquireRelease` finalizer. `Effect.timeout` (`raceAllFirst` in `effect/dist/internal/effect.js:1112`) awaits `fiberInterruptAll`, which waits for that finalizer. Because `DesktopBackendManager.start` calls `spec.configResolve` while holding `mutex.withPermits(1)` (`apps/desktop/src/backend/DesktopBackendManager.ts:824,843`), a timed-out probe that does not exit on `SIGTERM` (for example, paused with `SIGSTOP` or ignoring `SIGTERM`) hangs both `start` and `stop`.

Rated low because `/usr/sbin/taskpolicy` and `/usr/bin/true` do not trap `SIGTERM` in normal operation.

Fix: pass `forceKillAfter: "500 millis"` (or `killSignal: "SIGKILL"`, since the probe has no state to flush) in the `ChildProcess.make` options at `apps/desktop/src/backend/DesktopBackendConfiguration.ts:571-575`.

## [low] apps/desktop/src/backend/DesktopBackendConfiguration.ts:580-584 timeout and spawn failures log `"This Mac refused an app's CPU rank"` without a cause

`Effect.orElseSucceed(() => false)` collapses three distinct outcomes into one boolean: a non-zero exit code from `taskpolicy`, a `TimeoutError` after 2 seconds (most likely on the heavily loaded Macs this change targets), and a `PlatformError` (`ENOENT`, `EACCES`, `EAGAIN`, signal). Line 583 then logs `"This Mac refused an app's CPU rank; starting the server without it."` with no exit code or error message.

Failure scenario: when a heavily loaded Mac times out the probe on launch and falls back to the ordinary CPU rank, the log reports a refusal rather than a timeout, misleading triage.

Fix: preserve the reason (exit code, timeout or spawn error message) and log it alongside the fallback warning.

## Verified areas

1. **Start-config and process consumers:** Checked `DesktopBackendManager.ts`, `DesktopBackendPool.ts`, `DesktopLocalEnvironmentAuth.ts`, `DesktopLooseFileGrant.ts`, `DesktopApp.ts`, `ipc/methods/screenShare.ts`, `ipc/methods/window.ts`, `localServiceAttach.ts`, `updates/macUpdateRelaunchGuard.ts`, `electron/ElectronMacSwapUpdater.ts` and `apps/server/src`. No caller compares `executablePath` against `process.execPath` or assumes `args[0]` is `entryPath`; `entryPath` remains `environment.backendEntryPath`. `additionalFds` (fds 3 to 7) and `detached: true` process-group launch pass through `/usr/sbin/taskpolicy -a` with `ELECTRON_RUN_AS_NODE=1` intact (verified empirically on macOS).
2. **Probe lifecycle:** Running the probe inside `resolvePrimary` (once per start/restart) avoids spawning `taskpolicy` when the desktop attaches to an existing installed local service and allows recovery after a transient startup timeout on restart. Interruption propagates cleanly rather than being swallowed by `Effect.orElseSucceed`.
3. **Service wiring and non-macOS paths:** `DesktopBackendConfiguration.layer` is wired in `apps/desktop/src/main.ts:248`, which receives `NodeServices.layer` (`ChildProcessSpawner`) at `main.ts:359`. `resolveWslStartConfig` is untouched, non-`darwin` platforms return early at `DesktopBackendConfiguration.ts:565`, and `resolvePrimaryLabel` remains `runSync`-safe.
4. **Dev mode and paths with spaces:** Verified empirically on macOS with unpackaged Electron (`Electron.app/Contents/MacOS/Electron`, `ELECTRON_RUN_AS_NODE=1`) and with a spaced binary path and spaced `--require` argument. `ChildProcess.make` uses `shell: false`, and `taskpolicy` stops option parsing at the program argument so `--require` and `--bootstrap-fd` are forwarded verbatim.
5. **Tests:** Ran `node node_modules/vite-plus/bin/vp test run apps/desktop/src/backend/DesktopBackendConfiguration.test.ts` against commit `094ff7824c` (30/30 passed). The new refusal test (`DesktopBackendConfiguration.test.ts:313-324`) clears `docs/internals/testing.md`'s keep bar. `PR Gate (packages 1/3, 2/3, 3/3)` and `PR Gate (typecheck)` are green on PR #2047.
6. **Comment and docs:** The comment in `DesktopBackendConfiguration.ts:551-555` and the new paragraph in `docs/internals/overview.md:125-129` are accurate and follow repository naming rules.

Verdict: ship
