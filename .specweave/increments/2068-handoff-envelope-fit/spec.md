# 2068 Cross-machine handoff fits its opening prompt and preflight tells the truth

## Problem

A thread with several finished child agents cannot move to another machine. The destination receives the whole checkpoint, then builds one opening message that holds every child's full brief and result, and refuses it past 3,500 characters. "New Year snow check on m3" (8 settled children, 0 effect receipts) rendered 151,590 characters; its smallest child alone rendered 11,410. No control in the app makes it smaller, and any receiver on the same code refuses it.

The dialog says "Ready. It will wait there for your next message." because preflight never checks the opening message. The refusal comes only at takeover, after the source is held and a running turn was stopped.

Found later, on the real machines (December 26, 2026): a delegated thread fails before anything is sent with `Expected a value with a length of at most 300 at ["threads"][...]["checkpoint"]["turnKey"]`, shown as "Couldn't reach m4". A delegated thread's id holds its parent's id, and the turn key holds the thread id twice: on m4, 4,709 of 37,344 runs have a key over 300 (longest 688), 247 have a run id over 256. The background copy of every thread also stopped: a checkpoint whose worktree was removed crashed the loop on each tick (about 4,000 log lines), so later threads got no copy.

Evidence: `.specweave/reports/threads/2026-12-26-cross-machine-handoff-fails-after-fc7cf8-52be70.md` (measured on the retained checkpoint).

## Scope

In: the opening message planner, the durable handoff record on the destination and its reader, sender-side deduplication and structured child receipts, a capability for mixed versions, preflight parity, refusal recovery, the dialog's stale "Ready".

Out: a separate transport for checkpoint metadata over 4 MiB (it is refused before the hold, with the measured size), Git bundle parts, carrying a first machine's child record on through a second move, a real move of Anton's thread.

## Acceptance Criteria

- [ ] AC-01: A thread whose child records or receipts do not fit the opening message moves: the 8-child, 151,590-character shape produces an opening message of at most 3,500 characters, idle or resumed, with the Stop, ownership and no-replay rules, the count of settled children, and a working way to read the rest. A handoff that fitted before opens with the same text as before.
- [ ] AC-02: Everything left out of the opening message is readable in full on the destination by that thread, in pages, with the source off and after a restart, and only by callers who may read that thread. A record that is missing or altered stops the thread's first turn with the reason.
- [ ] AC-03: The parent's last instruction and the parent's receipts travel once instead of once per child, each child's own receipts also travel as data with their full identity, and no receipt is dropped. A checkpoint over the 4 MiB metadata limit is refused before the thread is held, with its size and what to do.
- [ ] AC-04: An updated destination takes a large thread from a source that is not updated. An updated source sends small threads to an older destination as before, and refuses a thread that destination cannot open before anything is held, naming the machine to update.
- [ ] AC-05: Preflight and takeover apply the same checks to the same checkpoint, so a thread that preflight calls ready is not refused at takeover for its children or its size. The dialog never shows "Ready" for another machine, model or run than the one selected now.
- [ ] AC-06: After a definite refusal the source thread is active again and its interrupted turn restarts once; if the release cannot be saved nothing restarts and the person is told; a turn a person stopped is not restarted. A restart that cannot happen yet (the machine is paused offline, storage failed, the app restarted) stays owed on the thread and happens on the first tick that allows it.
- [ ] AC-07: A thread whose ids are of any length moves, by hand and automatically, to this release and to earlier ones: keys over the wire limits are digested the same way everywhere, side effects are still found after the move, and an automatic move still matches its run.
- [ ] AC-08: A value the state files cannot hold fails that one write with a readable reason instead of crashing, and a long error, note, receipt or machine name never causes it. One thread that cannot be copied never stops the copies of the others; a removed worktree is read from another checkout of its repository, and a failure waits for its retry. The dialog says "Couldn't reach" only when the other machine did not answer.

## Approach

1. `handoffSeed` in `handoffPreflight.ts` stays word for word: it is what older receivers run. A new pure planner (`handoffSeedPlan.ts`) returns it unchanged when it fits with its final framing. Otherwise it writes a compact message from whole lines only: mandatory rules and the record reference first, then the next step, running children, receipts, done, open questions, skipped paths and the last messages while they fit, with a count for what is left out. Mandatory text is bounded by the schema (label 120, branch 512), so it always fits.
2. The full record is written under the state directory (`HandoffContextStore.ts`), named by the continuation thread and its digest, written if absent, and read back before anything else on the destination changes. A missing or altered file is rebuilt from the local replica when that gives the same digest. The thread record keeps the digest and the source, thread, sequence and epoch. A new read tool, `studio_handoff_context`, pages it. A thread reads only its own record; a client outside a thread names one and passes the same access check as other thread reads.
3. The turn gate verifies the record before any first turn, idle or resumed. The structured journal, `resumeTurnKey` and the epoch guards stay authoritative.
4. `checkpointLocked` puts the parent instruction in the first child's brief only, leaves parent receipts to the checkpoint's own journal (every receiver already lists them), and adds an optional `effects` array per child.
5. Capability `handoff.context-fit`. Without it, the source runs the older formatter on its own checkpoint in `peerPreflight` and again after it stopped a running turn, and refuses before the takeover.
6. `threadFailures` gains the unknown-child check; takeover uses its answer. Size can no longer fail on an updated receiver.
7. `releaseRefused` reports whether it was saved; only then does the interrupted turn restart. A later release restarts it too, after a restart cut the move or a failed save, but only when the newest stop request of that run is the handoff's own; a person's Stop, an update, the watchdog or another agent leaves it stopped.

8. The run a move stops is written on the thread record (`resumeOwed`) before the stop, and kept by the release. `makePayOwed` starts it after the release, after Resume this machine and after each tick, and clears it when the restart is accepted, can never happen, or another turn runs. The orchestrator stores no refusal for this one command when the turn gate or storage caused it, so the same command id is judged again.
9. `handoffIds.ts` bounds turn keys (300), trigger run ids (256) and side-effect targets (1,000): short values are unchanged, longer ones keep their start plus a SHA-256. The wire limits stay, because earlier releases enforce them. Batch and plan rows keep the full thread id, so their own limit is raised.
10. State files and peer calls encode as effects; a value that does not fit is a typed local failure.

Limits: a source must run this release for its delegated threads to move, whatever the destination runs. Record files stay on disk when their thread is deleted.

Rejected: raising the 300 limit on the wire (every machine not yet updated would refuse the thread); raising 3,500 (it still puts unbounded old assignments in a new session); a pointer to the source thread (the source may be off); parsing child text to decide what is safe.

Risks: `HandoffReceiver.ts` is already over 1,500 lines, so the change must move code out of it.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Reader is a new tool, not a view of `studio_thread_read`, because its pages are one text and not timeline items (reversible).
- D-02 The record is a file per continuation, not part of `handoff-mode.json`, which is rewritten on every lease tick (reversible).
- D-03 The sender deduplicates for every peer: older receivers read the same text in one prompt, so no negotiation is needed.
- D-04 AC-08 now holds three former criteria word for word (it, the ninth and the tenth): the verifier accepts at most 8, and all three belong to T-04.

### Open
- none

## Tasks

### T-01 Fit the opening message and keep the full record on the destination
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffSeedPlan.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffContextStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffReceiver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffTurnGate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffState.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/thread/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/thread/handlers.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/handoff/handoffContextFit.test.ts apps/server/src/handoff/handoffPreflight.test.ts

### T-02 Send parent data once and child receipts as data
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffMode.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ChildMachineHandoff.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/handoffMode.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffPeers.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/handoff/HandoffMode.test.ts apps/server/src/orchestration-v2/SubagentMachineHandoff.test.ts

### T-03 Negotiate, check before the hold and recover from a refusal
- AC: AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffWire.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffMoves.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffTransferRunner.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffResume.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/handoff/HandOffThreadDialogModal.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/handoff

### T-04 Move threads with long ids and survive bad values
- AC: AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffIds.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffMode.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffModeStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffTransferStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffPeers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/bundleGit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/LimitHandoffAdapter.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/handoffTransfer.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/handoff/HandoffResults.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/handoff/handoffLongIds.test.ts apps/server/src/handoff/HandoffMode.test.ts apps/server/src/handoff/HandoffModeStore.test.ts apps/web/src/components/handoff

### T-05 Keep a stopped turn owed until it starts again
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffResume.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffTransferRunner.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffMoves.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffState.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/handoff/handoffContextFit.test.ts apps/server/src/handoff/handoffOrchestrator.test.ts
