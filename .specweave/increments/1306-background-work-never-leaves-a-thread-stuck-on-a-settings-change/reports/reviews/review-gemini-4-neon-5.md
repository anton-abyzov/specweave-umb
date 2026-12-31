<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=cli depth=standard repo=repositories/anton-abyzov/specwithcode base=cc542f18ff8e3f5a3c979decf1cc6b53702ce830 head=a32d84fbe72b62524c2d84887dfb314d8fc50def at=2026-12-29T08:29:46.804Z -->
# Review: PR #2226 Round 2 — Named background work in picker note (1306)
Verdict: ship · risk: low · 2 files · 0 findings
Reviewer context: new session

Reviewed commit: `a32d84fbe72b62524c2d84887dfb314d8fc50def` (PR #2226 in `anton-abyzov/persi`, delta `e04f2097734caa6accd3bc5418ac3efa1602ff93..a32d84fbe72b62524c2d84887dfb314d8fc50def`, base `332284884ae304a9f99d81b244f65b908f8f7c45`).
Reviewer model: `gemini-4-neon` (Google).

## Findings

None.

## Round 1 finding closure

- **Closed (`apps/web/src/components/chat/ModelPickerBackgroundWorkNote.tsx:24-30`):** `pickerBackgroundWorkLabel` now filters `work.items` by `item.named` before taking `MAX_NAMED_WORK` (3) labels. When no items are named (`names.length === 0`), it returns `work.title` (the plain count, e.g., `"Waiting on 2 subagents"`). When named items exist alongside unnamed items, unnamed items no longer print as repeated kind nouns or crowd out named work, and `more = work.items.length - names.length` accounts for every omitted item (both unnamed items and named overflow beyond 3). Single-item handling (`work.countSummary === null` at line 23) is unchanged.

## Verification notes

- **Scope (`git diff e04f2097..a32d84fbe`):** Touches only `apps/web/src/components/chat/ModelPickerBackgroundWorkNote.tsx` and `apps/web/src/components/chat/ModelPickerBackgroundWorkNote.test.tsx`. Server queue/Ultrathink handling (`Orchestrator.ts`, `QueueFollowsThread.ts`, D-04), `ProviderFailure.test.ts`, and `ModelPickerContent.test.tsx` are untouched since Round 1.
- **Test mutation check (`apps/web/src/components/chat/ModelPickerBackgroundWorkNote.test.tsx:38-39`):** Both new assertions (`label(undefined, undefined) -> "Waiting on 2 subagents"` and `label(undefined, undefined, undefined, "A") -> "Waiting on 4 subagents: A, +3"`) fail on `e04f2097` (which produced `"Waiting on 2 subagents: subagent, subagent"` and `"Waiting on 4 subagents: subagent, subagent, subagent, +1"`) and pass on `a32d84fbe`.
- **Edge cases checked (`packages/client-runtime/src/state/threadExecution.ts:434-502`):** Empty or whitespace descriptions produce `named: false`, workflow progress suffixes produce `named: true`, `names.length <= work.items.length` guarantees `more >= 0`, and mixed-kind sorting (`subagent` before `command`) cannot hide a named command behind unnamed subagents because `.filter((item) => item.named)` runs before `.slice(0, MAX_NAMED_WORK)`.
- **Focused tests run:** `ModelPickerBackgroundWorkNote.test.tsx` (3/3), `ModelPickerContent.test.tsx` (26/26), `ProviderFailure.test.ts` (33/33), `Orchestrator.ultrathink.test.ts` (4/4) — 4 files, 66/66 passed in `/Users/anton/.specwithcode/m4/scratch/2026-12-29-1306-ultrathink/repo`.

## Not checked

- Full server, web, and package test suites, local typecheck, lint, and build (PR #2226 CI on `a32d84fbe` had 6 checks passing, 0 failing, and 24 PR Gate shards still in progress at review time).
- Live browser rendering of the model picker note.
- iOS and Android clients (unchanged in PR #2226).

Nits: `ModelPickerBackgroundWorkNote.test.tsx:25-39` covers unnamed subagents only (not mixed subagent + command); `ModelPickerBackgroundWorkNote.tsx:47` keeps singular `"when it finishes"` for multi-item labels.
