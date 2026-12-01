# Claude sessions compact at the selected context window and the popover shows the real window

## Problem

On December 1, 2026 the owner saw the M5 thread "Server access and sign-in hardening" (increment 1479, Sonnet 5.5) at "Context Window 100% · 323k/200k" with "Compacts automatically at 200,000 tokens", and it never compacted.

The thread's provider turns (`specwithcode db query`, rows in `reports/provider-turns.jsonl`) show why. Up to run 88 it ran Claude Opus 5.5: the meter said 1M with a 400K threshold, and Claude Code compacted at 364,517 and 354,873. After run 89 failed on a usage limit (429, not context), it continued on Claude Sonnet 5.5. From then on the meter said 200K and 200K, while usage grew 238,852 → 279,348 → 295,802 → 322,971 with no rejection and no compaction. Run 96 was the owner's manual `/compact`.

Cause: the app's model catalog gives Sonnet 5.5 (profile `sonnet-5`) a Context Window option that defaults to 200K. 200K maps to the bare model id `claude-sonnet-5-5`, and Claude Code 2.1.333 runs that id at 1M (`context:{window:1e6,native_1m:true}`; the docs say Sonnet 5 and later run 1M by default). The app then passed Claude Code `autoCompactWindow: 400000` (its default setting) whatever window was selected, so Claude Code compacted at 400K. The meter capped the same setting at the selected 200K. The selected window was only a label: real compaction and the popover disagreed, and 323K stayed under the real 400K point.

Side defects in the same code: the meter ignored the catalog's fixed window (Claude Opus 4.8 showed 200K, really 1M), always showed Opus 4.6 as 1M even with 200K chosen, and the compaction-boundary update read the window without the live model catalog.

## Scope

In: the auto-compact window the app passes to Claude Code, the window and threshold the context meter shows, and the catalog lookup behind both (`apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts`).

Out: the model manifest's defaults (Sonnet 5.5 keeps 200K as its default choice), the `[1m]` model id suffixes (unchanged so model strings and the prompt cache stay), the "auto" setting (still Claude Code's choice), Codex and other providers, the popover wording. The parallel investigation of "Could not open every pull request" in the same thread belongs to another worker.

## Acceptance Criteria

- [ ] AC-01: A Claude session whose selected context window is 200K (Sonnet 5.5 by default, or 200K chosen on Opus 5.5) is opened with `autoCompactWindow` 200,000, so Claude Code compacts before 200K instead of at 400K.
- [ ] AC-02: With 1M selected or default (Opus 5.5, Fable 5.2, Sonnet 5.5 with 1M), the app still passes its setting (400,000 by default), and a custom setting above the selected window is capped at that window.
- [ ] AC-03: The context meter's window and "Compacts automatically at" figure equal the window and compaction point the session was opened with, on both the assistant-usage and the compaction-boundary updates. Known exceptions left as they are: `CLAUDE_CODE_AUTO_COMPACT_WINDOW` set in the environment above a 200K choice (Claude Code follows the variable), and "auto" with 200K chosen on a native-1M model (Claude Code picks its own point; the meter shows no threshold).
- [ ] AC-04: Windows come from the catalog: Opus 4.8 and 4.7 show 1M, Opus 4.6 shows the chosen 200K or 1M, and a model the catalog does not size gets no enforced window ("auto" still passes nothing).

## Approach

`ClaudeAdapterV2.ts`:

1. `claudeSelectedContextWindow(selection, catalog)`: the catalog's fixed window or the tokens of the selected Context Window option; undefined when unknown. It replaces the hard-coded Opus 4.6/4.7 list (1050 D-32) and feeds `getModelContextWindow`.
2. `claudeSessionAutoCompactWindow(settings, selection, catalog)`: min(setting, selected window); undefined on "auto" or without settings. `makeClaudeQueryOptions` passes it to Claude Code.
3. `claudeContextLimits`: one window and threshold for the meter, used by `claudeProviderTurnTokenUsage` and the `compact_boundary` update (which now gets the live catalog). `CLAUDE_CODE_AUTO_COMPACT_WINDOW` in the environment still wins, as it does in Claude Code.

A model change reopens the Claude process, so a fallback from Opus to Sonnet opens with Sonnet's window.

Rejected: making Sonnet 5.5 default to 1M in the manifest. It would make the meter honest but keep compaction at 400K, and the owner asked for earlier compaction. Rejected: a percentage margin below the window. Claude Code already keeps its own buffer under the window it is given (Opus compacted at 355K to 365K under 400K).

Risk: default Sonnet 5.5 threads now compact near 200K instead of 400K. More compactions, smaller cached context per turn. Choosing 1M in the model picker restores 400K.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: The selected Context Window is enforced, so a default Sonnet 5.5 thread compacts near 200K. Coordinator's brief: "compaction triggers early enough ... and the popover shows the true window". Reversible per thread by choosing 1M.
- D-02: "auto" keeps passing nothing, leaving Claude Code's own window (recorded transcripts depend on it).
### Open
- none

## Tasks

### T-01 Enforce the selected window and show it in the meter
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.contextWindow.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.contextWindow.test.ts

### T-02 Merge and hand to the release
- AC: AC-01, AC-02, AC-03, AC-04 | Files: none | Test: GH_TOKEN="$(gh auth token --user anton-abyzov)" gh pr view 1164 --repo anton-abyzov/specwithcode --json state --jq '.state' | grep -qx MERGED
