# 1306 closing review after PR 2214 (four Claude agents)

Outcome: fix first. Reviewed commit `ce7ca649cee94562cd60bcb5ec4da50b323d5da9`. PR 2226 fixed the saved effort, the picker note and the missing title and note tests.

## Confirmed findings

- **medium** `apps/server/src/orchestration-v2/Orchestrator.ts:6671-6678; packages/shared/src/model.ts:633-635`: This contradicts AC-06, which says "the saved effort stays as it was". While a run is active, the server passes only the last queued selection as the saved one. If that queued message is on another model, ultrathinkForOneMessage finds no saved effort and removes the option. It never falls back to projection.thread.modelSelection, which holds the effort for the picked model. Scenario: A thread is saved at claude-opus-5-5, effort low, with a turn running. A message on Sonnet is queued. On the same phone the person picks Opus again, and both apps then deliberately restore the thread's own options including low (ChatView.swift:1467-1469, ModelDraft.kt settingModel). They choose Ultrathink and send. I called the real function with the queued Sonnet selection and got options [{fastMode:true}], with no effort. With the thread's own Opus selection it returned low. When that run starts, Orchestrator.ts:2754 writes the queued run's selection to the thread, so low becomes the model default. The desktop-queues, phone-sends case is the same. The existing queued-model test covers only Ultrathink on the queued model. Suggested fix: use the queued selection if it is the same instance and model, otherwise the thread's selection if that matches, and add this case to Orchestrator.ultrathink.test.ts.

- **medium** `apps/web/src/components/chat/ModelPickerBackgroundWorkNote.test.tsx:17`: AC-05 has no rendering proof. The test covers only the label function. No test renders the note or its sentence that a model or effort change waits, or passes the optional prop through the picker. By reading, the wiring is correct (ChatView.tsx:17259, ChatComposer.tsx:6258, ProviderModelPicker.tsx:782, ModelPickerContent.tsx:1525). Scenario: One link drops the optional prop. It still type-checks, the picker shows no note, and the AC-05 test still passes. This is a gap in proof, not a current defect.

- **low** `apps/server/src/orchestration-v2/ProviderFailure.ts:613`: No test asserts the AC-02 timeline title. A search finds that title only in the banner test and the shared title-function test, and the timeline uses item.title instead (session-logic.ts:449-453). I lowered this from medium because the shipped code is simple and correct on reading. Scenario: Someone removes the branch. The timeline card reads "Provider error" again, and no test asserting this title on the item fails.

- **low** `apps/web/src/components/chat/ModelPickerBackgroundWorkNote.tsx:17`: With two or more pieces of work the picker note gives counts, not names. presentPendingBackgroundWork builds title from counts per kind, and the names are only in fullLabel. Scenario: A settled Claude thread runs subagents Review A and Review B. The picker says "Waiting on 2 subagents." and names neither, although AC-05 asks for a note naming the work.

- **low** `apps/web/src/components/ChatView.tsx:17259; packages/shared/src/orchestrationV2PendingBackgroundWork.ts (derivePendingBackgroundWork)`: The picker note can name work that Claude does not host. The roster is filtered by active provider thread, but running turn items are added from every provider thread. providerHostedBackgroundWork removes only pull request watches. Scenario: A Codex dev server is still running after the thread moved to Claude, a state described at Orchestrator.ts:11838. The picker says a model or effort change waits for it. The Claude adapter checks only its own roster and subagents, so the change applies at once and the advice to stop the server is wrong.

- **low** `packages/shared/src/model.ts:583; apps/server/src/orchestration-v2/Orchestrator.ts:6671`: An Ultrathink picked on a phone for a slash-command message is dropped without notice. Leaving the command unprefixed is deliberate and tested, but AC-06 states no exception and nothing tells the person. Scenario: On a phone the person picks Ultrathink and sends "/review a" on a thread saved at low. The real function returned the text unchanged with effort low, so Ultrathink applies to nothing.

- **low** `apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts:4735-4814`: AC-01 proof is partial. The removed-folder case checks message and code. The coordinator tool case checks only the error class. I found no refusal test for a permission-mode change. The code is correct on reading: permissionMode is in the core key (ClaudeAdapterV2.ts:2354-2362), so a change reaches the same refusal branch. Scenario: permissionMode is dropped from the key. A thread narrowed from Full access to approval-required then keeps its Full access process while work runs, and the AC-01 tests cited do not cover it.

- **low** `umb/.specweave/increments/1306-background-work-never-leaves-a-thread-stuck-on-a-settings-change/reports/closure.md:20`: "The PR was merged without waiting for it" is wrong. The iPhone widths check had already failed. Scenario: GitHub shows job 162304049741 failed on ce7ca649c at 06:52:27 UTC and PR 2214 merged at 07:16:47 UTC. A reader would think the check was still running, when the merge went in over a failure finished 24 minutes earlier.

- **low** `umb/.specweave/increments/1306-background-work-never-leaves-a-thread-stuck-on-a-settings-change/reports/closure.md:18`: "Rounds 1 and 2 found four problems" does not match the review records without explanation. They list three findings (two, then one) and one nit. Scenario: Someone checking the note against the two review files counts three findings. Four is right only if the queue-order nit is included, which the note does not say.

## Refuted

- AC-04 test gap in claudeModelOptions.test.ts:98, as a defect: the criterion is proven by exact note text in ClaudeAdapterV2.test.ts (effort xhigh and fast mode, each naming the command). Missing plural, truncation and redaction tests are extra coverage. I found no wrong output.
- AC-03 ChatView wiring, as a defect: I read ChatView.tsx:10929-10947 and the wiring is correct. It counts only provider-hosted work, is enabled only for the resumable failed run, and passes the real Stop and Continue handlers. The missing wiring test is a coverage note, not a failure.

## Notes

- The verdict rests on AC-06. No high finding remains, but one clause of the criterion has a reproduced counterexample, so I do not count it as proven. The fix is small: a fallback to the thread's selection plus one test case.
- By criterion: AC-01 to AC-04 are implemented correctly on reading, with the proof gaps listed. AC-05 works for one piece of work, but only its label function is tested. The first half of AC-06, where a waiting turn keeps the opened keyword, is implemented for new turns (ClaudeAdapterV2.ts:9653) and steers (:9985). The test at ClaudeAdapterV2.test.ts:4595 covers new turns; I read it and did not run it.
- I ran three test files at ce7ca649c, all passing: ThreadErrorBanner.test.tsx 17, ModelPickerBackgroundWorkNote.test.tsx 2, BackgroundWorkStop.integration.test.ts 11. I also called ultrathinkForOneMessage directly from a one-line script. The checkout was clean afterwards.
- GitHub confirms PR 2214 is merged, with the head and squash hashes given in the closing note.
- Review round 1 raised a neighbouring case: the queued model differs from the thread and Ultrathink is picked on the queued model. The fix covered that direction and left the reverse one open.

## Not checked

- The AC-06 failure was not run end to end through the orchestrator. It rests on the real function's output plus reading the dispatch and queue-start code.
- No Swift or Kotlin tests, simulators, phones, live Claude process or running app were used. Phone behaviour comes from reading the code.
- I did not re-run ClaudeAdapterV2, Orchestrator.ultrathink, ThreadLaunchService, MessagesTimeline or BackgroundWorkBlockRecovery tests. The auditors report them passing.
- I made no mutations, so statements that a test would stay green come from reading and text search.
- I did not re-check the merge auditor's diff comparison with main, the same iPhone failure on the other branch, the passing rerun, or the claim of three passes out of three on M5. The auditor found no log for that last claim.
- I did not check how the phone apps show the refusal card.
