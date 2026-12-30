# Antigravity source runs through the agy CLI so Claude Opus 5.5 and Sonnet 5.5 are offered

## Problem

Claude Opus 5.5 and Claude Fable 5.2 on the Daily and Complex tracks fall back only to GitHub Copilot and GitHub Copilot Enterprise. On M5 both Copilot sources are at 100% of their monthly premium requests until December 31, 2026, so the Claude rows have no working fallback.

Google AI Ultra, which the owner already pays for, includes Claude Opus 5.5 and Claude Sonnet 5.5 in Antigravity. Persi cannot reach them. Its Antigravity source runs the ACP registry bundle `agy_acp_server.par` (newest is 1.5.2), and that bundle offers this account only Gemini 4 Neon, Carbon and Hydrogen.

The Antigravity CLI does offer them. On M5, `agy` 1.5.29 (`brew install --cask antigravity-cli`) lists `claude-opus-5-5` and `claude-sonnet-5-5` in `agy models`, and a generic ACP client gets the same list from `agy acp`. Persi's model tracks already add any enabled, unheld source whose catalog lists a model, so the only missing piece is that Persi cannot launch `agy acp`.

Evidence: `~/.specwithcode/m4/scratch/2026-12-11-claude-cross-harness-fallback/` (`acp-probe-persi.txt`, `agy-models.txt`, `understand-install-spawn.md`, `understand-auth.md`, `understand-models-usage.md`, `understand-adapter-protocol.md`).

## Scope

In: the Antigravity provider can run the installed Antigravity CLI (`agy acp`) as a second launcher, chosen by pointing the provider's executable at `agy`. Under that launcher the catalog, permission modes, reasoning effort, sign-in state, sign-out, session cleanup and usage reading work. The user doc describes it. M5's Antigravity source is switched to `agy` once the release carrying this is installed.

Out: installing or updating the CLI from Persi (Homebrew or Google's install script do that). A Fable 5.2 route (Antigravity offers no Fable model). Devin. Per-model routes. Changing the bundle launcher's behavior. The Copilot display bugs (owned by the usage thread).

## Acceptance Criteria

- [ ] AC-01: With the provider's executable set to `agy` (a bare name found on PATH, or an absolute path to it), Persi resolves it as the CLI launcher without a `localharness_external` sibling, reports its version from `agy --version`, and spawns `agy acp --gemini-dir <instance profile>` with no `--uid=` argument and no `ANTIGRAVITY_HARNESS_PATH`. `HOME` is passed through. The bundle launcher's resolution, spawn input and managed install are unchanged.
- [ ] AC-02: (was AC-02) Under the CLI launcher the provider becomes ready when the CLI is signed in, with no browser flow and no eager `authenticate` call. When the CLI answers "Authentication required", the provider shows as not signed in with the instruction to run `agy` once in a terminal. (was AC-03) Under the CLI launcher, Sign out and Change account in Persi never send ACP `logout`. They explain that the sign-in belongs to the Antigravity CLI and app on that machine.
- [ ] AC-04: Under the CLI launcher the runtime modes map to ids the CLI accepts: approval-required and auto to `default`, auto-accept-edits to `accept-edits`, full-access to `auto`. No session open fails with "Unknown mode". The bundle launcher keeps `default`, `auto_edit` and `yolo`.
- [ ] AC-05: (was AC-05) The catalog built from an `agy acp` session lists `claude-opus-5-5` and `claude-sonnet-5-5` beside the Gemini models, not marked legacy. Each model offers only the thinking levels the session's `availableModels` lists for it (Claude: low, medium, high). The provider default alias never resolves to a Claude model. (was AC-06) With such a catalog, the Claude Opus 5.5 track row lists Antigravity as an unheld source after Claude and the Copilot sources, and Claude Fable 5.2 does not match any Antigravity model. Proven by a unit test over the track rules.
- [ ] AC-07: Usage for the CLI launcher is read from `agy usage --json` without running a model turn. The "Claude and GPT models" group's five-hour and weekly buckets bind only to the Claude models, and the Gemini group's buckets only to the Gemini models, so a spent Claude quota marks the Claude rows on Antigravity limited until the reset and leaves Gemini rows ready.
- [ ] AC-08: Session files that Persi's setup, catalog and text-generation helpers create are removed from the instance profile under the CLI launcher too, and nothing is written to the person's own `~/.gemini/antigravity-cli` history. Persi never writes `useG1Credits` and never turns AI-credit overage on.
- [ ] AC-09: `docs/user/providers-antigravity.md` describes the CLI launcher: how to install the CLI, how to point Persi at it, that the sign-in is shared with the Antigravity app, which Claude models appear on which Google plans, and that they draw a separate Claude quota.
- [ ] AC-10: On M5, after the release with this change is installed, the Antigravity source runs `agy`, its catalog lists Claude Opus 5.5 and Claude Sonnet 5.5, Settings > Models > Tracks shows Antigravity in the Claude Opus 5.5 chain, and one short Opus 5.5 turn through Antigravity completes. Track order and the owner's other settings are untouched.

Folded from 10 criteria to 8 on December 29, 2026, word for word, because `specweave verify` refuses more than 8. Nothing was dropped: AC-03 is now in AC-02 and AC-06 is now in AC-05. Reports and ledger lines written before the fold use the old numbers.

## Approach

One provider, two launchers. `AntigravityExecutable` becomes a tagged union: `launcher: "bundle"` (today's shape) or `launcher: "cli"` (`executablePath`, `source: "override" | "path"`, `version`). Everything that differs branches on that tag; nothing else gets a second code path.

1. `AntigravityInstallation.ts`: in `fromExternal`, when the harness sibling is missing and the file's base name is `agy` or `antigravity` (`.exe` on Windows), run `<exe> --version` once (cached by path and mtime, as `CodexInstallation.ts` does) and return the CLI launcher. Keep the path the person gave, not its realpath: the Homebrew wrapper sets `AGY_CLI_DISABLE_AUTO_UPDATE`. `validate`, the managed install and `remove` stay bundle-only.
2. `antigravityAuthSupport.ts`: `buildAntigravityAcpSpawnInput` branches. CLI: `args: ["acp", "--gemini-dir", profile.geminiHome]`. `AntigravityProfile` carries the data sub-folder (`antigravity-acp` or `antigravity-cli`), so session cleanup, the text-generation safety check and the usage roots follow it. `prepareAntigravityProfile` skips the browser helper preflight and the bundle `settings.json` for the CLI.
3. `acp/AntigravityAcpSupport.ts`: `antigravityPermissionMode(runtimeMode, launcher)`; `authenticateEagerly` false for the CLI.
4. `AntigravityAuth.ts`, `AntigravityProvider.ts`, `Drivers/AntigravityDriver.ts`: sign-in capabilities and wording for the CLI; `logout` refused; the synthetic probe `agentInfo` and install probe command follow the launcher; `-32000 Authentication required` maps to unauthenticated.
5. `AntigravityProvider.ts` `buildAntigravityModelsFromSession`: per-model thinking levels from `availableModels` id suffixes. `model-manifest.json`: current Antigravity models including the two Claude ids; default stays a Gemini model.
6. `antigravityUsageLimits.ts` and the driver's quota read: a JSON parser for `agy usage --json` (`groups[].buckets[]` with `remaining_fraction`, `window`, `reset_time`, and the group's member models), used when the launcher is CLI.
7. Tests beside each file, an `agy` initialize fixture in `packages/effect-acp/test/fixtures/`, and a track-rules test for AC-06.
8. Docs, then the M5 switch through the settings RPC after release.

Rejected: replacing the bundle outright (other machines and Linux and Windows users run it today, and the CLI's sign-in is machine-wide, which removes per-instance accounts). A new provider kind (duplicates about 4,000 lines). Passing `--dangerously-skip-permissions` for full-access (a spawn flag forces a session reopen on every mode change; `auto` asks only before irreversible actions). Telling the bundle Persi is one of the editors Google offers third-party models to (misrepresents the client).

Risks: the CLI's sign-in is shared by every Persi instance on the machine, the Antigravity app and the terminal. A Homebrew upgrade changes the CLI under Persi. Tool-call and question shapes in live `agy acp` turns may differ from the bundle's and are only visible in a real turn. Opus drains the shared Claude five-hour window quickly. AI-credit overage is off by default and Persi must never enable it.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 The CLI launcher is opt-in through the provider's executable path; an empty path still selects the bundle. Reversible by clearing the path.
- D-02 Full-access maps to the CLI's `auto` mode, not the skip-permissions flag.
- D-03 Per-instance data stays isolated with `--gemini-dir`; the Google sign-in itself is the machine's shared one and Persi never signs it out.
- D-04 Verification may run short Claude turns through Antigravity on the Ultra subscription quota. No AI credits, no per-token billing.
- D-05 Orchestrator entries (`gemini-pro-orchestrator*`) are listed as the CLI reports them.
### Open
- none

## Scope narrowed on December 29, 2026

Anton's direction, relayed by the M5 project coordinator on December 29, 2026: "An item should wait for me only if it is really, really critical for me to check and accept. Otherwise, proceed without waiting for me." The agent working this batch chose the items below under that direction. Anton did not pick them by name. What is listed as unverified is not recorded as verified.

| Criterion | Decision | Accepted limitation | Still unverified | Where it lives now |
|---|---|---|---|---|
| AC-10 (the switch on M5) | accepted as not run | M5's Antigravity source still uses the bundle, so it offers only Gemini models there. The launcher itself ran against the real `agy` 1.5.29 on M5 on December 11, 2026, with two short Claude Sonnet 5.5 turns (`reports/live-check.md`). | The installed app with `agy` selected, the Tracks row there, and a Claude Opus 5.5 turn. | nowhere, optional for the person |
| AC-08 (leftovers of the CLI) | met, with a limit | Each `agy usage --json` read makes the CLI rewrite its own index file, `~/.gemini/antigravity-cli/conversation_summaries.db`. It adds no conversation: on December 29, 2026 the index had no entry from the December 11 reads. Helper sessions also leave small index files (about 1 KB each) inside Persi's own instance profile. | Nothing further. The CLI has no option to avoid the first one. | nowhere, dropped |
| AC-02 (signed-out wording) | met by a test | A stand-in CLI proves the "run `agy` once in a terminal" message. The real CLI was only seen signed in. | The message with the real CLI signed out. | nowhere, dropped |

The step a person would take, on M5: open Persi > Settings > Providers > Antigravity and set Binary path to `agy`. Then check that Claude Opus 5.5 and Claude Sonnet 5.5 are in the model list, that Settings > Models > Tracks shows Antigravity in the Claude Opus 5.5 row, and send one short Opus 5.5 message through Antigravity.

## Tasks

### T-01 Resolve and spawn the CLI launcher
- AC: AC-01, AC-08 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/AntigravityInstallation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/AntigravityInstallation.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/antigravityAuthSupport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/antigravityAuthSupport.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AntigravitySessionFiles.ts, repositories/anton-abyzov/specwithcode/apps/server/src/textGeneration/AntigravityTextGeneration.ts, repositories/anton-abyzov/specwithcode/apps/server/src/textGeneration/AntigravityTextGeneration.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/UsageService.ts] | Test: `cd repositories/anton-abyzov/specwithcode && pnpm --dir apps/server exec vp test run src/provider/AntigravityInstallation.test.ts src/provider/antigravityAuthSupport.test.ts src/textGeneration/AntigravityTextGeneration.test.ts`

### T-02 Modes, sign-in state and sign-out under the CLI launcher
- AC: AC-02, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AntigravityAcpSupport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AntigravityAcpSupport.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/AntigravityAuth.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/AntigravityAuth.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/AntigravityProvider.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/AntigravityDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/AntigravityDriver.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AntigravityAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AntigravityAdapterV2.test.ts, repositories/anton-abyzov/specwithcode/packages/effect-acp/test/fixtures/agy-cli-initialize.json] | Test: `cd repositories/anton-abyzov/specwithcode && pnpm --dir apps/server exec vp test run src/provider/acp/AntigravityAcpSupport.test.ts src/provider/AntigravityAuth.test.ts src/provider/Drivers/AntigravityDriver.test.ts src/orchestration-v2/Adapters/AntigravityAdapterV2.test.ts`

### T-03 Catalog: Claude models, per-model thinking levels, track source
- AC: AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/AntigravityProvider.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/AntigravityProvider.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/model-manifest.json, repositories/anton-abyzov/specwithcode/packages/shared/src/modelTrackRules.test.ts] | Test: `cd repositories/anton-abyzov/specwithcode && pnpm --dir apps/server exec vp test run src/provider/AntigravityProvider.test.ts && pnpm --dir packages/shared exec vp test run --config ../../vite.config.ts --dir . src/modelTrackRules.test.ts`

### T-04 Usage from `agy usage --json`
- AC: AC-07 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/antigravityUsageLimits.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/antigravityUsageLimits.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/AntigravityDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/AntigravityDriver.test.ts] | Test: `cd repositories/anton-abyzov/specwithcode && pnpm --dir apps/server exec vp test run src/provider/antigravityUsageLimits.test.ts src/provider/Drivers/AntigravityDriver.test.ts`

### T-05 Settings copy and user doc
- AC: AC-09 | Files: [repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderSetupSection.tsx, repositories/anton-abyzov/specwithcode/docs/user/providers-antigravity.md] | Test: `cd repositories/anton-abyzov/specwithcode && grep -n "agy" docs/user/providers-antigravity.md && pnpm run typecheck`

### T-06 Live check of the built server against `agy acp`
- AC: AC-01, AC-02, AC-04, AC-05, AC-08 | Files: [.specweave/increments/1803-antigravity-agy-cli-launcher/reports/live-check.md] | Test: run the branch's server on a scratch data folder, headless, with the Antigravity executable set to `agy`; record the catalog, one short Claude Sonnet 5.5 turn in each runtime mode, and the profile folder listing

### T-07 Switch M5's Antigravity source after release
- AC: AC-10 | Files: [.specweave/increments/1803-antigravity-agy-cli-launcher/reports/m5-switch.md] | Test: after the release is installed on M5, set the Antigravity executable to `agy` through the settings RPC, then record the provider catalog, the Tracks row for Claude Opus 5.5 and one short Opus 5.5 turn through Antigravity
