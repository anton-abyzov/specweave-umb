<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=cli depth=standard repo=repositories/anton-abyzov/specwithcode base=cc542f18ff8e3f5a3c979decf1cc6b53702ce830 head=189a4e76c51e70d07f10f5310780da0310439211 at=2026-12-29T05:37:25.523Z -->
# Review: PR #2214 Ultrathink one-message
Verdict: fix first · risk: high · 14 files · 2 findings (1 high, 1 medium)
Reviewer context: new session

Reviewed commit: `189a4e76c51e70d07f10f5310780da0310439211` (merge base `e11015a8f26a3f7580a4380bee3c675e7e42fc42`, PR #2214 in `anton-abyzov/persi`).
Reviewer model: `gemini-4-neon` (Google).

## [high] apps/server/src/orchestration-v2/Orchestrator.ts:6267 ultrathinkForOneMessage reads projection.thread.modelSelection instead of the effective queued selection
`dispatchMessage` passes `projection.thread.modelSelection` to `ultrathinkForOneMessage(requested, projection.thread.modelSelection)`. Queuing a run (`Orchestrator.ts:7105-7144`) stores `run.modelSelection` on the queued run without updating `projection.thread.modelSelection`; `startNextQueuedRun` (`Orchestrator.ts:2740-2764`) only writes `queuedRun.modelSelection` onto `thread.modelSelection` later when that run starts.

Concrete failing cases:
1. Same-model queued effort change reverted: thread is on `claude-opus-5-5` with `effort: "high"` and Run 1 is active. The user queues Message 2 with `claude-opus-5-5` and `effort: "low"` (`thread.modelSelection` remains `effort: "high"`). Before Run 2 starts, the user queues Message 3 with `claude-opus-5-5` and `effort: "ultrathink"`. `ultrathinkForOneMessage` reads `projection.thread.modelSelection` (`effort: "high"`), so Run 3 is queued with `effort: "high"`. When Run 2 starts, the thread saves `effort: "low"`; when Run 3 starts, `startNextQueuedRun` overwrites `thread.modelSelection` back to `effort: "high"`.
2. Queued model switch + effort dropped: thread is on `claude-opus-5-5` (`effort: "high"`) with Run 1 active. The user queues Message 2 switching to `claude-sonnet-4-6` with `effort: "low"`. Before Run 2 starts, the user queues Message 3 on `claude-sonnet-4-6` with `effort: "ultrathink"`. Because `projection.thread.modelSelection` is still `claude-opus-5-5`, `savedForModel` is `null` (`packages/shared/src/model.ts:628-629`), so Run 3 is queued with `claude-sonnet-4-6` and no `effort` (model default). After Run 2 saves `effort: "low"`, Run 3 overwrites it with default effort.
3. Legacy saved ultrathink re-saved after switching away: thread has legacy saved `effort: "ultrathink"` on `claude-opus-5-5` with Run 1 active. User queues Message 2 with `effort: "low"`, then Message 3 with `effort: "ultrathink"`. Because `projection.thread.modelSelection` still has `effort: "ultrathink"`, `hasUltrathinkEffort(savedForModel)` (`packages/shared/src/model.ts:630`) keeps `effort: "ultrathink"` on Run 3, which re-saves `effort: "ultrathink"` onto the thread after Run 2 sets `effort: "low"`.

Fix: resolve `saved` from the effective preceding selection in delivery order (the last queued run whose message does not `followsThreadSelection`, falling back to `projection.thread.modelSelection`).

## [medium] apps/android/sync/src/main/kotlin/com/specwithcode/sync/ModelDraft.kt:159 and apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift:1509 ModelTraits.repeating strips effort without restoring modelBase's saved effort
Both mobile composers record `SentModel(selection = ModelTraits.repeating(selection), ...)` (`ModelDraft.kt:159`, `ChatView.swift:1509`), where `selection = ModelTraits.merging(modelBase, chosen)` and `ModelTraits.repeating` (`ModelTraits.kt:122-123`, `ModelTraits.swift:123-128`) deletes `{ id: "effort", value: "ultrathink" }` instead of restoring any non-ultrathink `effort` from `modelBase`.

Concrete failing cases:
1. Thread is on `opus` (`effort: "high"`) with an active run. Send 1 switches to `sonnet` with `effort: "low"` (`sentModel` becomes `sonnet(effort: "low")`). Before Send 1 starts, Send 2 stays on `sonnet` (`modelBase = sentModel`) and picks `effort: "ultrathink"`. `ModelTraits.repeating(selection)` drops `effort` to `null`/`nil`, so `sentModel` immediately becomes `sonnet(options: nil)`: the composer chip reverts from `Low` to default effort, and Send 3 (before Send 1 starts) sends `sonnet(options: nil)` and overwrites the thread's `effort: "low"` with the default effort.
2. Thread's own selection is `opus(effort: "low")` with an active run. Send 1 switches to `sonnet`. Send 2 switches back to `opus` (`settingModel(opus)` sets `pick = own = opus(effort: "low")` at `ModelDraft.kt:123` / `ChatView.swift:1468`) and picks `effort: "ultrathink"`. `ModelTraits.repeating(selection)` drops `effort` to `null`/`nil` instead of restoring `modelBase`'s `effort: "low"`, so Send 3 sends `opus(options: nil)` and overwrites the thread's saved `effort: "low"`.

Fix: pass `modelBase` into `ModelTraits.repeating(selection, fallback: modelBase)` (or equivalent) so stripping `effort: "ultrathink"` restores `modelBase`'s non-ultrathink `effort` option when present.
