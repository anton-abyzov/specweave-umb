<!-- specweave review: reviewer=claude-opus-5-6 model=claude-opus-5-6 family=claude author=antigravity depth=standard repo=. base=d819ae095ea5b70575a810afd6e5f328828afdef head=4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1 at=2026-12-29T04:44:45.611Z -->
# Review: 2093-process-ledger-followup, closing
Verdict: ship

Commit read: `4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1`. The change is `e8496d687e` (PR #2184). `git log` and `git diff`, run file by file, show no later change to its four files. They are also identical to `1328846a8f`, the commit round 2 reviewed.

Findings: 0 critical, 0 high, 0 medium, 6 low. This was a reading review. I ran no tests. I formed findings 1, 2, 3 and 6 before opening `review-round2.md`. Findings 4 and 5 come from that report.

All code paths are under `apps/server/src/process/`.

## Findings

### 1. [low] `ProviderProcessLedger.ts:431` a cancellation during the save loses the stop marker

`Effect.onInterrupt` covers the stop and its polls (lines 415-440). It does not cover the `persistBlockedCandidate` calls at lines 470 and 508. That helper awaits a file write (`providerProcessLedgerState.ts:350`) before it stores `stopAttempted` (line 363). The code before this change marked an existing entry before the stop, so this is a small regression.

Failure on Windows: an open stops a deferred entry that has a new child process, and the polls after the stop are unreadable. The open is cancelled while the entry file is being written. The next open sees the process alive, stops it again and gets unreadable polls again. It finds no earlier attempt, so it returns `cleared: true` beside the live process.

It needs a cancellation inside one short file write, a process that survives two stops, and unreadable tables both times.

Fix: extend the interrupt handler over the save, or store the marker in memory before the write.

### 2. [low] `ProviderProcessLedger.ts:1410` a block recorded during the late read is missed

Confirmed blockers are scanned at line 1400. The late table read at line 1410 then waits, for up to 10 seconds. The second scan (line 1437) runs only when the late reap had work.

Failure on Windows: thread T has one late deferral, so the open starts the late read. During that read, a second close that matches T records a confirmed survivor. The late read fails, or shows the first process gone. The open returns `cleared: true` while `isThreadBlocked` is already true.

The old code returned `cleared: true` here too, only earlier, before the block existed. Later opens do see the block.

Fix: scan `liveMatching()` for confirmed blockers after the late read in every case.

### 3. [low] `ProviderProcessLedger.ts:1411` AC-03 does not hold when the late read fails

AC-03 says the open stops or blocks on a survivor that its own table shows alive. The code trusts only a second, fresh read. If that read returns `undefined`, the open returns `cleared: true`, even though its first table showed the process alive.

This is deliberate. The first table can be older than the close, and tests "Round 1 P1" (line 925) and "Round 1 P4" (line 1162) require this result. It also follows D-05, which allows Windows opens while the table is unreadable. The gap is in the spec text: the criterion and D-03 still describe the open's own table. The comment at `providerProcessLedgerState.ts:153` has the same old wording.

Fix: add "when the fresh read succeeds" to AC-03 and correct the comment.

### 4. [low] `providerProcessIdentity.ts:397` some desktop apps in toolchain folders can now be stopped

The folder rules (lines 290-294) make every program in the `nodejs` and Python `Scripts` folders stoppable, unless it is on the GUI list.

Failure: an agent opens `C:\Program Files\Python312\Scripts\spyder.exe`, or an Electron app from `C:\Program Files\nodejs\node_modules\electron\dist\electron.exe`. The app is recorded as a child process. After a server crash, recovery stops it. The old code protected both.

Only programs started from an agent's process tree are at risk. A desktop app the user opened is not matched, and the Windows kill also checks the start time.

Fix: add the known names to the GUI list, or accept the cost.

### 5. [low] `ProviderProcessLedgerFollowup.test.ts:455` the classification test misses some rules

Reading confirms the gap. The extensionless `javaw` and `pythonw` cases stay protected by the default, so they do not prove the `.exe` normalization. The per-user `pytest.exe` case matches by name, so it does not prove the per-user folder rule. Nothing covers the `nodejs` or `powershell` folder rules, and `go.exe` also matches by name.

Failure: someone removes one of these rules and the test stays green.

### 6. [low] `ProviderProcessLedgerFollowup.test.ts:356` some late-check branches have no test

The follow-up file has no case for a block that appears during the late read (finding 2). It also has no case for a cancellation during the save (finding 1). Round 2 lists five more branches whose removal left all tests green. I did not repeat those mutations.

Failure: a later edit to the late check can bring back a wrong `cleared: true` without a red test.

## What I looked for and did not find

- **Deadlock:** none. Opens and startup recovery take only `recoverySemaphore`. A close takes only its own `opLock`. No path holds one while waiting for the other. `acquireUseRelease` lowers `reapInProgressCount` on cancellation too.
- **Fast path:** an open skips the lock only when no recovery runs and no record matches its thread or is ownerless. Unreadable files and folders are stored as shared records that match every thread, so those opens still wait. A recovered entry is stored before its unreadable-file record is removed, so there is no gap between the two.
- **Shared failed read:** an open shares a failure only if it queued before that read finished. A cancelled read does not count. macOS and Linux never share one.

## Acceptance criteria

| Criterion | Does the code do it? | Test in `ProviderProcessLedgerFollowup.test.ts` |
| --- | --- | --- |
| AC-01 | Yes. Failed reads are shared on Windows only, which the text does not say. | "Finding 1a" (76), "Finding 1b" (169), the recovery guard (674), and the macOS case (1231) |
| AC-02 | Yes, for a cancellation during the grace wait. The marker is written when the open is cancelled, before the lock is released. Finding 1 is a later window. | "Finding 2" for a file (261) and for a directory (742) |
| AC-03 | Yes, when the fresh read succeeds. See finding 3. | "Finding 3" for an entry (357) and for an unobserved process (840) |
| AC-04 | Yes, for every program it names. Other runtimes are covered by a name list, so unlisted ones stay protected. | "Finding 4" (456) covers classification, recording and the stop after a crash |

## The five low findings in round 2

I agree with all five severities.

| Round 2 finding | My view |
| --- | --- |
| Cancellation during the save | Low. Same as finding 1. |
| Block recorded during the late read | Low. Same as finding 2. The old code gave the same answer to the caller. |
| GUI apps in `Scripts` and `nodejs` | Low. Same as finding 4. |
| Classification test misses three rules | Low. Confirmed by reading, finding 5. |
| Five branches without a test | Low. I accept its mutation results without repeating them, finding 6. |

Round 2 noted the AC-03 gap in its criteria table but did not count it. I count it as finding 3, because the spec is about to close with that text.

## Older behavior, not caused by this change

- `claude.exe` and `codex.exe` count as command-line tools in any folder. A desktop app with one of those file names is therefore not protected if an agent starts it.
- A Windows command line without quotes is cut at the first space. `C:\Program Files\App\app.exe` is read as `C:\Program`, so it is not recognized as an installed app.
- An open that arrives while a close of the same thread is still stopping its process returns `cleared: true`. The test "Round 1 P2" (1005) expects this.

## Not checked

- Windows is simulated only. No real Windows process table, kill script or install folder was used.
- I did not run the tests, the round 1 and 2 probes, or CI. The test results in `verify.md` and round 2 are theirs.
- I read the calling code in `ProviderSessionManager.ts` and `ProviderProcessSupervisor.ts` only around the ledger calls. I did not trace overlapping close and open through the full session manager.
