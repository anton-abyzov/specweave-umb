# Review: 2093 Harden process ledger locking and Windows CLI classification, round 2
Verdict: ship · risk: high · 4 files · 5 findings (0 critical, 0 high, 0 medium, 5 low)
Reviewer context: the round 1 review session (`claude-opus-5-6`), which did not write the code, plus two fresh reviewer agents and three fresh agents that tried to refute the findings

Reviewed commit: `1328846a8f185c4a0c8435073a4281a6933a6910` (base `96693581b4a7444ef4c05e64fe2c0ac08bb17307`, round 1 `9b8e543153592472ca33dc53f730bd0aa67bbfc5`), PR https://github.com/anton-abyzov/persi/pull/2184

All paths below are under `apps/server/src/process/`. "Base" means the same probe run on the base commit. All five findings survived the refutation pass. None blocks the merge.

## Round 1 findings

| Round 1 finding | Result |
| --- | --- |
| High: a close in progress makes a Windows open fail | Fixed. P1 and P2 pass. |
| Medium: the same on macOS and Linux | Fixed. P3 passes. |
| Medium: stale table in the late check | Fixed. P1 and P4 pass. Judging late deferrals with the old table fails both tests. |
| Medium: `javaw` and `pythonw` without `.exe` | Fixed. `ProbeJavaw` passes. |
| Medium: GUI programs in the Git, Java and Python folders | Fixed for all six named programs. A smaller case remains, below. |
| Low: failed-read sharing off Windows | Fixed. Removing both platform checks fails the new test. |
| Low: folder-rule tests and missing CLI tools | Tools fixed. Test coverage is partly fixed, below. |
| Nit: `reapInProgressCount` interruption | Fixed by `Effect.acquireUseRelease`. |

## [low] ProviderProcessLedger.ts:432 a cancellation while the result is being saved loses the stop marker

`Effect.onInterrupt` covers the stop and its polls, but not the `persistBlockedCandidate` calls after them. That function sets `stopAttempted` only after it has awaited the file write (`providerProcessLedgerState.ts:347`). Base set the marker before the stop when an entry record already existed, so this is a regression from base.

Failure: on Windows, an open stops a deferred entry, finds a new descendant, and its polls are unreadable. It is cancelled during the file write. The next open sees the process alive, its polls are unreadable too, and it returns `cleared: true` beside the live process.

It is low because the cancellation must land inside a short file write and the process must survive the stop. The next open also sends another stop. AC-02 covers cancellation during the grace wait, and that works.

Fix: extend the `onInterrupt` scope over the save, or set the in-memory marker before the awaited write.

Evidence: `review-round2-probes/ProbeR2Persist.test.ts` fails on head and passes on base. A variant with a real file write gave the same result.

## [low] ProviderProcessLedger.ts:1410 a block recorded during the new late read is ignored

The check for confirmed blockers runs before the late read. It runs again only when the late reap has work (line 1428). If a second close on the same thread records a confirmed survivor during that read, and the first late process is gone or the read fails, the open returns `cleared: true` while `isThreadBlocked` is already true.

It is low because it needs two overlapping closes on one thread on Windows. Base also returns `cleared: true` in this order of events, but before the block is recorded. Later opens still see the block.

Fix: after the late read, always scan `liveMatching()` again for non-deferral records, including when `freshTable` is `undefined`.

Evidence: both late-read cases in `review-round2-probes/ProbeConcLate.test.ts` fail on head and pass on base.

## [low] providerProcessIdentity.ts:397 GUI apps in the Python `Scripts` and `nodejs` folders became stoppable

`C:\Program Files\Python312\Scripts\spyder.exe` and `C:\Program Files\nodejs\node_modules\electron\dist\electron.exe` match a folder rule and are not in the GUI list. If an agent opened one, it is recorded as a descendant and stopped in crash recovery. Base protected both.

It is low because pip and npm more often install to folders that base never protected. The paths are assumed typical layouts, not checked on a Windows machine.

Fix: add the known names to the GUI list, or accept this as the cost of covering `Scripts\uvicorn.exe`.

Evidence: a simulated track, crash and reap recorded and killed both on head, and neither on base. `review-round2-probes/ProbeVer-classification-tests-v3.test.ts` checks the recording step.

## [low] ProviderProcessLedgerFollowup.test.ts:455 the classification test misses three rules

All 54 ledger tests still pass after removing any one of these: the `.exe` normalization, the per-user folder rule, or the GUI launcher check. The `go/bin`, `nodejs` and `powershell` folder rules can also be removed one at a time. The extensionless `javaw` case passes because unlisted programs are protected by default.

Fix: add `...\nodejs\node` without `.exe`, a per-user `Scripts\uvicorn.exe`, and `Scripts\pythonw.exe`.

## [low] ProviderProcessLedgerFollowup.test.ts:741 five new branches have no test

All 54 tests still pass after each of these changes: not marking an existing entry on interruption, storing the interrupted marker as a confirmed survivor, using the captured record instead of reading it again in the late check, removing the scan after the late reap, and removing the immediate block on confirmed records. No fault was found in the shipped branches.

## Acceptance criteria

| AC | Result |
| --- | --- |
| AC-01 | Met. Sharing is limited to Windows, and an interrupted read does not advance the epoch. |
| AC-02 | Met for unreadable files and directories when the open is cancelled during the grace wait. |
| AC-03 | Met when the fresh read works. If it fails, the open returns `cleared: true` even though its first table showed the process alive. Round 1 asked for this and it follows D-05, but the AC text does not mention it. |
| AC-04 | Met for the programs it names. |

Same as base, so not findings: `python3.12.exe`, `Git\usr\bin\env.exe` and `docker-compose.exe` are still treated as desktop apps. The spec's Approach still lists the Git and JDK folders as exempt, but the code now uses a name list for them.

## Checks run

- The 54 tests in the four ledger files pass on head. All five round 1 probe tests pass.
- 8 of the 13 follow-up tests fail on base. The other five are guards for round 1 regressions that base did not have.
- Classification was compared between head and base over 2,520 command strings. Nothing became newly protected.
- 21 single mutations were run against the follow-up tests: 8 were caught and 13 survived. Two survivors do not change behavior.
- The four changed files pass the format check.
- PR checks on the reviewed commit: 23 passed, 14 skipped, none failed.
- Line counts: `ProviderProcessLedger.ts` 1,487, `providerProcessIdentity.ts` 1,464, `ProviderProcessLedgerFollowup.test.ts` 1,311, `providerProcessLedgerState.ts` 373. All are under 1,500.
- Not tested: a real Windows machine, or overlapping close and open through the full session manager.

Nits: the comment at `providerProcessLedgerState.ts:153` still says "already-read live process table", but the caller now passes a fresh one.
