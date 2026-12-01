# Thread "Server access and sign-in hardening" (mcp:0e74a261-cf91-4790-ad9a-b1ff2991efa7): 323k of 200k with no auto-compaction

Read with `specwithcode db query --base-dir ~/.specwithcode` (app CLI at `/Applications/SpecWithCode.app/Contents/Resources/cli/specwithcode`), December 1, 2026.

## Evidence

- Runs up to 88 on `claude-opus-5-5` (1M by default, `[1m]` suffix): popover data `maxTokens` 1000000, `autoCompactThreshold` 400000. Claude Code compacted at 364,517 and 354,873 (drops to 68k and 108k); compaction turn items in runs 1, 22, 48, 78.
- Run 89 failed on Opus: `usage_limit`, `api_error_429`, "Claude API rate limit reached". Not a context overflow.
- Runs 90 onward on `claude-sonnet-5-5` (options: effort medium only, no contextWindow). Stored tokenUsage switches to `maxTokens` 200000, `autoCompactThreshold` 200000.
- Usage then climbs 238,852 → 254,743 → 260,633 → 279,348 → 295,802 → 322,971 with no API rejection and no compaction.
- Run 96 is the owner's manual `/compact` (21,607 after).
- Raw rows: `provider-turns.jsonl`, `runs.jsonl` in this folder.

## Root cause

- `apps/server/src/provider/model-manifest.json`: Sonnet 5.5 uses profile `sonnet-5`, whose `contextWindow` option defaults to `200k`. 200k maps to no model suffix, so the app sends plain `claude-sonnet-5-5`.
- Claude Code 2.1.333's own catalog lists `claude-sonnet-5-5` (and `claude-sonnet-5`, opus 4.7+, fable) as `context:{window:1e6,native_1m:!0}`. The docs say "Sonnet 5 and later ... run with the 1M window by default". So the session really ran on 1M.
- `ClaudeAdapterV2.ts` around line 1218 passes `autoCompactWindow` = the setting (default 400,000, `DEFAULT_CLAUDE_AUTO_COMPACT_WINDOW`) regardless of the selected window. Claude Code compacts at min(400k, 1M) = 400k. 323k was below that.
- The popover (`claudeProviderTurnTokenUsage`, `claudeAutoCompactThreshold`) shows min(setting, selected window) = 200k. The display and the real compaction point disagree.
- The "200k" option is not enforced for native-1M models (Opus 5.5, Opus 5, Fable, Sonnet 5/5.5).

## Side bugs

- `claudeContextWindow` (ClaudeAdapterV2.ts:222) ignores `fixedContextWindowTokens` in the bundled branch. Opus 4.8 shows 200k but is 1M. It also has a hard-coded opus-4-6/4-7 special case (1050 D-32 said delete it).
- The `compact_boundary` path (ClaudeAdapterV2.ts ~7010) calls `claudeContextWindow` without the model catalog.

## Fix (decided)

Make the selected window real. Pass `autoCompactWindow = min(setting or none, selectedWindowTokens)` to Claude Code. Under "auto" with 200k selected, pass 200,000. One helper feeds the query settings, the popover usage (assistant and compact_boundary paths) and getModelContextWindow. Fix the Opus 4.8 window. Leave the `[1m]` suffix mapping alone so model strings and cache stay. Env `CLAUDE_CODE_AUTO_COMPACT_WINDOW` keeps winning; display min(env, window).
Effect: default Sonnet 5.5 threads compact near 200k (earlier, which the owner asked for), and the popover tells the truth.
