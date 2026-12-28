# Stop reading CLI login files where a status call or a file check is enough

## Problem

The rule set for increment 1397 on November 18, 2026: sign-in tokens stay in each CLI's own store, and nothing reads or prints them. The review of 1397 found shipped code that reads files holding tokens. None prints a token, but each loads the whole file into the app's memory to learn something a status call or a file check would give. App paths are in `repositories/anton-abyzov/specwithcode` at `be3fee857`; citations are rechecked when a task starts.

| Path | What it reads | What it needs |
|---|---|---|
| `apps/server/src/provision/probe.ts:511` | all of `~/.claude/.credentials.json` | whether it is non-empty |
| `apps/server/src/provision/probe.ts:541` | all of the Codex `auth.json` | whether it is non-empty |
| `apps/server/src/provision/probe.ts:518-520` | whether the Keychain item "Claude Code-credentials" exists (the secret is not requested) | whether Claude is signed in |
| `apps/server/src/telemetry/Identify.ts:172-190` | `~/.codex/auth.json`, for `tokens.account_id` | a stable anonymous id |
| `apps/server/src/provider/loginWatch.ts:60-85`, `:143`, `:166` | the Codex `auth.json`, decoding the id token for the email | that the account changed |

Also reading login material, for other providers: `apps/server/src/provider/cursorKeychainToken.ts:53-54` (the Cursor token from the credential store), `apps/server/src/provider/grokUsageLimits.ts:118-126` and the Cursor and OpenCode usage readers (their `auth.json`, including `apps/server/src/usage/UsageService.ts` -> `apps/server/src/usage/cursorUsageReader.ts`), the Muse Code sign-in watcher (`apps/server/src/provider/Drivers/MuseDriver.ts`), and managed Codex, where the app is the OAuth client and holds the ChatGPT tokens (`apps/server/src/provider/CodexChatGptAuth.ts`). Those work only because they hold a token or belong to another provider left out by D-01, so they are a product decision, not a cleanup.

## Scope

In: the five Claude and Codex reads in the table (plus Codex's `signInProbe` `loginFileMark` on `auth.json` added in `CodexDriver.ts:279`). Out: the other providers' readers (including `UsageService.ts` -> `cursorUsageReader.ts`), managed Codex, and the Muse sign-in watcher (`MuseDriver.ts`) (per Anton's December 27, 2026 decision on D-01); non-provider Keychain stores added after November 18, 2026 (`cloudEnvironments/keychainToken.ts`, `integrations/keychainSecrets.ts`, `project/vskillApiToken.ts`); no behaviour change for a person.

## Acceptance Criteria

- [ ] AC-01: Provisioning decides "Claude signed in" from `claude auth status` (exit code) when the binary is present, and otherwise from the file's size without reading it. It runs no Keychain command. The `apiKeyHelper` and API-key branches of the probe are unchanged.
- [ ] AC-02: Provisioning decides "Codex signed in" from `codex login status` when the binary is present, and otherwise from the file's size without reading it.
- [ ] AC-03: The telemetry identity no longer opens `auth.json`; it uses the hashed account key the provider snapshot already carries, or no Codex id.
- [ ] AC-04: A Codex login change is noticed by watching the file's change time and then asking the CLI (`account/read`); the file is not opened. An account change is still detected within the same time as today in a test. When Codex keeps its login in the system credential store no file changes, so the watcher sees nothing, as today; the health refresh's `account/read` is what notices it.
- [ ] AC-05: A test fails when any file under `apps/server/src` outside an explicit allowlist (the other-provider readers, Muse sign-in watcher, and managed Codex in this spec) passes a path ending in `auth.json` or `.credentials.json` to a read call (`readFile`, `readFileString`, `readFileSync`, `createReadStream`, `open`, `openSync`, `stream`), or calls a credential store. Watching, `stat` and naming such a path do not count (`apps/server/src/provider/Drivers/CodexDriver.ts:354` watches one). The login-file read allowlist is these exact files and no pattern: `apps/server/src/provider/cursorKeychainToken.ts`, `apps/server/src/provider/grokUsageLimits.ts`, `apps/server/src/provider/CodexChatGptAuth.ts`, `apps/server/src/provider/cursorUsageLimits.ts`, `apps/server/src/provider/openCodeUsageLimits.ts`, `apps/server/src/usage/UsageService.ts` (pre-existing opt-in Cursor usage caller -> `cursorUsageReader.ts`), and `apps/server/src/provider/Drivers/MuseDriver.ts` (pre-existing Muse Code sign-in watcher, out of scope per D-01).

## Approach

Replace content reads with `stat` and the CLIs' own status calls; keep each function's return type. Order: probe, telemetry, watcher, then the guard test with its allowlist. Risk: the watcher asks the CLI on every token refresh, since refreshes also touch the file; debounce it as the current watcher does, and absorb repeated mid-check self-writes so a probe that rewrites `auth.json` (such as Codex's 401 recovery) cannot loop.

Current-main recheck (December 27, 2026, `origin/main` at `5a3b96d50`):
- AC-03 (`Identify.ts`) is already satisfied by increment 1476 (`4c518cd89` / `bd3b86240`): `Identify.ts` never reads `auth.json` or `.claude.json`, and `Identify.test.ts` already asserts this.
- `CodexDriver.ts:279` also added a `signInProbe` calling `loginFileMark` (which reads `auth.json`); T-03 replaces both `signInProbe.mark` and the login watcher with a stat-only mark (`loginFileStatMark`).
- Three non-provider macOS Keychain callers were added after November 18, 2026 (`apps/server/src/project/vskillApiToken.ts` in 0898, `apps/server/src/cloudEnvironments/keychainToken.ts` in 1648, `apps/server/src/integrations/keychainSecrets.ts` in 1769). The AC-05 guard keeps the exact login-file read allowlist and gives those 3 files narrow credential-store-only exceptions (still forbidden from reading `auth.json` or `.credentials.json`).
- Two pre-existing cross-file callers outside 1401's scope (`apps/server/src/usage/UsageService.ts` passing Cursor's `auth.json` to `cursorUsageReader.ts`, and `apps/server/src/provider/Drivers/MuseDriver.ts` passing `museAccountConfigPath()` to `loginWatch.ts` helpers) are caught by the 2-pass cross-file guard and recorded explicitly in the allowlist per D-01.

## Decisions

### Asked
- D-01 Should the other providers' readers and managed Codex also stop holding tokens? → answered December 27, 2026 by Anton on a decision card: "Start 1401: Claude and Codex only. Persi stops reading those two CLI login files. Managed Codex and the Muse sign-in watcher stay out." Earlier on November 18, 2026 (1411 D-01, now 1415 D-01), Anton kept the usage readers of Cursor, Grok and OpenCode Go, each behind its own switch, off by default (built in 1415). Copilot's `gh auth token` read stays as it is (1411 D-05); it calls `gh` and opens no login file, so AC-05's guard and its allowlist are not affected. Managed Codex and the Muse Code login watcher (`apps/server/src/provider/loginWatch.ts` / `apps/server/src/provider/Drivers/MuseDriver.ts`) stay out of scope.

### Defaulted (change any before sw-do)
- D-02 Where a CLI is missing, a file's size is enough to say "signed in". In `probeProviders`, `ProvisionProvider.signedIn` stays `null` when the command is not installed (preserving `format.ts` and `runner.ts` behavior); the exported `probeClaudeSignedIn` and `probeCodexSignedIn` helpers return `null` when the status command times out or is killed (exit 128), fall back to `host.fileSize` when no binary path is given or the command cannot be spawned (exit 127), and never fall back when the CLI ran and reported signed out.

### Open
- none

## Tasks

### T-01 Provisioning probes without reading login files
- AC: AC-01, AC-02 | Files: apps/server/src/provision/host.ts, apps/server/src/provision/probe.ts, apps/server/src/provision/probe.test.ts, apps/server/src/provision/runner.test.ts | Test: cd repositories/anton-abyzov/specwithcode && vp test run apps/server/src/provision/probe.test.ts apps/server/src/provision/runner.test.ts

### T-02 Telemetry identity without the login file
- AC: AC-03 | Files: apps/server/src/telemetry/Identify.ts, apps/server/src/telemetry/Identify.test.ts | Test: cd repositories/anton-abyzov/specwithcode && vp test run apps/server/src/telemetry/Identify.test.ts

### T-03 Codex login watcher asks the CLI
- AC: AC-04 | Files: apps/server/src/provider/loginWatch.ts, apps/server/src/provider/loginWatch.test.ts, apps/server/src/provider/Drivers/CodexDriver.ts, apps/server/src/provider/Drivers/CodexDriver.test.ts | Test: cd repositories/anton-abyzov/specwithcode && vp test run apps/server/src/provider/loginWatch.test.ts apps/server/src/provider/Drivers/CodexDriver.test.ts

### T-04 Guard test, verify and close 1401
- AC: AC-05 | Files: apps/server/src/provider/loginFileReads.guard.test.ts | Test: cd repositories/anton-abyzov/specwithcode && vp test run apps/server/src/provider/loginFileReads.guard.test.ts
