# Simplify our processes after the ClaudeDevs post: SpecWeave need, CLAUDE.md files, desktop app study

## Problem

On December 4, 2026 ClaudeDevs posted a five-part thread on the Claude Code desktop app (`https://x.com/ClaudeDevs/status/2128934718662172914`, second post `https://x.com/ClaudeDevs/status/2128934720297992587`). The owner asked to study it, reverse engineer how each feature works, say what SpecWithCode already has and whether to follow the same route, rethink whether SpecWeave is needed, review how the `CLAUDE.md` and `AGENTS.md` files are written, and implement the result.

Evidence gathered before this spec: in the last 14 days 199 increments were created and 65 of them are open, mostly features left waiting; SpecWithCode stores the reason a Claude `/goal` is not met but never shows it; no shortcut jumps to the next thread that needs the owner; `vskill` has no instruction file; the umbrella file has two stale lines and no sizing rule; M5's local Claude settings ran two hooks from a folder that does not exist.

## Scope

In: a findings report with a recommendation, reviewed on Gemini 4 Neon; the goal card showing why the goal is not met; a shortcut to the next thread that needs the owner; instruction-file fixes in `vskill` and the umbrella; removal of two failing hooks from M5's local `.claude/settings.json` (not in Git); planned follow-up increments for the larger features.

Out: dropping SpecWeave; the in-app editor for instruction files, native subagent steering, image diff and the Claude notes view (each its own increment); any change to the two-tier memory build (1683).

## Acceptance Criteria

- [ ] AC-01: A report in this increment's `reports/` covers all five posts, the reverse-engineering findings per feature (observed, inferred, unknown), what SpecWithCode has, whether to follow, and whether SpecWeave is needed.
- [ ] AC-02: The report carries a Gemini 4 Neon review with every finding checked and settled.
- [ ] AC-03: With an active Claude goal that has been checked, the goal card shows the number of checks and the last reason the goal is not met, cut to about 500 characters; a Codex goal, which reports no reason, shows nothing extra.
- [ ] AC-04: A keybinding command moves to the next thread that needs the owner, skipping the current thread and items another machine owns, oldest wait first with untimed items after timed ones, and is listed in Settings › Keybindings.
- [ ] AC-05: The report judges every instruction file as it is on its repository's remote and names any local checkout that is behind. (The `specweave` file was already cut to 17 lines by pull request 2294; no change there.)
- [ ] AC-06: `vskill` has an `AGENTS.md` under 40 lines in which every command exists in `package.json`, `RELEASING.md` or the README.
- [ ] AC-07: The umbrella `AGENTS.md` states when work needs an increment and when it does not and names SpecWeave 3.2.8.

## Approach

1. Read the thread and its five videos; update Claude desktop; extract its bundles with REA; trace six features; write a clean-room behaviour spec (no code copied).
2. Report, then review, then settle findings.
3. App change in a worktree of `repositories/anton-abyzov/specwithcode`: `packages/client-runtime/src/state/threadExecution.ts` (`presentProviderGoal`), the goal card in `apps/web/src/components/ChatView.tsx`, `packages/contracts/src/keybindings.ts`, `packages/shared/src/keybindings.ts`, the sidebar attention state.
4. Docs changes as one pull request per repository.

Rejected: copying the desktop's wording or layout; building a second task store; making an increment mandatory for research.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Keep SpecWeave for code projects; simplify when an increment is required (follows the December 3 and December 6 decisions).
- D-02: The shortcut default is not `mod+shift+j`, which is already Toggle preview in SpecWithCode; the implementer picks a free chord.
- D-03: The in-app instruction-file editor edits `AGENTS.md` (the cross-tool file), not only `CLAUDE.md`.
### Open
- none

## Tasks

### T-01 Study, reverse engineer and write the report
- AC: AC-01 | Files: .specweave/increments/1686-simpler-process-agent-rules/reports/ | Test: test -n "$(ls .specweave/increments/1686-simpler-process-agent-rules/reports/*.md)"

### T-02 Review on Gemini 4 Neon and settle findings
- AC: AC-02 | Files: .specweave/increments/1686-simpler-process-agent-rules/reports/ | Test: grep -l "Verdict: ship" .specweave/increments/1686-simpler-process-agent-rules/reports/reviews/review-gemini-4-neon-2.md

### T-03 Goal card reason and next-needs-you shortcut
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/mobile/src/features/threads/ThreadDetailScreen.tsx, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectAttention.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadExecution.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/packages/contracts/src/keybindings.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/keybindings.ts | Test: green CI on the pull request head

### T-04 Instruction files in vskill and the umbrella, and the M5 hook repair
- AC: AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/vskill/AGENTS.md, AGENTS.md, .claude/settings.json | Test: git -C repositories/anton-abyzov/vskill show origin/main:AGENTS.md | wc -l

### T-05 Fix navigation and ownership findings from the shortcut review
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/NextNeedsYouShortcut.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/appRemoteWorkerLaunchers.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/appRemoteWorkerLaunchers.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/nextNeedsYou.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/nextNeedsYou.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectCoordinatorMachine.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectCoordinatorMachine.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/remoteWorkerLaunchers.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectAttention.ts | Test: focused regressions, green CI on the follow-up pull request head, and a fresh review of the fixes
