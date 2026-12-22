<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=openai depth=standard repo=repositories/anton-abyzov/specwithcode base=c13e927d00458810e101c9feb9f7288da4e00214 head=8d0c5ce969e15a1611bb7db631c873e1d2dd905b at=2026-12-22T13:53:38.816Z -->
# Review: 1992 Concise coordinator results (Persi #1956)
Verdict: fix first · risk: high · 9 files · 2 findings (0 critical, 2 high)
Reviewer context: new session (gemini-4-neon on Antigravity reviewing GPT-6.3-Astra on Codex, range `c13e927d00458810e101c9feb9f7288da4e00214..8d0c5ce969e15a1611bb7db631c873e1d2dd905b`)

## [high] apps/ios/SWCKit/Sources/SWCSync/CoordinatorReceipts.swift:69 `classify` returns `.progress`, leaking agent turns and server wakes as user bubbles on non-coordinator threads

`CoordinatorReceipt.classify(_:outcome:)` returns `.progress` for `progressOnly(text)` and plain-title `"<title> reported back."` strings (`CoordinatorReceipts.swift:69-72`). In `CoordinatorReceipt.visible(_:coordinator:)` (`CoordinatorReceipts.swift:161-162`), `case .progress` only skips when `coordinator == true` and otherwise appends `row` unchanged without rewriting `row.kind` to `.notice` or deduplicating via `seen`.

Because `TranscriptFolding.conversation` passes `coordinator = false` for non-coordinator worker threads (`TimelineDetail.swift:50-58`), this introduces three regressions in Results only mode:

1. **Raw server wake prompts leak as `.user` bubbles.** `LaunchedWorkerWake` wakes any non-subagent launcher thread with `createdBy: .agent`, raw prompt text (`"Worker [X](studio://thread/t) finished: completed. Read it with studio_thread_read ..."`), and a `notification`. When `notification.summary` is a plain-title `"X reported back."` or matches `progressOnly`, `CoordinatorReceipt.input` (`CoordinatorReceipts.swift:147-150`) returns `.progress` instead of `.notice(summary)`, so `visible(..., coordinator: false)` keeps `row.kind` as `.user(text: <raw internal prompt>)`.
2. **Agent-authored user turns bypass `?? .hidden`.** For a `.userMessage` with `createdBy: .agent` and no notification whose text is `"Checking CI"`, `"Worked for 5m"`, or `"Task X reported back."`, `message(...)` (`CoordinatorReceipts.swift:140-142`) sees `display (.progress) != original (.notice)` and returns `.progress` instead of `nil`. `input(...)` therefore never hits `?? (author == .agent ? .hidden : nil)` and renders the transport message as a `.user` bubble.
3. **Duplicate plain-title notices stop deduplicating on non-coordinator threads.** Repeated `.notification` or `.systemNotice` rows with `"Finish and close increment 1624 speed gaps reported back."` all get `.progress` and skip `seen.insert(text)` (`CoordinatorReceipts.swift:163-165`), rendering every copy instead of collapsing duplicates.

Repro: construct a `ThreadProjection` with either (a) `.userMessage(.init(createdBy: .agent, messageId: "worker-relay", text: "Checking CI"))` or (b) `.userMessage(.init(createdBy: .agent, messageId: "launched-worker-wake:1", text: "Worker [X](studio://thread/t) finished: completed. Read it with studio_thread_read {threadId:\"t\"}."))` paired with `projection.messages[0].notification = .init(source: .init(kind: "background_task"), outcome: .completed, summary: "X reported back.")`, map with `TranscriptMapper.rows`, and fold with `TranscriptFolding.conversation(raw, detail: .concise, isRunning: false, target: .thread(ThreadRef(environmentId: "e", threadId: "worker-1")))`. Both leak as `.user(...)` rows.

Fix: return `.hidden` (not `.progress`) in `CoordinatorReceipt.classify` at `CoordinatorReceipts.swift:71`. Keep `.progress` exclusively on `TranscriptMapper.swift:30` for `.assistantMessage` replies matching `progressOnly`, so non-coordinator threads keep assistant `"Worked for 7h 12m"` replies while hiding routine notices and never leaking agent-authored `.user` turns.

## [high] apps/web/src/studio/projectCoordinatorMessageDisplay.ts:491 `role === "system"` guard regresses `role: "user", createdBy: "system"` worker receipts

Commit `8d0c5ce969` removed the `reported back` branch from the `message.role !== "assistant"` block at `projectCoordinatorMessageDisplay.ts:520` and moved `WORKER_RECEIPT` and plain-title `reported back` to lines 491 and 506 gated by `(note || message.role === "system")`.

Server-stored system messages in `projection.messages` use `role: "user", createdBy: "system"` (not `role: "system"`), and `apps/web/src/components/chat/conciseHistory.ts:107-112` calls `routineCoordinatorMessage` with `role: message.role` (`"user"`) and `createdBy: "system"` without `notification` for legacy `launched-worker-wake:` / `remote-worker-wake:` rows. Likewise, in `CoordinatorConversation.tsx:590-614`, a retained `role: "user", createdBy: "system"` row without `notification` or `delegatedCompletion` falls through to `routineCoordinatorMessage(message)` on line 614.

Repro (verified against `projectCoordinatorMessageDisplay.ts` at `8d0c5ce969` via Node):
- `routineCoordinatorMessage({ id: "r3", role: "user", createdBy: "system", text: "Worker reported back." })` returns `false` (was `true` at `c13e927d00`).
- `routineCoordinatorMessage({ id: "launched-worker-wake:1", role: "user", createdBy: "system", text: "[Fix error?](studio://thread/t) reported back." })` returns `false` (was `true` at `c13e927d00`).
- `routineCoordinatorMessage({ id: "r4", role: "user", createdBy: "system", text: "Finish and close increment 1624 speed gaps reported back." })` returns `false`.

Fix: change `(note || message.role === "system")` on `projectCoordinatorMessageDisplay.ts:491` and `:506` to `(note || message.role !== "assistant")`, matching lines 493, 503, and 515. Human messages (`!note && !peer && role === "user" && createdBy === "user"`) already return `false` at line 484.

## Verified areas and evidence

- Chronology, live append, replay, links, failures, decisions, detailed modes (`Folded steps`, `Everything`), and linear scaling (`runsById` in `CoordinatorConversation.tsx:381-395`, in-place `.push` in `coordinatorActivity.ts:528-530`, compiled `progressLine` regex in `CoordinatorReceipts.swift:35-37`) are clean.
- Verified evidence artifacts: `delivery.md`, `after-opus-1320.json`, `after-opus-390.json`, desktop/iOS before & after screenshots, `web-final.log` (86 passed), `ios.log` (38 passed), and `native/after.log` (`Tap.Screen testHistory` passed).

Nits: desktop `conciseHistory.ts:107` hides `COORDINATOR_PROGRESS` assistant lines (`"Worked for 7h 12m"`) in non-coordinator worker threads while iOS intentionally preserves them (`CoordinatorReceiptsTests.swift:358`).
