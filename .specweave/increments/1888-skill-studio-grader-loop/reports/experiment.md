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

The first label-only replay had one incorrect instruction. Below 0.5 it tested pass-rate improvement where the product uses rubric improvement. That branch was outside the development examples. I corrected the instruction and added holdout examples where the two signals disagree. The corrected run again scored 3/9 on both versions. Its proposed edit suggested changing the input scores. The examples stayed frozen and the edit failed. No live holdout score was obtained.

On the first label-only run two of three draft answers were wrong. In the corrected replay, the model got two of three right. At 0.75 versus 0.5 it predicted INEFFECTIVE instead of MARGINAL. The remaining answers were EFFECTIVE and EMERGING, matching the oracle. This variability makes automatic acceptance of generated expectations unreliable. The live tests used separate repository examples.

The deterministic tests exercise the paths the live trial did not reach, including a second edit, an improved aggregate with a lost case, hidden regressions, cancellation and a successful paired comparison. Their simulated gains are not live measurements.

## Reproduction and limits

Run the saved TypeScript replay from the worktree evidence directory with the repository's local tsx executable and a local Ollama server with Qwen3 1.7B installed. Repeated runs can differ. The [JSONL](verdict-replay.jsonl) contains the corrected input, draft, rejected proposal and observed run. The [replay](verdict-replay.mts) uses the worktree source directly. The screenshot shows the React component in a headless fixture using the built Studio stylesheet. A [separate rendering check](mount-check.cjs) exercised the actual Tests panel with a stub workspace and parameter panel. All [eight combinations](mount.log) of edit access, embedding and case availability matched the intended visibility. These checks do not exercise the desktop shell.

A user can reuse a holdout across runs or provide paraphrases. The experiment checks normalized duplicates and seals a single run. It cannot enforce independence across users or sessions. A human must rotate examples, inspect new instructions for hard-coding and run broader integration checks before adoption.

## Delivery checks

[PR 275](https://github.com/anton-abyzov/vskill/pull/275) merged as `784206e22be6e731cfc0b8bc9b05d2ebead96de5`. The full tree diff against the reviewed head `3db3f05c2f52834a8b05ca75037ffa983703bafd` was empty. All 15 GitHub checks passed. The isolated full suite passed 7,923 tests and skipped 5. The UI build and payload scan passed. The default SpecWeave verifier started a duplicate owner suite in the shared checkout. I stopped the first duplicate. Strict mode adds the configured owner test even with explicit commands, so the second verification also ran that command in addition to the explicitly isolated suite. Only the isolated copy and CI tested this change.

[Independent review](reviews/review-gemini-4-neon-2.md) cleared the seven design findings. A malformed second proposal can terminate an experiment and lose an earlier unsaved improvement. A non-JSON server error can look like a case-format problem. The local model name must be a bare model tag. Use Node 22. The merge establishes source availability only.

The transport only evaluates text. A skill whose body mentions a shell command may pass preflight if it has no recognized tool declaration. The experiment cannot execute that command or establish that it worked. Only use this grader for textual contracts.

## Closure

The older shared checkout failed a timing assertion in the first completed verification. The merged revision passed the unmodified suite inside the Persi checks copy. For the final run, the owner command invoked the same npm test through Persi checks on the pinned merge commit. The [verification report](verify.md) records all four accepted criteria. The [post-verification review](reviews/review-gemini-4-neon-3.md) confirmed identical Git trees and upheld the ship verdict. SpecWeave completed the increment without external tracker sync. No coverage data was available. The optional skill specification check used the built-in nesting validator because skills-ref was unavailable.
