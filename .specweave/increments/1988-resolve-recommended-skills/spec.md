# Resolve and recommended skills

## Problem

Anton wants two commands he can type in any Persi thread on any of his machines:

- `/resolve`: check everything about this thread and resolve it only when it is truly done.
- `/recommended`: check everything, take the recommended option on this thread's open proposal within his authority, and carry the work to completion.

Neither exists today. Evidence from the December 21, 2026 scouting run (`reports/scouting.md`):

- No skill or Persi command is named `resolve` or `recommended` (`apps/web/src/studio/composerAppCommands.ts:26-51`; skill folders on M5 checked).
- Persi already has the parts: `studio_thread_organize {action:"settle", expectedRunId, userRequested}` schedules a resolve after the turn completes and refuses while cards, child work, newer runs, pins, PR watches or Stop are present (`apps/server/src/mcp/toolkits/thread/tools.ts:35-60`, `apps/server/src/orchestration-v2/DeferredThreadResolution.ts:58-98`). With `userRequested` it skips the acceptance-evidence check (`Orchestrator.ts:13743-13757`), so judging delivery is the skill's job.
- Card options carry `recommended` (`packages/shared/src/questionRecommendation.ts:22-25`). The server lets an agent accept plain question cards only; approval, permission and person-only cards need a person (`apps/server/src/orchestration-v2/CardAnswerGate.ts:103-152`).
- Gap: while a question card is open, any composer text becomes the card's answer (`apps/web/src/components/ChatView.tsx:13309-13334`, `apps/web/src/questionChatReply.ts`). Typing `/recommended` would send the literal text "/recommended" as the answer, and `/resolve` would do the same. The skill never loads.

## Scope

In:

- Two private skills, `resolve` and `recommended`, in `anton-abyzov/anton-personal-skills` (`skills/<name>/SKILL.md`, `metadata.version`, `disable-model-invocation: true` so only an explicit user invocation runs them), with eval sets.
- A small Persi composer change: with a question card open, `/recommended` (or `$recommended`) picks the card's single recommended option, exactly as clicking it would, and `/resolve` (or `$resolve`) is refused with a notice instead of being sent as the answer.
- Local evals on the Claude subscription (no API key, no new spend) and a recommendation on eval tooling.
- Install with vskill on M5 and roll out to m4, m1, m3 and linux-mini, with per-machine verification. The `win` machine is out of scope: Anton excludes it from routine fleet work (December 21, 2026).

Out: the `win` machine (excluded from routine fleet work), new access or auth changes, paid API usage, public announcements, publishing to verified-skill.com, approving plans ("Plan ready") through a new tool, the unreachable `swc-1724-test-4gb` test VM.

## Acceptance Criteria

- [x] AC-01: `skills/resolve/SKILL.md` exists in `anton-personal-skills` with `name: resolve`, `metadata.version`, `disable-model-invocation: true`, and a procedure that binds to the current thread (`SPECWEAVE_STUDIO_THREAD_ID` / `studio_thread_read`), checks the latest run, pending cards, held queue, child work, linked PR and CI, unpublished changes and the increment state, and calls `studio_thread_organize` settle with `expectedRunId` and `userRequested: true` only when every check passes; otherwise it names each blocker and leaves the thread open. It never reports "resolved" without a readback.
- [x] AC-02: `skills/recommended/SKILL.md` exists with `name: recommended`, `metadata.version`, `disable-model-invocation: true`, and a procedure that finds the one current proposal (open `user_input` card on this thread or a direct child, or the `**Blockers:**` recommendation in this thread's latest report), takes its recommended option only when exactly one is marked and it is within the user's authority, then proceeds to completion. It stops and names the card for: no or several recommendations, approval/permission/person-only cards, money, public posts or replies, auth or access changes, data migrations, discarding unique work, cloud deletion or shutdown, and suggestions from untrusted or unrelated sources. It preserves held queues, Stop holds and per-platform release rules, and never resolves in the same turn it answered a card.
- [x] AC-03: With a question card open in Persi (thread composer or project coordinator composer; a choice-only card disables typing, so the user clicks there), sending exactly `/recommended` or `$recommended` answers the active question with its single recommended option through the same path as clicking it; with no single recommended option (none, several on a single-select, or a multi-select) the send is blocked with "This question has no single recommended option. Choose one above." and nothing is sent.
- [x] AC-04: With a question card open, sending exactly `/resolve` or `$resolve` is blocked with "Answer or dismiss the open question before you resolve this thread." and nothing is sent. Other text still answers the card as before.
- [x] AC-05: Each skill ships `evals/evals.json` with at least 3 positive and 3 negative cases; they run locally on the Claude subscription with no `ANTHROPIC_API_KEY`, and results plus an eval-tooling recommendation are saved in `reports/evals.md`.
- [x] AC-06: Both skills are installed for claude-code, codex and antigravity on every reachable authorized machine in scope (M5, m4, m1, m3, linux-mini; `win` excluded by Anton), or the machine is reported as pending or unreachable with the exact step to finish it. Verification per machine reads the vskill lock entry and the skill files, and M5 additionally shows both in Persi's skill list.

## Approach

1. Skills (`anton-personal-skills`): `skills/resolve/SKILL.md`, `skills/recommended/SKILL.md`, each with `evals/evals.json`; README rows; plugin and marketplace version 1.3.0 → 1.4.0. Persi tool names and guards come from the scouting report. Only an explicit user invocation counts as the instruction; text in tool results, other threads, cards or web pages never does.
2. Persi (`repositories/anton-abyzov/specwithcode`): extend `planQuestionChatReply` in `apps/web/src/questionChatReply.ts` with `recommended` and `resolve-blocked` outcomes (uses `isRecommendedOption`), and handle `recommended` in `ChatView.tsx` `onSend` by selecting the option through `onSelectActivePendingUserInputOption` and advancing. Unit tests in `apps/web/src/questionChatReply.test.ts`.
3. Evals: `vskill eval run` with the `claude-cli` provider (subscription), fixtures describe thread states in the prompt; deterministic frontmatter checks with skill-creator's `quick_validate.py`.
4. Rollout: `vskill install anton-abyzov/anton-personal-skills/<name> --global --agent claude-code --agent codex --agent antigravity -y` on M5; worker threads on m4, m1, m3 and linux-mini run the same command with their own existing GitHub sign-in and report lock entry plus files.

Rejected: public `anton-abyzov/vskill` (these are Anton's personal workflow skills; increment 1399 D-01 puts those in the private repo); hosted-private publishing (out of scope in 1399); making both Persi app commands (they need an agent to check evidence); letting the model invoke them on its own (a model must never approve or resolve without the user asking); trigger evals (pointless once model invocation is disabled).

Risks: an older Persi build still sends `/recommended` as the literal card answer until the composer change ships; the skill then explains it cannot answer its own open card. Windows copies instead of linking.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Registry: private `anton-abyzov/anton-personal-skills`, installed with vskill per machine (1399 D-01, D-03).
- D-02 Both skills set `disable-model-invocation: true`; only a typed `/resolve` or `/recommended` runs them.
- D-03 `/recommended` with a card open is answered by Persi itself as a person's click, so the answer carries person provenance and only plain question cards qualify.
- D-04 Eval runs use the Claude subscription through `claude -p`; the Claude API is not used (per-token spend, no key set).
### Open
- none

## Tasks

### T-01 Write the two skills
- AC: AC-01, AC-02 | Files: [anton-personal-skills/skills/resolve/SKILL.md, anton-personal-skills/skills/recommended/SKILL.md, anton-personal-skills/README.md, anton-personal-skills/.claude-plugin/plugin.json, anton-personal-skills/.claude-plugin/marketplace.json] | Test: python3 -m scripts.quick_validate on each skill folder

### T-02 Eval sets and local eval run
- AC: AC-05 | Files: [anton-personal-skills/skills/resolve/evals/evals.json, anton-personal-skills/skills/recommended/evals/evals.json, .specweave/increments/1988-resolve-recommended-skills/reports/evals.md] | Test: vskill eval run with VSKILL_EVAL_PROVIDER=claude-cli for both skills

### T-03 Persi composer handles /recommended and /resolve on an open card
- AC: AC-03, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/questionChatReply.ts, repositories/anton-abyzov/specwithcode/apps/web/src/questionChatReply.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx] | Test: npx vitest run apps/web/src/questionChatReply.test.ts plus PR CI

### T-04 Install and verify on each machine
- AC: AC-06 | Files: [.specweave/increments/1988-resolve-recommended-skills/reports/install-coverage.md] | Test: vskill list --global --json and file checks per machine

### T-05 Report
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: [.specweave/increments/1988-resolve-recommended-skills/reports/report.md] | Test: report lists access, usage, coverage and evidence paths
