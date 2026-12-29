# 1306 closing evidence

**Decision:** D-04, December 29, 2026. A picked Ultrathink is for one message and never changes the saved effort.

**Code:** the original work merged as PR 180. The one-message rule merged as PR 2214 (`7ae6598230c865b46282b1fdfec61bd75b87cb7e`). The closing review's fixes merged as PR 2226 (`a75beeddb17fa7f54e52b64d902710a2d6238aef`, PR head `a32d84fbe72b62524c2d84887dfb314d8fc50def`).

| Criterion | Evidence |
|---|---|
| AC-01 | `ClaudeAdapterV2.test.ts`: code and named message for a removed folder, error class for a tool change. No test changes the permission mode; it uses the same refusal branch, checked by reading. |
| AC-02 | `ThreadErrorBanner.test.tsx` (banner), `ProviderFailure.test.ts` (timeline title, added in PR 2226) |
| AC-03 | `BackgroundWorkBlockRecovery.dom.test.tsx`, `ThreadErrorBanner.test.tsx`, `MessagesTimeline.test.tsx`. The wiring in `ChatView.tsx` was checked by reading. |
| AC-04 | `ClaudeAdapterV2.test.ts` |
| AC-05 | `ModelPickerBackgroundWorkNote.test.tsx` (names up to three), `ModelPickerContent.test.tsx` (rendered note) |
| AC-06 | `Orchestrator.ultrathink.test.ts`, `ThreadLaunchService.test.ts`, `ClaudeAdapterV2.test.ts` "effort keyword", `TraitsPicker.advisor.test.tsx`, `ModelTraitsTests.swift`, `ModelDraftTest.kt` (Kotlin ran only in CI) |

**Reviews:** Gemini 4 Neon, three rounds on PR 2214 and two on PR 2226. The last round on each said ship. Round 3 on PR 2214 read `3cca56b96`; the merged head `ce7ca649c` adds only a merge of `main`. A closing review by four fresh Claude agents after PR 2214 (`reviews/closing-review-claude-1.md`) said fix first: the saved effort was lost when the last queued message was on another model. PR 2226 fixes that.

**Known limits, not fixed:**

- After a thread moves to Claude, the picker note can name a dev server another provider left running, although a change would apply at once.
- Ultrathink picked on a phone for a slash command is not applied, because a prefix would break the command. The phone does not say so.

**Unreliable CI tests seen, neither in code changed here:**

- `SignInRecoveryTests.swift:139` failed on the head of PR 2214, 24 minutes before that PR was merged; the failure was read only afterwards. A rerun passed. It also failed in run 52460018401 on branch `1488-person-only-sign-in-view`, which lacks this change.
- `fileTransfer/handlers.test.ts` "a link that comes back within minutes does not interrupt the copy" failed once on the first head of PR 2226, then passed.
