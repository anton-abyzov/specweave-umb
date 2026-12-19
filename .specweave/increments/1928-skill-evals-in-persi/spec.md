# Skill evals in Persi: measure whether a skill beats the bare model, with noise, holdout and graders

## Problem

Persi can draft a skill ("Describe and generate", `apps/web/src/components/skills/SkillAuthoringSheet.tsx`), but it cannot show whether that skill beats the bare model. Evals exist only in vskill Skill Studio, which Persi opens through "Release in Skill Studio". Neither vskill system answers the whole question:

- `experiment()` (`vskill/src/eval/experiment.ts`) has a dev/holdout split and 3 or 5 trials. It runs only on Ollama and compares two versions of a skill, not skill against bare model.
- A/B and sweep (`comparator.ts`, `sweep-runner.ts`) have a bare-model arm. They have no split, and A/B runs one trial.

On M5, 996 skill uses were recorded between December 12 and December 18, 2026. The five most used skills (sw-review 543, sw-done 86, sw-do 57, sw-increment 35, the media playbook 26) have no eval file, so nobody can say whether they earn their tokens.

The owner asked for this inside Persi, measured the way Claude's December 15, 2026 eval video describes: exact checks, real inputs, noise, overfitting and trade-offs.

## Scope

In:

- An "Evals" view in the skill sheet: cases, grader, run, results.
- Cases tagged with a split (dev or holdout) and a source (hand-written, generated, or production-derived: a real request a person redacted and typed in).
- Case drafting by a subscription model, with a human review gate.
- With-skill and without-skill arms in isolated folders, repeated 3 or 5 times, plus a no-change control run that measures the noise floor.
- Exact and structured graders.
- A paired verdict with an interval over cases, and a trade-off table.
- One real recorded run and its HTML report.

Out (follow-up increments, same owner request):

- Import of real thread requests as cases (local only, redacted). The owner asked for production data; it needs a redactor and a consent screen of its own.
- An LLM judge grader with calibration, null probes and both-order judging.
- The two teaching videos and their approval page. They need the merged UI to record.
- A proposer loop that edits the skill, run history charts, Codex or Cursor arms, per-token providers.

## Acceptance Criteria

- [ ] AC-01: The skill sheet has a fourth view, "Evals", with the sections Cases, Grader, Run and Results. Each case shows its split, its source and, when generated, the drafting model. "Save cases to skill" is enabled only for a skill inside the project folder, shows a diff and lets the user reveal the absolute target path with "Show full path" before saving, and writes `evals/evals.json` only after confirmation. For any other skill the cases stay in app data.
- [ ] AC-02: "Draft cases with model" produces cases through a new `generateEvalCases` text-generation operation. A drafted expected answer stays "unverified" until a person edits or approves it, and a run is refused while any case is unverified. A suite with no hand-written case is labelled "synthetic only" and its verdict is capped at "directional".
- [ ] AC-03: Both arms spawn the Claude CLI with the same flags in fresh temporary folders, with API-key and cloud-provider variables removed from the environment, user and local settings off, no MCP servers, and only the Skill and Read tools, with Read confined to the arm folder and symlinks in the copied skill rejected. Both arms must report the same model and the same built-in tool and skill lists. The run aborts when any arm's `init` event reports an `apiKeySource` other than `none`, when the without arm lists the skill under test, or when either arm loads another non-built-in skill. The `evals/` folder, `benchmark.json` and `history/` are never copied into an arm folder. A canary test proves a marker in the skill reaches only the with arm, a sentinel in `evals.json` reaches neither, and a prompt that asks to read a sentinel file outside the arm folder fails.
- [ ] AC-04: "Run" shows the call budget before it starts (`cases × R × 3` on dev with the control, `cases × R × 2` on holdout) and the server enforces it as a hard cap. R is 3 or 5 and is fixed in the run record before any call. Arm order is randomised within each repeat. At most 2 arm calls run at once per provider instance. The first usage-limit error stops the run and marks the remaining cells as not run. Progress streams per case, arm and repeat, and the run can be cancelled.
- [ ] AC-05: Results show "k of R" per case and arm, the paired difference per case, and the difference with a 95% interval computed over independent groups (n is the number of groups, not cases times repeats). The measured noise floor is the 95th percentile of the absolute control difference (without against without), from a bootstrap over groups. A unit test proves that 5 identical repeats give the same interval width as 1. Timeouts, truncations and refusals count as fails in their own columns; only transport errors before the first token are excluded, after at most 2 retries; the verdict is withheld when more than 10% of cells are excluded.
- [ ] AC-06: The smallest gain worth having is set in the run record before any call. The verdict is one of Hurts, Helps, Saturated (bare model at 95% or more) and Cannot tell, evaluated in that order. Helps needs the interval's lower bound above 0, a difference at or above both the smallest gain and the measured floor, the skill successfully invoked in at least 80% of with-arm repeats, and at least 10 holdout groups. Hurts is the mirror: upper bound below 0 and a drop larger than the floor. An interval that contains 0, or headroom below the floor, reads Cannot tell. Below 15 cases there is no split and every verdict reads "directional".
- [ ] AC-07: The split is random, by group (a seed and its variants stay together), stratified by tag, and frozen by a digest of the case set. Holdout runs are counted per case-set digest and the count is shown next to the verdict; holdout results show aggregates only, and the grader settings are frozen in the run record before the holdout runs. The grader refuses substring checks, and the split refuses a dev/holdout pair that is identical after normalising or has a token-shingle Jaccard of 0.6 or more.
- [ ] AC-08: The trade-off table shows pass rate as the target, with output tokens, seconds per call (one repeat of one case) and the skill-engaged rate beside it, as absolute values and as with/without ratios; differences inside the measured floor are greyed out. The increment's `reports/` folder holds an HTML report of one real run on a text-only skill whose reviewed cases give at least 10 holdout groups, with each case's source shown, made in a scratch data folder, with headless screenshots of every section. A check finds no home path, thread id, handle or owner name in the report.

## Approach

All code is in the app repository, in new files. Nothing from vskill is bundled: the statistics are about 100 lines of pure functions, and a fixture test reads a real vskill `evals/evals.json` so the two formats cannot drift.

Spike already run (December 17, 2026, Claude CLI 2.1.352, scratch `~/.specwithcode/m5/scratch/2026-12-17-skill-evals/spike/`): with `--setting-sources project --strict-mcp-config` and a clean environment, the with arm listed the canary skill, called the Skill tool and returned the marker; the without arm listed no user skill and returned NONE; both reported `apiKeySource: none`. The without arm used Grep on the home folder, so the tool list must be restricted with `--tools`, not `--allowedTools`.

Server, `apps/server/src/skillEvals/`:

- `skillEvalStats.ts`: per-case paired differences, t-interval over cases, control floor, verdict rules. Pure.
- `skillEvalSplit.ts`: grouped stratified split, digest, near-duplicate check. Pure.
- `skillEvalGraders.ts`: exact match after normalising; structured (JSON parse, then field checks). Pure.
- `SkillEvalArmRunner.ts`: spawns `claude -p --output-format stream-json --verbose` per cell, parses `init`, tool calls (through `detectSkillUse` from the shared package), result, usage and duration.
- `SkillEvalStore.ts`: cases and run folders under `stateDir/skill-evals/`; `evals/evals.json` read and confirmed write for project skills.
- `SkillEvalRunTracker.ts`: follows `ProjectCloneTracker.ts` (`Ref<Map>`, `PubSub`, stream). Start returns a run id; no run sits inside one RPC.

Contracts: `packages/contracts/src/skillEvals.ts`, four RPCs (`projects.skillEvalsRead`, `projects.skillEvalsSaveCases`, `projects.skillEvalsStart` with cancel as a second mutation, `subscribeSkillEvalRuns`), registered in `rpc.ts`, `RpcAuthorization.ts`, `clientRpcPermissions.ts`, `RpcInstrumentation.ts`, `RpcDeadline.ts`, a one-line delegate in `ws.ts`, and the client runtime.

Web: `apps/web/src/components/skills/SkillEvalsPanel.tsx` with one file per section, mounted as the fourth view in `SkillDetailPanel.tsx`; the model picker copies `ProviderModelPicker` from the authoring sheet.

Rejected: reusing the existing text-generation runner for the arms (it sets `--tools ""`, which turns the Skill tool off); calling `vskill eval serve` as a child (no split, single trial, no isolation).

Risks:

- Small sets give wide intervals. At 25 to 30 cases many results will read "Cannot tell"; that is the honest answer and the report says so.
- The Claude CLI's flags or `init` fields may change. The runner checks the fields it depends on and refuses when they are missing.
- 20 cases at R=5 is 300 dev calls. The cap, the concurrency limit and the stop on the first usage-limit error bound it.

## Decisions

### Asked
- D-01 Where must this live → inside the Persi app, not only in Skill Studio (owner, December 17, 2026).
- D-02 What must it follow → the five points of Claude's December 15, 2026 eval video and Anthropic's eval guidance (owner said "cloud standards"; read as Claude standards).

### Defaulted (change any before sw-do)
- D-03 Arms run on the Claude subscription only; any per-token source aborts the run.
- D-04 R defaults to 3; 5 is offered when the measured floor is within 3 points of the smallest effect the user set.
- D-05 The automated production import and the LLM judge are follow-up increments. Hand-redacted real requests are allowed as cases now. The video storyboard and narration draft start now; the screen capture waits for the merged UI.
- D-06 The owner narrates the videos; nothing is posted without his approval, and no slot falls on December 23 to 29, 2026.

### Open
- none

## Tasks

### T-01 Statistics, split and graders (pure)
- AC: AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/skillEvals/skillEvalStats.ts, repositories/anton-abyzov/specwithcode/apps/server/src/skillEvals/skillEvalSplit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/skillEvals/skillEvalGraders.ts | Test: vp test run apps/server/src/skillEvals

### T-02 Contracts and RPC wiring
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/skillEvals.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/rpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectWorkspace.ts | Test: vp test run packages/contracts/src/skillEvals.test.ts

### T-03 Isolated arm runner and spend guard
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/skillEvals/SkillEvalArmRunner.ts | Test: vp test run apps/server/src/skillEvals/SkillEvalArmRunner.test.ts

### T-04 Store, run tracker, budget cap and control run
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/skillEvals/SkillEvalStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/skillEvals/SkillEvalRunTracker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/skillEvals/SkillEvalsRpc.ts | Test: vp test run apps/server/src/skillEvals/SkillEvalRunTracker.test.ts

### T-05 Case drafting operation
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/textGeneration/TextGenerationOperations.ts, repositories/anton-abyzov/specwithcode/apps/server/src/skillEvals/SkillEvalCaseDrafts.ts | Test: vp test run apps/server/src/skillEvals/SkillEvalCaseDrafts.test.ts

### T-06 Evals view: cases, grader, run
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/skills/SkillEvalsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/skills/SkillEvalCases.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/skills/SkillDetailPanel.tsx | Test: vp test run apps/web/src/components/skills/SkillEvalsPanel.test.tsx

### T-07 Results, verdict and trade-off table
- AC: AC-05, AC-06, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/skills/SkillEvalResults.tsx | Test: vp test run apps/web/src/components/skills/SkillEvalResults.test.tsx

### T-08 Real run and HTML report
- AC: AC-08 | Files: .specweave/increments/1928-skill-evals-in-persi/reports/ | Test: grep of the report for home paths, thread ids, handles and the owner name returns nothing; screenshots of the four sections exist

### T-09 Document the Evals view and verify the save destination
- AC: AC-01, AC-08 | Files: repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/AGENTS.md, repositories/anton-abyzov/specwithcode/apps/web/src/components/skills/SkillEvalsPanel.test.tsx | Test: vp test run apps/web/src/components/skills/SkillEvalsPanel.test.tsx and check the documented controls against the sheet

### T-10 Protect save previews, long case IDs and run confirmation after review
- AC: AC-01, AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/skillEvals/SkillEvalStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/skillEvals/SkillEvalStore.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/skills/SkillEvalCases.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/skills/SkillEvalRun.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/skills/SkillEvalsPanel.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/skills/SkillEvalsPanel.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/skills/SkillEvalsPanel.test.tsx | Test: vp test run apps/server/src/skillEvals/SkillEvalStore.test.ts apps/web/src/components/skills/SkillEvalsPanel.logic.test.ts apps/web/src/components/skills/SkillEvalsPanel.test.tsx

### T-11 Keep Git maintenance out of the temporary server gate fixture
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mergedCloneSweep.test.ts | Test: vp test run apps/server/src/mergedCloneSweep.test.ts and verify the server gate on the new head
