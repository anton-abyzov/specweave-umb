# 1427 closing check, December 29, 2026

**Result: 1427 stays paused.** AC-12 is a security criterion and one of its clauses is not met on current main. Nothing was accepted, skipped or marked as verified in this pass.

Checked: `anton-abyzov/persi` `origin/main` at `247b5f636545dfe7a1b5ecef451e535af3736c19`. The criteria were read against the code and tests. Paths are relative to the app repository.

## What fails in AC-12

The clause: "Each refusal names both machines ("M5 no longer takes messages from linux-mini…")."

When the owner revokes linux-mini on M5, the sender never sees that sentence:

1. `revoke` also revokes linux-mini's sign-ins (`apps/server/src/fleet/WorkGrants.ts:501`, `apps/server/src/persistence/AuthSessions.ts:317`).
2. The next message fails authentication, so the route answers a bare 401 `unauthorized` (`apps/server/src/handoff/handoffRoute.ts:188`). The branch that names both machines is later, at line 229.
3. linux-mini words the 401 as "M5: this machine's work grant there was revoked" (`apps/server/src/handoff/handoffPeers.ts:752`). It does not name linux-mini.

An expired grant takes the same path after the sweeper has turned it into a revoke (`WorkGrants.ts`, `expireDue`).

The message is still refused, so this is not an access hole. It was found by tracing the code, not by a live run. The test "words the route's revoked refusal with both machines" calls `receiver.revoked` directly, so it does not cover this path.

Smaller gaps in the same criterion:

- The team-rules refusal does not name both machines (`handoffRoute.ts:255`).
- No test covers the 30-second limit on an outer retry: a first attempt in time, a transient failure, then the deadline passes. The code does check it (`apps/server/src/orchestration-v2/RunExecutionService.ts:1701` and `:1809`).

The other AC-12 clauses are met in code: membership, grant coverage, revoked, expired, capability, personal assistant refusal, the refused `studio_thread_send` in a linked project with an active coordinator, the checks at save and at send, and the 30-second limit. Their test files passed on this commit: 10 files, 200 tests, no failures. They were run directly, not through `specweave verify`.

## All 20 criteria

| Criterion | State on current main |
|---|---|
| AC-01 | Partly. Every agent is told its machine. Only the coordinator gets the clock line; workers get "You run on <machine>". |
| AC-02 | Partly. The step rule reaches every agent. Only the coordinator is told to name another thread's machine. |
| AC-03 | Met as instruction text. Increment 1863 narrowed the user-step sentence. |
| AC-04 | Met, with changed wording. The grant refusal now points at `studio_coordinator_message`. The named Codex text has no test. |
| AC-05 | Partly. "This machine" remains where the machine shown can be remote, for example `apps/web/src/components/studio/InPlaceProjectSettings.tsx:141`. Increment 2005 folds the header tag in narrow panes. |
| AC-06 | Met at the default detail level. Increment 1966 moved the labels to a tooltip in Concise. |
| AC-07 | Partly. The iOS access card names the machine without its colour. One expanded coordinator question card names no machine. |
| AC-08 | Met. |
| AC-09 | Not met now. Increment 1744 deleted the fixture on December 9, 2026 (`63546add68`). |
| AC-10 | Met per the ledger: reviews, merges and v1.0.406. |
| AC-11 | Met. |
| AC-12 | **Not met**, see above. |
| AC-13 | Met, but stored differently: the message waits in the receiver's own store, so a later revoke still reaches it. |
| AC-14 | Partly. Report refs work. A thread ref on the sender's machine is dropped (`apps/server/src/project/CoordinatorMessageReceiver.ts`, `placeRefs`). Thread and file reads are not limited to the refs a message named. |
| AC-15 | Partly. The sender is not told that a repeat merged; the tool returns only an id and a state. |
| AC-16 | Partly. `waiting` holds one request, not all open ones. |
| AC-17 | Partly. The sender's agent gets `queued`, not that the receiver is offline. A refused message can also show "was offline for 24 hours". |
| AC-18 | Met at the default detail level. Increment 1977 hides messages without a step in "Results only", unless they are problems. |
| AC-19 | Partly. The message itself is never pushed. The turn it wakes can send an ordinary completion alert to the phone (traced in code, not observed). |
| AC-20 | Not met now. It used the same deleted fixture as AC-09. |

## Unverified here

The live run on m4 and M5 of November 21 to 22, 2026 (T-09). The ledger says it passed. Its report is on m4 and was never committed, so it was not read.

## Not done, and why

- **Grouping under the cap of 8:** left at 20. The gate derives criteria from finished tasks and all 9 tasks are done, so with 8 criteria it would no longer hold AC-12 back.
- **`specweave verify`, the closing review and `specweave complete`:** not run, because AC-12 fails.
- **Accept-skips:** none recorded. The closing brief does not allow accepting a criterion where evidence shows a failure.

## What closes it

1. In `handoffPeers.ts`, name both machines when a coordinator message gets a 401. Do the same for the team-rules refusal. Add a test that revokes through `WorkGrants` and sends through the route, and one for the retry deadline.
2. Fix or narrow the partly met criteria. AC-14's read limit concerns access, so it needs a fix or the owner's decision.
3. Group the criteria to 8 or fewer, then run verify, one review by another model family, and complete.

Possible grouping: AC-01 to AC-04; AC-05 to AC-08; AC-09, AC-10 and AC-20; AC-11, AC-13 and AC-16; AC-12 alone; AC-14 alone; AC-15 and AC-17; AC-18 and AC-19.
