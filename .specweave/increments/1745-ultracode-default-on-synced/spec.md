# Ultracode on by default for Claude sessions on every machine

## Problem

Anton noticed on December 9, 2026 that Fable 5.2 threads do not run with Ultracode by default. A thread's model menu shows "Not set: follows the Claude workflow mode".

How it resolves today (`apps/server/src/provider/ClaudeWorkflowPolicy.ts`, `resolveClaudeUltracode`):

1. A coordinator thread, or a workflow mode of Disabled, is always off.
2. The thread's own Ultracode toggle (On or Off) wins next.
3. A thread started from a Daily or Complex track row saved with Ultracode on starts with the toggle On.
4. Otherwise the Claude workflow mode decides: on in Automatic, off in On request.

The workflow mode is the server setting `claudeWorkflowMode` (Settings > Agents, with a per-project override). Its default is `on-request`, and no machine sets it, so every unset thread runs without Ultracode. The app sends an explicit `ultracode` value to Claude Code on every launch, so Claude Code's own `~/.claude/settings.json` does not decide it.

The setting is stored per machine. It is not among the shared server keys (`SHARED_SERVER_SETTING_KEYS` in `packages/client-runtime/src/state/sharedSettings.ts`), and the shared model setup (1711) does not carry it, so machines can drift.

Automatic is also not gated by model: it sends `ultracode: true` for models that do not offer the toggle (Sonnet, Haiku).

## Scope

In: set `claudeWorkflowMode` to `automatic` on M5, m4, m1, m3, linux-mini and win; make the key a shared server setting so a change in Settings reaches every connected machine and a mismatch is flagged; apply the Automatic default only to models that offer Ultracode.

Out: the product-wide schema default (stays `on-request`), track rows, the shared model setup switch, Claude Code's own settings, any thread's saved toggle, any setting other than the workflow mode.

## Acceptance Criteria

- [ ] AC-01: On each of the six machines the global `claudeWorkflowMode` reads `automatic` after the change, every other setting is unchanged, and any project override is left as it was and reported.
- [ ] AC-02: `claudeWorkflowMode` is a shared server setting: a patch with it is routed to every sync target, and a target holding a different value is reported as a mismatch (unit tests).
- [ ] AC-03: In Automatic mode an unset toggle resolves to on only for a model whose catalog entry offers the Ultracode option; an explicit On or Off, Disabled and the coordinator rule behave as before (unit tests).
- [ ] AC-04: `docs/studio/claude-workflows.md` says the mode is shared across machines and that Automatic applies to models that offer Ultracode.
- [ ] AC-05: The pull request is reviewed on the Review track, required CI is green, and it is merged.

## Approach

Settings first, because they take effect today: on each machine write `claudeWorkflowMode: "automatic"` into `userdata/settings.json` with a backup. The server watches the file and reloads external edits (`apps/server/src/serverSettings.ts`, `startWatcher`). No CLI or MCP tool writes this key.

App change in `repositories/anton-abyzov/specwithcode`, one pull request from `origin/main`:

1. `packages/client-runtime/src/state/sharedSettings.ts`: add `claudeWorkflowMode` to `SHARED_SERVER_SETTING_KEYS`.
2. `apps/server/src/provider/ClaudeWorkflowPolicy.ts` and `apps/server/src/claudeModelOptions.ts`, `apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts`: the compiled selection says whether the model offers Ultracode; the mode-derived default applies only then.
3. Docs.

Rejected: changing the schema default (affects every user of the product); turning on the shared model setup (would push one machine's tracks, review, advisor and fallback onto the others); Ultracode on track rows only (covers only threads started from a row, and rows differ per machine).

Risk: Automatic changes what an idle unset thread sends at its next turn, so its Claude process reopens with resume once. A running background workflow keeps its value until it settles.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Running threads: they switch too. The mode applies to every thread whose toggle is unset, at its next turn; a per-thread Off or On is never rewritten. Limiting it to new threads would need a per-thread write on every existing thread.
- D-02 Lever: the global workflow mode, not track rows, so pinned-model threads and delegated workers get it as well.
- D-03 Sync mechanism: the existing shared server keys (client fan-out and mismatch warning), not a new server-to-server section.

### Open
- none

## Tasks

### T-01 Set Automatic on all six machines
- AC: AC-01 | Files: [.specweave/increments/1745-ultracode-default-on-synced/reports/machine-state.md] | Test: [grep -c automatic .specweave/increments/1745-ultracode-default-on-synced/reports/machine-state.md]

### T-02 Share the key and gate Automatic by model
- AC: AC-02, AC-03, AC-04 | Files: [repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/sharedSettings.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/sharedSettings.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudeWorkflowPolicy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudeWorkflowPolicy.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/claudeModelOptions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/claudeModelOptions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/docs/studio/claude-workflows.md] | Test: [specweave-studio checks run -- bun run test packages/client-runtime/src/state/sharedSettings.test.ts apps/server/src/provider/ClaudeWorkflowPolicy.test.ts apps/server/src/claudeModelOptions.test.ts]

### T-03 Review, merge on green
- AC: AC-05 | Files: [.specweave/increments/1745-ultracode-default-on-synced/reports/review.md] | Test: [gh pr view --repo anton-abyzov/specwithcode --json state,mergedAt]
