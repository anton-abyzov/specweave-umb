# Copilot instances keep their GitHub account when gh's active account changes

## Problem

On December 5, 2026 at 1:53 PM EST a Copilot worker on M5 (worktree `1653-tracks-default-migration`) ran `gh auth switch -u anton-abyzov` to open a pull request and left it active. Neither Copilot instance on M5 holds a sign-in of its own: `~/.copilot/config.json` and `~/.copilot-acpRegistry_github_copilot_2/config.json` have no `lastLoggedInUser` and the instances set no token, so the Copilot CLI falls back to gh's active account. Every Copilot process started after the switch ran as the personal account, which is not offered Gemini 4 Neon or Claude Fable 5. Threads failed with `Error: Execution failed: Model "gemini-4-neon" is not available.` (thread "Message delays and app speed", 2:11 PM) and `Model "claude-fable-5" is not available.` (2:09 PM), while the picker still listed both models from the Enterprise catalog read earlier.

Evidence: the Enterprise instance's Copilot logs show `self-fetch starting for account https://github.com/abycrash` in every process until 1:48 PM and `.../anton-abyzov` from 2:03 PM on. A scratch run with `GH_TOKEN` of each account reproduced it: the Enterprise account answers both models, the personal account returns the exact error. The 1:12 PM DNS failure (`api.business.githubcopilot.com` ENOTFOUND, recovered within a minute) and the 8:02 AM update notice in the thread are unrelated.

The run turn also looked finished: Copilot replies with the error as plain text and ends the turn normally, naming neither the account nor the fix.

## Scope

In: pin each Copilot instance that has no sign-in of its own to one GitHub account; start its sessions with that account's token; warn in the provider status when gh's active account moves away from the pin; fail a turn whose only reply is "Model X is not available" with a message that says where to look; an umbrella rule against `gh auth switch`. Out: a Settings control to change the pin (signing in again in Settings > Providers already overrides it); a picker refresh from the session's live model list.

## Acceptance Criteria

- [x] AC-01: A Copilot instance with no CLI sign-in and no token in its environment records gh's active github.com account as its pin on its first status check or session start, one file per instance and Copilot home under the server state folder, holding the login only.
- [x] AC-02: Each later session of that instance starts with `COPILOT_GITHUB_TOKEN` from `gh auth token --user <pin>`, so a `gh auth switch` does not change the account it runs as; gh's own `GH_TOKEN`/`GITHUB_TOKEN` are not set, so the agent's `gh` commands keep gh's active account.
- [x] AC-03: A CLI sign-in in the instance's `config.json` or a token in its environment wins; no pin is made or applied.
- [x] AC-04: When gh no longer holds the pinned account, the session does not start as another account; the error names the account and the fix.
- [x] AC-05: While gh's active account differs from the pin, the instance's status is a warning naming both accounts; usage is read for the pinned account.
- [x] AC-06: A turn that did no work and replied only `Model "<id>" is not available` fails with class `provider_error`, code `model_unavailable`, and a message pointing to Settings > Providers.
- [x] AC-07: The umbrella `AGENTS.md` tells agents never to run `gh auth switch` and how to use another login per command.

## Approach

- `apps/server/src/provider/acp/CopilotAccountPin.ts` (new): gh active-account parser, pin file read/write (atomic rename), `ensureCopilotAccountPin`, `copilotAccountSpawnEnvironment`, `readCopilotAccountPinState`, `withCopilotAccountWarning`.
- `apps/server/src/orchestration-v2/Adapters/AcpRegistryAdapterV2.ts`: for the Copilot agent only (next to the existing Copilot startup-model exception), add the pinned token to the spawn environment.
- `apps/server/src/provider/Drivers/AcpRegistryDriver.ts`: status checks pin when there is no CLI sign-in, show the pinned login, read usage for it and add the warning. The Copilot status helpers move to `provider/acp/CopilotInstanceStatus.ts` (re-exported) to keep the driver under 1,500 lines.
- `apps/server/src/provider/copilotUsageLimits.ts`: `pinnedLogin` on the usage input; `runGh` and `readCopilotConfigUser` exported.
- `apps/server/src/orchestration-v2/Adapters/acpModelUnavailableReply.ts` (new) and one call in `AcpAdapterV2.ts`'s reply check.
- Verified live: with gh's active account on the Enterprise login, `COPILOT_GITHUB_TOKEN` of the personal account gets the same refusal and the Enterprise token answers `ok`, so the variable decides the account over gh.
- Rejected: `GH_TOKEN` at spawn (it would change the agent's own `gh` account); refreshing the model list on a miss (the list was right for the account it was read with; the account was what changed).
- Risk: a transient `gh` failure at spawn falls back to the CLI's own choice (gh's active account), so a session is not blocked by a slow `gh`.

## Decisions

### Asked
- D-01: Pin or warn? → Both (owner via coordinator, December 5, 2026: "make sure a Copilot instance can't silently change accounts ... for example by pinning its account or warning when the account changes").
### Defaulted (change any before sw-do)
- D-02: The pin is gh's active account at the first check after this ships. On M5 that is the Enterprise login (restored 2:16 PM before release). To move an instance to another account, sign in again in Settings > Providers, or delete its file under `copilot-account-pins/` in the server state folder.
- D-03: No migration: an absent pin file means "pin on next check".
### Open
- none

## Tasks

### T-01 Pin store and spawn token
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/CopilotAccountPin.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/CopilotAccountPin.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpRegistryAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/copilotUsageLimits.ts | Test: `node node_modules/vite-plus/bin/vp test run apps/server/src/provider/acp/CopilotAccountPin.test.ts` (in the app repository)

### T-02 Status warning and pinned usage
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/AcpRegistryDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/CopilotInstanceStatus.ts | Test: `node node_modules/vite-plus/bin/vp test run apps/server/src/provider/acp/CopilotAccountPin.test.ts apps/server/src/provider/Drivers/AcpRegistryDriver.test.ts`

### T-03 Model-unavailable reply fails the turn
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/acpModelUnavailableReply.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/acpModelUnavailableReply.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.ts | Test: `node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Adapters/acpModelUnavailableReply.test.ts`

### T-04 Umbrella rule
- AC: AC-07 | Files: AGENTS.md | Test: `grep -n "gh auth switch" AGENTS.md`
