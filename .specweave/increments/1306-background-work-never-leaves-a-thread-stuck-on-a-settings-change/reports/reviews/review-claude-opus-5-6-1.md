<!-- specweave review: reviewer=claude-opus-5-6 model=claude-opus-5-6 family=claude author=cli depth=standard repo=repositories/anton-abyzov/specwithcode base=332284884ae304a9f99d81b244f65b908f8f7c45 head=a32d84fbe72b62524c2d84887dfb314d8fc50def at=2026-12-29T08:43:58.250Z -->
# Review: SpecWeave increment 1306, closing review
Verdict: ship

**Reviewed commit:** `a32d84fbe72b62524c2d84887dfb314d8fc50def` (head of PR 2226, merged as `a75beeddb1`). PR 2226 was reviewed as `332284884..a32d84fbe7`. PR 2214 and the original PR 180 work were checked as they stand at this head.

No high finding and no unmet criterion. The low findings below do not block closing.

## Findings

### [low] `apps/server/src/orchestration-v2/QueueFollowsThread.ts:108`: the restored effort is fixed at send time, so cancelling the earlier queued message still changes the saved effort

1. The thread is saved on Opus at `high`, with a turn running.
2. The phone queues message 2 on Opus at `low`, then message 3 with Ultrathink. Message 3 is stored with `low`, copied from message 2.
3. The person cancels message 2. `dispatchQueuedRunCancel` (`Orchestrator.ts:10242`) changes only the cancelled run.
4. Message 3 starts and saves `low` on the thread, although the only message that asked for `low` never ran.

Reordering has the same cause: moving the Ultrathink message behind a later effort change puts the older effort back. PR 2214 already behaved this way, and any queued message that carries its own selection does too. It needs a manual queue edit, so I do not count it against AC-06.

### [low] `apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift:1509` and `apps/android/sync/src/main/kotlin/com/specwithcode/sync/ModelDraft.kt:159`: a plain message after the Ultrathink one can still reset a queued effort

All four sends happen while one turn on model A is running:

1. Send 1 switches to model B at `low`.
2. Send 2 switches back to A.
3. Send 3 picks B again with Ultrathink. The phone builds this pick from B's defaults, with no effort (`ModelChoice.selection`). The server correctly stores `low`, which is the PR 2226 fix.
4. Send 4 is plain. The phone repeats its own record of send 3, which is B with no effort. When that run starts, B goes from `low` to the model's default.

The phone shows B's default effort at steps 3 and 4, so the result matches its screen. It takes three model switches within one turn.

### [low] `apps/web/src/components/chat/ModelPickerBackgroundWorkNote.tsx:19`: the first known limit is a narrow exception to AC-05

The label checks that the thread's provider is Claude, but not which provider hosts the work. A thread that moved to Claude while another provider's dev server runs is told that a pick waits, although it would apply at once. The note is wrong in that case, but nothing is blocked or lost. AC-05's main case and its silence for other providers hold. `closure.md` discloses this limit.

### [low] `reports/closure.md:16`: the closing review by four Claude agents has no saved report

The defect it describes is real, and PR 2226 fixes it. But `reports/` and `reports/reviews/` hold only the Gemini reviews, so a later reader cannot check the "fix first" verdict or what else those agents found. Save that report or say where it is.

### [nit] `reports/closure.md:16`: the reviewed head of PR 2214 is not its merged head

Round 3 said ship at `3cca56b96d`. The PR merged from `ce7ca649ce`, which adds a merge of `main`. That merge changed no Ultrathink file on the server, iOS or Android, so the review still applies. One clause would make this clear.

## Verification notes

**Criteria**

| Criterion | Result |
|---|---|
| AC-01 | Holds. Folder, permission and tool changes reach the same named error (`ClaudeAdapterV2.ts:9202-9216`), and `ProviderFailure.ts:256` gives it the code. The removed-folder test checks code and message; the tool-change test checks only the error class. `closure.md` says so. |
| AC-02 | Holds. The timeline title is set at `ProviderFailure.ts:613`, the banner title in `providerFailureDisplayTitle`. Both have tests. |
| AC-03 | Holds. Both surfaces show the single action while work runs, then Continue, and never Switch model. I read the `ChatView.tsx` wiring: stop must be accepted, then the run continues when the list empties or after 8 seconds. |
| AC-04 | Holds. A test asserts `Effort xhigh applies when command "Background sleep test" finishes.` |
| AC-05 | Holds, with the exception above. |
| AC-06 | Holds. `startTurn` and `steerTurn` keep the opened keyword while a selection waits. A picked Ultrathink moves into the message text and the saved effort is restored. |

**Second known limit (slash commands):** it does not break AC-06. A prefix would stop the command from running, and the saved effort is still kept.

**PR 2226 sequences traced in the code**

- These keep the effort: the same model queued earlier; another model queued last; both in either order; an immediate start that ends up queued; a late steer; a steer or restart with a queue waiting; a send ahead of a held queue; and an older saved Ultrathink.
- Server notifications that follow the thread are skipped correctly.
- The condition in `dispatchMessage` matches `shouldQueue` for a person's messages.
- If the thread has already moved to model B, Ultrathink on A starts at A's default. The thread stores one selection, so no effort for A exists to restore.
- Separate from Ultrathink: a plain phone message with no selection, queued behind an effort change, takes the thread's older effort (`Orchestrator.ts:6679`).

**Picker label:** one item, several named, unnamed, mixed and more than three items all read correctly.

**`closure.md` facts confirmed**

- PRs 180, 2214 and 2226 are merged, and the merge hashes given for 2214 and 2226 are correct.
- The Gemini round counts and final verdicts match the review files.
- The iPhone job on the PR 2214 head failed at 06:52 UTC, 24 minutes before the 07:16 merge. Its rerun passed.
- Run 52460018401 is on `1488-person-only-sign-in-view` and failed at `SignInRecoveryTests.swift:139`. It also failed at line 153, which `closure.md` does not mention.
- `verify.md` cites green CI on the reviewed head, and the PR's checks are green.

**Tests run (4 files, 47 tests, all passed)**

- `Orchestrator.ultrathink.test.ts`: 4
- `ProviderFailure.test.ts`: 33
- `ModelPickerBackgroundWorkNote.test.tsx`: 3
- `BackgroundWorkBlockRecovery.dom.test.tsx`: 7

I changed no repository file.

## Not checked

- I did not run `ClaudeAdapterV2.test.ts`, `ThreadLaunchService.test.ts`, `ThreadErrorBanner.test.tsx`, `MessagesTimeline.test.tsx`, `ModelPickerContent.test.tsx` or `TraitsPicker.advisor.test.tsx`. I read the relevant cases in some of them.
- Swift and Kotlin tests, simulators, a live browser and a real Claude process.
- The first two findings come from reading the code. I did not reproduce them with a test.
- Which test failed on the PR 2214 head: the log GitHub returned was from the passing rerun.
- The name of the failing file-transfer test: I confirmed only that `PR Gate (server 9)` failed on the first head of PR 2226. The Gemini review names the test file.
