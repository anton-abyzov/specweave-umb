# Claude Code's 400K auto-compact default: honest wording and a working opt-out to the full 1M

## Problem

On December 1, 2026 Lydia Hallie of the Claude Code team [posted](https://x.com/lydiahallie/status/2127937350835806672): "400k auto-compact is now rolling out as the default in Claude Code for most 1M models! This should help with your usage if you run longer sessions. You can still keep the full 1M window by running "/autocompact 1m" or in /config". The owner asked to implement it appropriately.

Claude Code 2.1.334 carries the change. Its docs say: "Current models with a native 1M window compact near 400K tokens by default or later in some cases. These models include the Fable models, Sonnet 5 and later, Haiku 5.5, and Opus 4.7 and later." The changelog calls it "rolling out; on now with third-party providers or telemetry off".

Both products already compact at 400K, since October 9, 2026: `specweave init` writes `"autoCompactWindow": 400000` to a new project's `.claude/settings.json` and `specweave autocompact on` writes it to the user's settings (SpecWeave 3.0.7); SpecWithCode opens every Claude session with 400,000 unless "Auto-compact after" says otherwise. So the first sentence of the post needs no behavior change. Two things are now wrong:

1. **The second sentence does not work under either product.** Both set the window at a scope that outranks `/autocompact`. Measured on Claude Code 2.1.333 (`reports/precedence-2.1.333.md`): in a project with the `init` pin, `/autocompact 1m` answers "set to 1m tokens, but a higher-priority override is active (400k tokens)" and the window stays 400K. A window passed as a session setting, as SpecWithCode does, beats the saved value the same way. Neither product says how to get the full 1M: SpecWeave has no command that writes the one file that outranks the project pin (`.claude/settings.local.json`), and `specweave autocompact status` lists nothing about a saved `/autocompact` value the pin replaced. `specweave autocompact on --at 1m` (user settings) under a project pin prints "Claude Code now compacts at 1000K tokens", which is false in that project.
2. **The text states the old default as fact.** `specweave autocompact status`, the auto-compact and usage-limit guides, the command reference, SpecWithCode's "Auto-compact after" description and `docs/user/providers-claude.md` all say Claude Code's own default waits until about 967K. SpecWithCode's `auto` value is described as "Claude Code's own setting" with no hint that it changed from about 967K to near 400K, so a user who chose `auto` to keep long sessions verbatim will get earlier compaction once the rollout reaches them, with no pointer to `1000000`.

A smaller mismatch: `specweave autocompact status` reads `CLAUDE_CODE_AUTO_COMPACT_WINDOW` with the settings parser and ignores a value under 100K, while Claude Code clamps it to 100K, and caps one above 1M at the model's window.

## Scope

In: `specweave autocompact` (status wording, the override notice, `--local`, the environment variable reading), the SpecWeave guides and command reference that describe the default, SpecWithCode's "Auto-compact after" description and its Claude provider guide.

Out: the 400K values themselves (`specweave init` keeps pinning, SpecWithCode keeps passing 400,000: D-01, D-02); shorthand such as `1m` in SpecWithCode's setting (D-03); a number in the context meter under `auto` (D-04); reading `CLAUDE_CODE_AUTO_COMPACT_WINDOW` shorthand in SpecWithCode's meter (it reads digits only; a 1590 known exception); Codex and other providers; any claim about savings.

## Acceptance Criteria

- [ ] AC-01: With nothing set, `specweave autocompact status` says Claude Code picks its own window and gives both cases: near 400K on most current 1M-context models from Claude Code 2.1.334 as it rolls out, about 967K on older versions. It no longer states 967K as the default.
- [ ] AC-02: When a settings file's top-level `autoCompactWindow` replaces a per-model value saved by `/autocompact` in a lower file, `status` names the model, the value that is not in force and the file that replaces it, and prints the exact command that keeps that value in this project. With the environment variable set it says the saved value is not in force while the variable is set.
- [ ] AC-03: `specweave autocompact on --local [--at <tokens>]` writes `.claude/settings.local.json` in the project and `off --local` removes the key from it; other keys in the file stay; `--local` with `--project` is refused with exit 2. In a Git repository where that file is not ignored, `on --local` says so.
- [ ] AC-04: `specweave autocompact on` at a scope a higher file overrides says which file still decides and how to override it here, instead of only reporting the write.
- [ ] AC-05: `status` reads `CLAUDE_CODE_AUTO_COMPACT_WINDOW` when it is a whole token count or a size with `k` or `m` (`400000`, `400k`, `0.5m`) of 1 to a billion tokens: below 100,000 counts as 100K, above 1,000,000 as 1M, and an empty value is not set. For any other value it shows the value, states no window and nothing about the settings files, points to `/autocompact` and offers no command (amended after review rounds 3 and 4: Claude Code's looser spellings are not imitated). `--at` and settings files keep the strict 100K to 1M range, and `--at` gets no bare-thousands shorthand. 1M prints as "1M", not "1000K".
- [ ] AC-06: The SpecWeave auto-compact guide, the usage-limit guide and the command reference describe the new default with "rolling out" and "most", say what the `init` pin still covers, show how to keep the full 1M under a pin (`on --local --at 1m`) and link the December 1 post. None of them states that Claude Code's default is 967K without the version condition.
- [ ] AC-07: SpecWithCode's "Auto-compact after" description and `docs/user/providers-claude.md` say that `1000000` keeps the full 1M window and is what `/autocompact 1m` does in the terminal, that the setting outranks `/autocompact` inside SpecWithCode, and that `auto` now follows Claude Code's tuned window (near 400K on most current 1M models from 2.1.334, about 967K before) or a saved `/autocompact` choice.
- [ ] AC-08: Both changes are merged and released: a SpecWeave npm version that contains them, and an app release requested by the documented process.

## Approach

SpecWeave, `repositories/anton-abyzov/specweave`:

1. `src/cli/commands/autocompact.ts`. `effectiveWindow` also returns `overridden`: the per-model values a higher file's top-level key (or the environment variable) took out of force. `parseEnvWindow` reads the variable's plain forms the way Claude Code does (clamp, not reject) and reports any other form as unreadable. `autocompactStatus` gets the conditional wording and one line per overridden model. `autocompactCommand` takes `local`, refuses `--project --local`, notes an unignored local file (`git check-ignore`), and after `on` says when a higher file still decides. `fmt` prints whole millions as "1M".
2. `bin/specweave.js`: the `--local` option and description. The command stays hidden from `--help` (it is plumbing by the help test's list); the guide, the command reference and `status` itself name it.
3. `tests/unit/cli/commands/autocompact.test.ts`: cases for each AC above.
4. Docs: `docs-site/docs/guides/claude-code-auto-compact.md`, `docs-site/docs/guides/claude-code-usage-limit.md`, `docs-site/docs/reference/commands.md`. `CHANGELOG.md` is generated from commit subjects at version time.

SpecWithCode, `repositories/anton-abyzov/specwithcode`: the `autoCompactWindow` description in `packages/contracts/src/settings.ts` and the "Compact long conversations" section of `docs/user/providers-claude.md`. No schema, wire or behavior change.

Facts used, with their source: the quoted docs sentences and the 2.1.334 changelog line are from code.claude.com (model-config, changelog) read on December 2, 2026; the precedence and environment-variable behavior is measured (`reports/precedence-2.1.333.md`). The installed Claude Code is 2.1.333, so the new default itself is not observed here; the text keeps "from 2.1.334", "rolling out" and "most".

Rejected: bare-thousands shorthand in `parseWindow`. Claude Code reads `/autocompact 200` as 200K but `CLAUDE_CODE_AUTO_COMPACT_WINDOW=200` as 200 tokens, and one parser serving both would get one of them wrong. Rejected: a per-model `modelSettings` write for `--local`. A top-level value in the local file is the documented, measured override and one key to remove.

Risk: wording only on the app side. On the SpecWeave side `effectiveWindow`'s return shape gains a field; it has no caller outside this file and its test.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: `specweave init` keeps writing 400000 to a new project's `.claude/settings.json`. The pin still decides wherever Claude Code's new default does not: versions before 2.1.334, accounts the rollout has not reached, Desktop and cloud scheduled tasks, self-hosted environments, sessions whose system prompt and tools pass about 180K, a conversation resumed past 400K, and Opus 4.6 or Sonnet 4.6 with `[1m]`. Its cost is that `/autocompact 1m` alone does not lift it, which AC-02 to AC-04 answer. Reversible: `specweave autocompact off --project`.
- D-02: SpecWithCode keeps passing an explicit 400,000 instead of switching its default to `auto`. An explicit number is the same on every CLI version and account, lets the meter show the real compaction point, and keeps the 200K choice enforced on native-1M models (1590). The owner's standing rule is 400K (token and cache economics memory). Reversible per provider instance.
- D-03: SpecWithCode's setting keeps digits and `auto` only; no `1m` or `400k`. One pattern guards the stored schema and the patch, Android ships a settings fixture, and the settings form is generic with no per-field hook to normalise in. The description names `1000000` instead.
- D-04: Under `auto` the context meter keeps showing no compaction number. Claude Code picks the point and it now depends on version and rollout; asking the SDK per turn is a separate change.
### Open
- none

## Tasks

### T-01 specweave autocompact: conditional status, override notice, --local, env reading
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specweave/src/cli/commands/autocompact.ts, repositories/anton-abyzov/specweave/bin/specweave.js, repositories/anton-abyzov/specweave/tests/unit/cli/commands/autocompact.test.ts | Test: cd repositories/anton-abyzov/specweave && npx vitest run tests/unit/cli/commands/autocompact.test.ts

### T-02 SpecWeave guides and command reference
- AC: AC-06 | Files: repositories/anton-abyzov/specweave/docs-site/docs/guides/claude-code-auto-compact.md, repositories/anton-abyzov/specweave/docs-site/docs/guides/claude-code-usage-limit.md, repositories/anton-abyzov/specweave/docs-site/docs/reference/commands.md | Test: cd repositories/anton-abyzov/specweave && grep -q "2127937350835806672" docs-site/docs/guides/claude-code-auto-compact.md && grep -q -- "--local" docs-site/docs/reference/commands.md && ! grep -n "967K" docs-site/docs/guides/claude-code-usage-limit.md docs-site/docs/guides/claude-code-auto-compact.md | grep -v -E "2\.1\.334|older|before"

### T-03 SpecWithCode setting description and Claude provider guide
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.ts, repositories/anton-abyzov/specwithcode/docs/user/providers-claude.md | Test: cd repositories/anton-abyzov/specwithcode && grep -q "1000000" packages/contracts/src/settings.ts && grep -q "/autocompact 1m" docs/user/providers-claude.md && grep -q "2.1.334" docs/user/providers-claude.md

### T-04 Merge both pull requests and release
- AC: AC-08 | Files: none | Test: recorded with the merged pull request numbers and the released versions
