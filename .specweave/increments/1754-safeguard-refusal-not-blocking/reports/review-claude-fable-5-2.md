<!-- specweave review: reviewer=claude-fable-5-2 model=claude-fable-5-2 family=claude author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=5a3b96d507384b1442400e9bd6abada47502e403 head=1a1e091421 at=2026-12-27T18:05:28.881Z -->
# Review of 1754: a declined message stops only its own session

Verdict: ship

Reviewer: a fresh Claude context (no access to the author's reasoning), reading `git diff origin/main...1a1e091421` in two rounds. The Gemini reviewers were not used: they bill per token, and the owner's limit on December 27, 2026 was no spending.

## Round 1 (commit `083b44dbac`): 5 findings, all answered

1. Medium. A subagent's `model_refusal_no_fallback` notice could turn a later unrelated failure into a declined message. Fixed: the notice is no longer read; only the latest top-level assistant frame with `stop_reason: "refusal"` counts.
2. Medium. A fallback model that also refuses had its flag cleared by the end-of-turn fallback notice. Fixed: the reset is gone.
3. High for AC-06. The three runs stored before this change carry code `api_error`, so the coordinator's Claude session would not have been recognized. Fixed without a data migration: those stored runs are read by the CLI's own refusal sentence.
4. Low. Nested ternary indentation in `ProviderTurnStartService.ts`. Fixed.
5. Low. Declined runs were dropped from other providers' history in some paths. Fixed: refusals are scoped to the provider thread that declined them.

## Round 2 (commit `1a1e091421`): no blocking findings

1. Low, open. A run with attempts on two provider threads credits the refusal to both, so the thread that did not decline it may open one fresh session it did not need (a lost prompt cache, no safety effect). `apps/server/src/orchestration-v2/safeguardRefusal.ts:52-63`.

Checked and correct in round 2: the legacy text match is narrow and does not span lines; `assistant_message.text` and a nullable `failure.code` are read safely; every history handed to a fresh session of the declining provider thread goes through the filter; a later top-level assistant frame always resets the refusal flag and the context is per turn; each new test asserts what its name says.

## Not covered

No test drives `ProviderTurnStartService` end to end through the fresh-session path; the decision and the history filter are tested as a pure module. The real CLI frame shape was taken from the stored session frames of December 9, 2026, not from a live refusal.
