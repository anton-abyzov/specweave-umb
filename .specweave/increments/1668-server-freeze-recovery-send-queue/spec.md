# 1668 A frozen server is detected, recorded and restarted, and sends wait instead of failing

## Problem

On December 5, 2026 the app on M5 (1.1.43, 18 cores, 128 GB) showed "SpecWithCode on this machine is busy" and a red "SocketReadError: An error occurred during Read" for 24.5 minutes. The owner's message was not sent. Nothing recovered until the owner quit and reopened the app.

What happened (all times EST; evidence in `~/.specwithcode/m5/evidence/2026-12-05-m5-busy-socketreaderror/` on M5):

- The server process (pid 82293, a child of the desktop app, up since 8:02 AM) wrote its last span at 3:37:28.857 PM and its last event at 3:37:25.452 PM. From then until 4:02:01 PM it wrote no span, no event and no provider log line.
- At 3:37:29.820 PM four Claude agent processes began to exit in the same millisecond. The Claude Agent SDK sends SIGTERM to every child it tracks from the server's `process.on("exit")` hook (`killAll`), and nothing else stops all of them at once. Copilot sessions, which the SDK does not track, kept working (a ledger entry at 3:41:49 PM). So the server process had started to exit.
- The restarted server uploaded one stored crash report at 4:03:38 PM. Only the fatal hooks write those (`uncaughtExceptionMonitor` in `apps/server/src/bin.ts`, the fatal tap in `server.ts`). The report itself is not kept on the machine, so the error that started the exit is not known.
- The process never finished exiting. It stayed alive, deaf to SIGTERM (`desktop.backendInstance.stop` took 2,126 ms and ended in a forced kill), with a dead event loop.
- The desktop app restarts the server only when the process is gone (`DesktopBackendManager.ts`), and it stops probing after the first successful readiness check. The service launcher and the boot service behave the same way. `EventLoopMonitor` samples on the event loop it measures, so it cannot report a loop that never comes back. Result: zero detection, zero records, no restart.
- An idle isolated 1.1.43 server exits at once on an uncaught exception, so the hang needs live state (threads, queued requests, native handles). No stack was captured, so the step that hung is not known either.
- "Busy" is not a server measure. The window shows it whenever its own machine's connection is in phase `connecting`, `reconnecting`, `offline` or `available` (`apps/web/src/lib/machineStatus.ts`). In that state the thread composer refuses to send (`ChatView.tsx`, `activeEnvironmentUnavailable`), and the coordinator composer prints the raw `Error.message` when its retry gives up (`CoordinatorComposer.tsx`).

Load at the time was not the cause: load average 5 to 9 on 18 cores, memory 94% free, no event-loop stall over 2 s all day, slowest synchronous database read 930 ms.

## Scope

In:

- Server: a deadline on its own exit, a local record of fatal errors, stalls and forced exits, and a stall watchdog on a separate thread that records a stall while it is happening and ends a process whose loop does not come back.
- Desktop app: a liveness check after startup that restarts a backend which is alive but does not answer.
- Window: a thread send made while this machine's server is out is held and sent when it is back; the coordinator composer never prints a raw transport error.
- `doctor` lists the new records. Operations docs describe them.
- A hang drill on an isolated instance, and a report with the architecture and performance review.

Out:

- The service launcher and the boot service units (`serviceLauncher.ts`, `cloud/bootService.ts`). A server that ends itself is already restarted by them; a liveness check there is a follow-up.
- Finding the error that started the exit: it needs the relay's log entry, which this machine's sign-in cannot read. The new local record names it next time.
- A window outbox that sends without the thread being open (the send pipeline lives inside `ChatView.tsx`).
- The slow "quiet" query in `ServiceUpdatePreparation.ts` (0.2 to 0.9 s every 11 s): reported to the 1608 owner.
- Windows: the exit deadline and the process sample are POSIX only.

## Acceptance Criteria

- [ ] AC-01: A server process whose exit hangs is gone within 10 s of its `exit` event. Drill: an isolated server with an `exit` listener that never returns is still alive after 60 s on 1.1.43 and gone within 10 s on this build.
- [ ] AC-02: A server asked to stop (SIGTERM or SIGINT) that has not exited after 120 s is ended, and the record says so.
- [ ] AC-03: A fatal error, thrown or an unhandled rejection, leaves a line in `userdata/logs/server-lifecycle.ndjson` with time, pid, error name, message and stack, with crash reports on or off. The file never grows past 1 MiB, and it and the samples folder are cut back at every start, with the watchdog on or off.
- [ ] AC-04: An event loop stalled for 10 s is recorded while still stalled (a lifecycle line, and on macOS a process sample under `userdata/logs/stalls/`, newest 10 kept). With `STUDIO_STALL_EXIT_MS` set, the process ends itself after a stall that long; without it the watchdog only records (D-09). A machine sleep, a paused process, a heap snapshot and an attached debugger do not count.
- [ ] AC-05: The desktop app reports a ready backend that fails 9 readiness checks in a row (10 s apart, 5 s timeout each), once per outage, and does not count checks missed while the machine slept. With `STUDIO_BACKEND_LIVENESS=restart` it also ends and restarts that backend and keeps its last output (D-09).
- [ ] AC-06: In a thread and in the project coordinator's composer, Send while this machine's server is out keeps the draft, says the message will be sent, and sends it once when the connection is back. Editing the draft or pressing Cancel stops it. Leaving the thread or the project stops it and says so.
- [ ] AC-07: The coordinator composer never shows text matching a transport error (`SocketReadError`, `ping timeout`, `RpcClientError`), nor a socket error's own message without a class name (`An error occurred during Read`). A send that could not be confirmed says so in plain words and keeps the text and files.
- [ ] AC-08: `specwithcode doctor --since <window>` lists fatal errors, stalls and forced exits from the lifecycle file, and fails when any exist in the window. Without `--since` the window is the last 24 hours and the title says so. Its output names no folder above the logs folder.

## Approach

Server (`apps/server/src/observability/`):

1. `serverLifecycleLog.ts`: synchronous append of one JSON line to `<logsDir>/server-lifecycle.ndjson`, with a 1 MiB cap (keep the newer half). Used from the fatal hook, the exit guard and the watchdog thread (the thread carries its own copy of the append, since it runs from source text).
2. `ProcessExitGuard.ts`: on `exit`, and on SIGTERM or SIGINT, start a detached `/bin/sh` helper that sleeps (5 s, 120 s) and then sends SIGKILL if the server is still its parent. Checking the parent, not the pid, means a reused pid can never be hit. An exit with a failure code that nobody asked for writes an `exit-unexpected` line; the helper appends a `forced-exit` line before it kills. Node's own teardown keeps its first 5 s, so the uncaught-error stack still reaches stderr.
3. `StallWatchdog.ts` plus `stallWatchdogThread.ts`: the main thread bumps a counter in a `SharedArrayBuffer` every second; a `worker_threads` worker (source text, `eval: true`, the pattern of `homeUsage/measure.ts`) checks it every second. A gap in the worker's own ticks means the whole process was suspended, and resets the count. At 10 s it writes a `stall` line and runs `/usr/bin/sample <pid> 2` on macOS; on recovery a `stall-recovered` line with the duration; at 60 s a `stall-exit` line and SIGKILL to its own process. Armed after activation, never when an inspector is attached, paused around `HeapSnapshot`'s synchronous write, disarmed on shutdown. Thresholds come from `STUDIO_STALL_RECORD_MS` and `STUDIO_STALL_EXIT_MS` for drills and tests.
4. `telemetry/crashReportFiles.ts`: the fatal monitor also writes the lifecycle line, before the crash-report switch is read.
5. `server.ts`: the exit guard joins `layerApplicationObservability`; the watchdog sits beside `HeapSnapshot.layer` in `layerServerApplication` and arms itself once the server is activated (`forkParked`).
6. `diagnostics/lifecycleCheck.ts` and `cli/trace.ts`: the `doctor` check.

Desktop (`apps/desktop/src/backend/`):

7. `backendLiveness.ts`: a pure step function (misses, sleep gap, hold, decision) and the loop. `DesktopBackendManager.ts` runs it after the first successful readiness probe; on "unresponsive" it logs and ends the process (SIGTERM, 2 s, SIGKILL), and the existing exit path keeps the output, reports and restarts with the reason `unresponsive`. 9 misses of 10 s lets the server's own 60 s watchdog act first and leave its record. A heap snapshot write can block longer than that on purpose, so the server leaves a `server-hold` marker with its pid in `<home>/runtime` for the duration (`SERVER_HOLD_MARKER_FILE` in `packages/contracts`), and the check does not count misses while a recent marker for the running backend is there. `STUDIO_BACKEND_LIVENESS=0` turns the check off for a debugger session.

Window (`apps/web/src/`):

8. `lib/heldSend.ts`: the hold (thread, draft fingerprint, dispatch mode, time) and one pure decision, `heldSendStep`: wait, send, edited, left, timed out (10 minutes) or stopped. `ChatView.tsx` holds instead of refusing when this machine is catching up, shows a toast with Cancel, re-checks every second, and calls the normal send once when the connection is back, the composer is ready (the same readiness the existing local resend uses) and the draft is unchanged. `ChatComposer.tsx` keeps the Send button enabled while this machine catches up, so the hold is reachable by mouse as well as by Enter.
9. `lib/transientSendRetry.ts`: `hostSendFailureText` no longer lets a transport error's own words through (this machine gets the existing plain sentences, another machine gets "The connection dropped while this was being sent..."), and `composerFailureText` is the last guard in `CoordinatorComposer.tsx`. `ProjectWorkspaceSurface.tsx` throws the plain sentence with the original failure as its cause.

Rejected:

- Killing the process inside the `exit` listener: Node prints the uncaught error after that event, so the stack would be lost, and listener order is not ours.
- A watchdog timer on the main thread, or more `EventLoopMonitor` samples: they stop with the loop.
- `Debugger.pause` from the watchdog thread for a JavaScript stack: a pause that fails to resume would cause the freeze it is meant to record. The process sample is enough to tell a spin from a blocked call.
- Sending while disconnected and relying on the retry loop: the send path uploads attachments and may create the thread first, and each of those fails without a session.
- A persisted window outbox now: the send pipeline is inside `ChatView.tsx` (14,000 lines) and would have to move out first.

Risks:

- A false stall would end a healthy server and interrupt running turns. The measured worst loop delay on December 5 was under 2 s against a 60 s limit, and suspension, snapshots and debuggers are excluded.
- A false liveness verdict in the desktop app would do the same. It needs 90 s of consecutive failures of a route that reads no database.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Thresholds: exit deadline 5 s, stop deadline 120 s (launchd allows a boot service 90 s), stall record 10 s, stall exit 60 s, desktop 9 checks of 10 s. Reversible constants.
- D-02 The service launcher and boot service units are not changed (they sit under every update). A self-ending server is enough for them today.
- D-03 The busy wording stays; only the held-send status and the failure sentences are new. A wording change touches 8 languages and belongs with an owner decision.
- D-04 The lifecycle file stays on the machine. Nothing new is uploaded.
- D-05 A held send lives in the window's memory, not on disk: a reload keeps the draft and drops the hold.
- D-06 A held send is dropped after 10 minutes with a message, so it never arrives as a surprise long after it was typed. A server that began to exit is back within seconds.
- D-07 A heap snapshot write holds the desktop check through a marker file instead of a longer limit: a multi-gigabyte heap can take minutes, and a longer limit would leave a dead backend unnoticed for as long.
- D-08 `doctor` fails on a stall that ended as well as on one that ended the server: either way every send waited at least 10 s.

- D-09 The two kills that act on a symptom ship as settings, off by default: the watchdog's exit after a long stall (`STUDIO_STALL_EXIT_MS`) and the desktop app's restart of a silent backend (`STUDIO_BACKEND_LIVENESS=restart`). Both only record until then. Reason (advisor review, December 5, 2026): a silent event loop is also what long synchronous work looks like, not every synchronous path was audited for a 60 s block on a large database, and a wrong kill at start would loop. The exit deadline stays on: it acts only on a process that already began to exit, which is what happened on December 5. Turn the two on by default once the lifecycle records from real use show no stall near the thresholds.
- D-10 (second pull request) The coordinator composer holds a send the same way a thread does. Its hold is kept outside the component, by composer, because the viewer mounts the composer again when it borrows the box. The busy line above the box keeps its words (D-03): it is still true when a send cannot be held (no model yet).
- D-11 `doctor` without `--since` looks at the last 24 hours of the lifecycle file. The file keeps months of lines, and one old stall would otherwise fail every later run.
- D-12 A stop signal that reaches the exit guard when no other listener is left is sent again, so the system's default ends the process at once. Before, the guard took the signal and the process lived until the 120 s deadline.
- D-13 A coordinator hold ends as "not sent automatically" once its composer has been blocked for 30 s with the machine back and nothing loading. Time spent loading the access check or the project's settings is left out: both are reads from a server that may only just be back, and both clear by themselves. A read that failed is not loading. The time is added up, not restarted, because a failed session read is read again every 30 s; only a lost connection starts it over. Measured need on the branch build: 0.25 s after a resume, 1.6 to 2.4 s after a restart. Before, it waited the full ten minutes under a notice that promised a send. The thread hold keeps its ten minutes: its readiness also waits for providers to load, which was not measured under load.
- D-14 The lifecycle file drops its older half when a line would leave less than 64 KiB under the 1 MiB cap. The room is for the exit helper's line, added from a shell with no size check, and a line the other thread adds in the same moment. Stall thresholds from the environment are at least 2,000 ms, two looks of the watchdog thread; below that one late beat reads as a stall.
- D-15 The coordinator's composer does not hold a send when the window already knows the project refuses it: the project is paused or archived, or the window is signed out or read-only. Either copy of the project's settings counts (the shell's, which follows a save made in any window, and the snapshot read when the project opens, which the admission check reads), and so does the cached access grant; all three are kept while disconnected. Such a hold could only end as "not sent automatically". Send stays off there, as it was before the hold existed, the draft stays in the box, and the status line does not say "You can send once it catches up" (the findings of the third and fourth cross-model reviews; pull requests 1335 and 1338).
- D-16 The exit deadline's helper ends the server after the same wait as before (the deadline, then at most 3 s for the sampler) and leaves the sampler up to 30 more seconds to write its report, ending it only while it is still the helper's own child. The sampler takes what it needs from the process at its start (`-mayDie`). Before, the helper ended the sampler with the server, and on a loaded machine (load average above 100 on M5, measured on released 1.1.54 and 1.1.49) the forced exit left no stack sample (pull request 1342).

### Open
- The error that started the December 5 exit. The relay logged it at 21:03:38 UTC (Workers Logs, `log = crash_report`).

## Tasks

### T-01 Server: lifecycle record, exit deadline, stall watchdog
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/observability/serverLifecycleLog.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/serverLifecycleLog.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/ProcessExitGuard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/ProcessExitGuard.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/StallWatchdog.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/stallWatchdogThread.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/StallWatchdog.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/HeapSnapshot.ts, repositories/anton-abyzov/specwithcode/apps/server/src/telemetry/crashReportFiles.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/docs/operations/observability.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/observability/serverLifecycleLog.test.ts apps/server/src/observability/ProcessExitGuard.test.ts apps/server/src/observability/StallWatchdog.test.ts

### T-02 Doctor lists fatal errors, stalls and forced exits
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/diagnostics/lifecycleCheck.ts, repositories/anton-abyzov/specwithcode/apps/server/src/diagnostics/lifecycleCheck.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/trace.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/diagnostics/lifecycleCheck.test.ts

### T-03 Desktop app restarts a backend that stops answering
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/backend/backendLiveness.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/backend/backendLiveness.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/backend/DesktopBackendManager.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/desktopBootstrap.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/HeapSnapshot.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/backend/backendLiveness.test.ts apps/desktop/src/backend/DesktopBackendManager.test.ts apps/server/src/observability/HeapSnapshot.test.ts

### T-04 Thread send is held while this machine's server is out
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/lib/heldSend.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/heldSend.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/machineStatus.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/machineStatus.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ChatComposer.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/lib/heldSend.test.ts apps/web/src/lib/machineStatus.test.ts

### T-05 Coordinator composer never prints a raw transport error
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/lib/transientSendRetry.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/transientSendRetry.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorComposer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorComposer.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/lib/transientSendRetry.test.ts apps/web/src/components/studio/CoordinatorComposer.test.ts

### T-06 Hang drill on an isolated instance, and the report
- AC: AC-01, AC-02, AC-03, AC-04 | Files: .specweave/increments/1668-server-freeze-recovery-send-queue/reports/freeze-investigation.md | Test: bash ~/.specwithcode/m5/scratch/2026-12-05-m5-busy-socketreaderror/drill/run-drill.sh after

### T-07 Coordinator composer holds a send while this machine's server is out
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/useCoordinatorHeldSend.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/useCoordinatorHeldSend.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorComposer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorComposer.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectWorkspaceModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectWorkspaceModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/state/session.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/heldSend.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/heldSend.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/machineStatus.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/machineStatus.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/environmentUnavailableBanner.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/lib/heldSend.test.ts apps/web/src/lib/machineStatus.test.ts apps/web/src/components/studio/CoordinatorComposer.test.ts apps/web/src/components/studio/useCoordinatorHeldSend.test.tsx apps/web/src/studio/projectWorkspaceModel.test.ts

### T-08 Review follow-ups: rejection record, start-up tidy, doctor window, transport text, stop signal
- AC: AC-02, AC-03, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/telemetry/crashReportFiles.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/cursorSdk.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/cursorSdk.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/ProcessExitGuard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/ProcessExitGuard.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/StallWatchdog.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/StallWatchdog.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/stallWatchdogThread.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/serverLifecycleLog.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/serverLifecycleLog.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/diagnostics/lifecycleCheck.ts, repositories/anton-abyzov/specwithcode/apps/server/src/diagnostics/lifecycleCheck.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/trace.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/transientSendRetry.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/transientSendRetry.test.ts, repositories/anton-abyzov/specwithcode/docs/operations/observability.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/cursorSdk.test.ts apps/server/src/observability/ProcessExitGuard.test.ts apps/server/src/observability/StallWatchdog.test.ts apps/server/src/observability/serverLifecycleLog.test.ts apps/server/src/diagnostics/lifecycleCheck.test.ts apps/web/src/lib/transientSendRetry.test.ts
