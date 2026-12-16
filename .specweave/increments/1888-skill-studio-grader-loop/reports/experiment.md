# Skill Studio experiment evidence

[Pull request 275](https://github.com/anton-abyzov/vskill/pull/275) adds a local experiment for text skills with one canonical answer. The result of the live experiment was **reject**.

| Measured development case | Expected verdict | Original passes | Edit passes |
|---|---|---:|---:|
| High pass rate and rubric gain | EFFECTIVE | 3/3 | 3/3 |
| Medium pass rate with gain | MARGINAL | 0/3 | 0/3 |
| Medium pass rate with loss | INEFFECTIVE | 0/3 | 0/3 |

## What the experiment measured

I wrote a small classifier skill from the existing Skill Studio verdict rules and took regression examples from the repository. I computed the answers with the actual product function `computeVerdict`. The production code was the independent oracle. The model was Qwen3 1.7B running in a temporary Ollama server on M5 with cloud features disabled. The model could only produce text. The trial did not measure the quality of a deployed skill or the impact on production users.

The first exploratory prompt produced no exact passes for either version. An intermediate run stopped on incomplete generation. With the explicit requirement for a single uppercase label, one case passed all three trials for both versions. The proposal did not improve the score. The experiment stopped before revealing any holdout prompt. No candidate was accepted or saved. This result says nothing about holdout accuracy.

The model also drafted three examples. The oracle returned MARGINAL for all three. Only the second generated answer matched. Automatically accepting those labels would have rewarded two errors. The experiment requires review before optimization. The live run used separate repository examples.

The deterministic tests exercise the paths the live trial did not reach, including a second edit, an improved aggregate with a lost case, hidden regressions, cancellation and a successful paired comparison. Their simulated gains are not live measurements.

## Reproduction and limits

Run the saved TypeScript replay from the worktree evidence directory with the repository's local tsx executable and a local Ollama server with Qwen3 1.7B installed. Repeated runs can differ. The JSONL contains the input, model draft and observed run. The screenshot shows the React component in a headless fixture using the built Studio stylesheet. It is not a desktop end-to-end test.

A user can reuse a holdout across runs or provide paraphrases. The experiment checks normalized duplicates and seals a single run. It cannot enforce independence across users or sessions. A human must rotate examples, inspect new instructions for hard-coding and run broader integration checks before adoption.

## Delivery checks

[PR 275](https://github.com/anton-abyzov/vskill/pull/275) merged as `784206e22be6e731cfc0b8bc9b05d2ebead96de5`. The full tree diff against the reviewed head `3db3f05c2f52834a8b05ca75037ffa983703bafd` was empty. All 15 GitHub checks passed. The isolated full suite passed 7,923 tests and skipped 5. The UI build and payload scan passed. The default SpecWeave verifier started a duplicate owner suite in the shared checkout. I stopped the first duplicate. Strict mode adds the configured owner test even with explicit commands, so the second verification also ran that command in addition to the explicitly isolated suite. Only the isolated copy and CI tested this change.

[Independent review](reviews/review-gemini-4-neon-2.md) cleared the seven design findings. A malformed second proposal can terminate an experiment and lose an earlier unsaved improvement. A non-JSON server error can look like a case-format problem. The local model name must be a bare model tag. Use Node 22. The merge establishes source availability only.
