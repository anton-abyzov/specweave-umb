<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=cli depth=standard repo=repositories/anton-abyzov/specwithcode base=cc542f18ff8e3f5a3c979decf1cc6b53702ce830 head=e04f2097734caa6accd3bc5418ac3efa1602ff93 at=2026-12-29T08:26:24.838Z -->
# Review: PR #2226 Saved effort behind queue & picker work names (1306)
Verdict: ship · risk: low · 8 files · 1 finding (1 medium)
Reviewer context: new session

Reviewed commit: `e04f2097734caa6accd3bc5418ac3efa1602ff93` (PR #2226 in `anton-abyzov/persi`, base `332284884ae304a9f99d81b244f65b908f8f7c45` / `origin/main`).
Reviewer model: `gemini-4-neon` (Google).

## [medium] apps/web/src/components/chat/ModelPickerBackgroundWorkNote.tsx:24-26 unnamed items print as repeated kind nouns and crowd out named work

When two or more hosted background tasks run (`work.countSummary !== null`), `pickerBackgroundWorkLabel` slices `work.items` and joins `item.label` without checking `item.named`. In `packages/client-runtime/src/state/threadExecution.ts:441-452`, `presentPendingBackgroundWork` sets `label` to the singular kind noun (`"subagent"`, `"command"`) with `named: false` whenever a task has no description, and sorts `items` by kind priority (`subagent` before `command`).

Concrete failures:

- Two unnamed subagents produce `"Waiting on 2 subagents: subagent, subagent"` (and two unnamed commands produce `"Running 2 commands: command, command"`).
- One named subagent `"Review A"` and one unnamed command produce `"Waiting on 1 subagent and 1 command: Review A, command"`.
- Three unnamed subagents and one named command `"pnpm dev"` produce `"Waiting on 3 subagents and 1 command: subagent, subagent, subagent, +1"`, hiding `"pnpm dev"` behind `+1` while repeating `"subagent"` three times.

Fix: filter `work.items` by `item.named` before slicing; return `work.title` when none are named, and otherwise join up to `MAX_NAMED_WORK` named labels with `+${work.items.length - names.length}` (or `+${named.length - names.length}` if only omitted named items should be counted). Add unnamed and mixed-kind cases to `ModelPickerBackgroundWorkNote.test.tsx`.

## Verification notes

- **Queue and dispatch modes (`Orchestrator.ts:6645-6679`, `QueueFollowsThread.ts:108-123`, `packages/shared/src/model.ts:611-644`):** Checked all five `MessageDispatchMode` variants (`start_immediately`, `queue_after_active`, `defer_start`, `steer_active`, `restart_active`). For user sends (`createdBy === "user"`, `creationSource === "mobile" | "web"`), `heldBehindLimit` at `Orchestrator.ts:6999` is always false, so `projection.runs.some(isBlockingRun) && dispatchMode.type !== "steer_active" && dispatchMode.type !== "restart_active"` matches `shouldQueue` (`Orchestrator.ts:7004-7009`) across direct queueing, late-steer fallback (`6659-6667`), provider-downgraded steer (`CommandPolicy.ts:126-140`), and idle/held-queue starts. Safe when `command.modelSelection` is `undefined` (short-circuits on `run.modelSelection.instanceId !== picked?.instanceId`).
- **Delivery order (`QueuedRunOrder.ts:16-55`, `QueueFollowsThread.ts:112`):** `savedSelectionAfterQueue` searches `queuedRunsInDeliveryOrder(projection)` with `findLast`, respecting reordered `queuePosition` values and delivery-time ordering.
- **Messages that follow the thread's selection (`QueueFollowsThread.ts:79-90,119-120`):** Server notifications and delegated completions (`followsThreadSelection === true`) are skipped so their queue-time snapshot does not mask earlier user picks or the thread's selection; provider-created wakes (`creationSource === "provider"`) are kept because `startNextQueuedRun` applies their `modelSelection`.
- **Pre-rule saved Ultrathink (`packages/shared/src/model.ts:628-630`):** Preserved when no queued run on that model replaces it (including across an intervening queued run on another model) and replaced when an earlier queued run on that model sets a different effort.
- **Label text for named and mixed kinds (`ModelPickerBackgroundWorkNote.tsx:20-27`):** Named same-kind and mixed-kind lists format cleanly (`"Waiting on 2 subagents: Review A, Review B"`, `"Waiting on 1 subagent and 1 command: Review A, pnpm dev"`, `"Waiting on 5 subagents: A, B, C, +2"`). Unnamed items hit the medium finding above.
- **Test mutation check (would each new test fail without its code?):**
  - `Orchestrator.ultrathink.test.ts:212-218`: yes, `back-to-thread` and `back-to-queued` would strip effort to default (`null`) under the old `selectionAfterQueue`.
  - `ProviderFailure.test.ts:571-580`: yes, `makeProviderFailureTurnItem(...).title` would return `"Provider error"` without `ProviderFailure.ts:613-614` (and `MessagesTimeline.tsx:7114,7166` renders `workEntry.label` from the item title).
  - `ModelPickerBackgroundWorkNote.test.tsx:24-37`: yes, `pickerBackgroundWorkLabel` would return `"Waiting on 2 subagents"` and `"Waiting on 5 subagents"` without lines 23-26.
  - `ModelPickerContent.test.tsx:276-287`: yes, `[data-model-picker-background-work-note]` would be `null` without `ModelPickerContent.tsx:1525-1527`.
- **Focused tests run:** `Orchestrator.ultrathink.test.ts` (4/4), `ProviderFailure.test.ts` (33/33), `ModelPickerBackgroundWorkNote.test.tsx` (3/3), `ModelPickerContent.test.tsx` (26/26) — 4 files, 66/66 passed in `/Users/anton/.specwithcode/m4/scratch/2026-12-29-1306-ultrathink/repo`.

## Not checked

- Full server, web, and package test suites, local typecheck, lint, and build (PR Gate CI had `typecheck`, all 8 web shards, all package shards, and 11/12 server shards green; `PR Gate (server 9)` failed once on unrelated `src/mcp/toolkits/fileTransfer/handlers.test.ts` and was re-running at review time).
- Live browser rendering of the model picker note and timeline failure card.
- iOS and Android clients (unchanged in PR #2226).

Nits: `Orchestrator.ultrathink.test.ts:187-189` checks queued `modelSelection` but does not assert the `Ultrathink:\n` text prefix on the queued message; `ModelPickerBackgroundWorkNote.tsx:43` still uses singular `"when it finishes"` for multi-item labels.
