# Two Persi accounts on one Mac are safe on the same project folder

## Problem

Persi 1.3.29 shipped the account switcher (2005): each extra account is its own process with its own home, but every account of one OS user reads the same `~/.claude` and `~/.codex` sessions and works in the same project folders. Anton added a second account on m3, pointed it at the folder the first account uses, and asked for this mode "to be working properly" (December 24, 2026). The research in `.specweave/increments/2005-account-switcher/reports/two-accounts-research.md` found ten gaps; this increment fixes eight of them.

Read in code on main (`3bebf263e`), to be proven by a real isolated run in T-01:

- An imported thread keeps the original session id as its native session. The first Claude message sends `--session-id <original>` (`ClaudeAdapterV2.ts:9078-9081`, `:1337-1339`), which the adapter's own comment says fails with "already in use"; after that failure the same server process sends `--resume <original>` and writes into the original session. The first Codex message sends `thread/resume` on the original (`CodexAdapterV2.ts:7761`). Two accounts that imported the same chat, or one account that imported a chat that is a thread in the other, become two writers of one session. 77 of the 88 chats the second account imported are also threads in the first.
- An account process that crashes leaves nothing in the app's trace: its output goes to `ignore` (`DesktopAccounts.ts:324`), the exit signal is dropped (`:334-346`), expected exits are not logged, and the log lines have no span so they never reach `desktop.trace.ndjson`. The crash counter resets each time the account is shown (`AccountHub.ts:571`), so an account that crashes a minute after it opens restarts forever. The hub has no quit-all test.
- A new account shows this Mac as "MacBook Pro": the name, color and icon live in the first account's server settings under its own environment id and are never copied.
- Imported chats the app itself started are titled "Project context (mcp:…", the heading of the context block the app puts before the person's message.
- The machine chip has no Rename.
- Nothing tells a person that a folder they add is already a project of another account on this computer, so both accounts commit in one checkout.
- Every agent of one tool on one Mac claims SpecWeave tasks as `claude@<host>`, so two threads (of one account or two) can take the same task.
- Release cleanup and the umbrella rule "check no thread is bound" read only one account's data, so a worktree bound only in another account could be removed.

## Scope

In: the first message in an imported Claude or Codex thread forks the session; account process logs, a capped stderr file, a crash-loop stop and a hub quit-all test; this Mac's name, color and icon copied once to a new account, with no two rows of one name; imported titles; Rename in the machine chip; a notice when another account on this computer uses the folder; a per-thread claim name in SpecWeave and the app; release cleanup and the umbrella `AGENTS.md` rule across accounts.

Out: sharing one project's threads, memory or coordinator between two accounts; a worker limit across accounts (row 6); the Full Disk Access crash ([PR 1979](https://github.com/anton-abyzov/persi/pull/1979), thread `mcp:3a348c82-3356-4b8a-8eda-4c5edc6b8788`); hiding the context block inside imported message bubbles; skipping sessions the other account's app started at import; moving threads already imported into worktrees.

## Acceptance Criteria

- [ ] AC-01: Each account continues an imported chat in its own session. The same isolated test must show the original behavior and prove that first sends, subsequent sends and retries on the fixed build leave the original bytes untouched.
- [ ] AC-05: The trace records every account start and exit. Size-limited stderr files and the crash trace protect private values.
- [ ] AC-07: A crashing child stops after three unexpected exits in ten minutes. Quitting from a child stops all accounts without relaunching any.
- [ ] AC-09: A new account inherits this Mac’s appearance once. Each account stays identifiable and the machine chip offers Rename.
- [ ] AC-11: Imported titles use the first real message. Startup repairs generated headings and preserves manual renames.
- [ ] AC-13: Both accounts learn when they share a folder and can save a choice to use worktrees or keep sharing.
- [ ] AC-14: The app and SpecWeave give each thread its own claim identity and preserve access to legacy claims.
- [ ] AC-16: Release cleanup checks every account and preserves worktrees when an account cannot be read. The umbrella rules require the same check.

### Required checks by outcome

Each outcome requires every check listed for it. The original check IDs remain here so earlier evidence and review comments still identify the same checks.

| Original check | Outcome | Required observation |
|---|---|---|
| `AC-01` | `AC-01` | A report records a real isolated run (private homes, scratch repository, throwaway sessions, the real `claude` and `codex` programs against local stand-in model servers) of the first message in an imported Claude and Codex thread from two homes on the build before the fix: what was sent, the exact error text, and whether the original transcript changed. |
| `AC-02` | `AC-01` | The first message in an imported Claude or Codex thread starts a fork. The original transcript is byte-identical after first messages from two homes, each home continues its own fork, and the second message continues that fork. This holds whether or not the session is live or is a thread in another account. |
| `AC-03` | `AC-01` | A retry after a failed first message never continues the original: it resumes the fork when one exists and forks again when none does. When the fork cannot be made the thread starts a fresh session with a summary of the imported history. Threads imported before this release behave the same. |
| `AC-04` | `AC-01` | The same run as AC-01 on the fixed build shows AC-02 and AC-03 with the real programs. |
| `AC-05` | `AC-05` | Every account process start and exit reaches `desktop.trace.ndjson` with account id, pid, exit code, signal, uptime and whether the exit was asked for; no path, environment value or token is logged. |
| `AC-06` | `AC-05` | Each account process's error output is kept in `logs/account-<id>.stderr.log`, at most 1 MB with 2 older files, with home paths and token-shaped text redacted; the end of it is attached to the trace line of an unexpected exit. |
| `AC-07` | `AC-07` | An account whose process ends unexpectedly 3 times in 10 minutes is not started again until the person chooses it or the app restarts; being shown no longer clears the count; the menu says the account stopped. A relaunch loop is bounded too. |
| `AC-08` | `AC-07` | A test shows a quit request from an account process quits the hub, which stops every account process and starts none again. |
| `AC-09` | `AC-09` | A new account starts with this Mac's name, color and icon from the account it was added to, once; a name the person set in the new account is never overwritten. |
| `AC-10` | `AC-09` | On this computer the machine list never shows two rows with one name for the same Mac in two accounts: the other account's row carries the account's label, and it is never offered for removal as an "old record". |
| `AC-11` | `AC-11` | An imported chat is titled by the person's first real message: the app's project context block, sender notes and decision notes are not the title, and a message that is only injected content is skipped. Threads already titled "Project context (…" are repaired at start unless a person renamed them. |
| `AC-12` | `AC-09` | The machine chip menu has "Rename…" that opens the same dialog as Settings > Machines for the machine shown, also when the project has one machine. |
| `AC-13` | `AC-13` | When another Persi account on this computer has a project in or around the folder, the project shows a notice once with "Use worktrees for this project" and "Keep sharing the folder"; either choice is saved and the notice does not return. The first account sees it too. Accounts publish their folders within a minute of a second account appearing and after a project is added. |
| `AC-14` | `AC-14` | SpecWeave builds the claim name as `<tool>@<host>#<scope>` when `SPECWEAVE_AGENT_SCOPE` is set, so two scoped agents cannot hold one task. Old names stay readable; a scoped agent can release a hold under its own unscoped machine name, and the fold is unchanged so every SpecWeave version reads the ledger the same way. |
| `AC-15` | `AC-14` | The app sets `SPECWEAVE_AGENT_SCOPE` to the thread for every agent it starts and for its own ledger tools, and never lets one thread inherit another's. |
| `AC-16` | `AC-16` | `release.sh cleanup` reads every account's home, keeps a worktree bound in any account, and keeps an account's worktree when that account's data cannot be read. The umbrella `AGENTS.md` rule says so. The self-test covers it. |

## Approach

1. **Proof first (T-01).** A harness outside the repository starts two real servers with private homes that share a private Claude and Codex home, imports throwaway sessions of a scratch repository, and sends first messages. The real `claude` and `codex` programs talk to local stand-in model servers, so nothing is signed in, nothing is spent and no live session is read. The same script runs again on the fixed build (T-03).
2. **Fork at the first message (T-02).** The decision sits in `ProviderTurnStartService`, before the resume, and is derived from what is already stored, so threads imported by 1.3.29 are covered: thread id `import:<instance>:<id>`, `historyOrigin: "v1_import"`, and a native session id that is still that `<id>`. The new native session is written to the provider thread before the turn starts (the existing `writeIfRunCurrent`), so a retry sees it.
   - Codex: `session.forkThread` (existing `thread/fork`, at head). A failed fork falls into the existing fresh-session fallback.
   - Claude: the program forks in its own home: `--resume <original> --fork-session --session-id <new id>`, with the original kept in `nativeMetadata.forkSourceNativeId`. The adapter resumes the new id once its transcript exists or a turn was accepted, and forks again otherwise. The original id is never sent without the fork flag. If T-01 shows the program refuses that combination, the fallback is the SDK's `forkSession()` plus "resume when the transcript exists".
3. **Crash visibility (T-04).** `AccountProcess.onExit` carries the signal; every start and exit is logged inside a span; `stdio` pipes stderr into a `RotatingFileSink` through `redactDiagnosticText`; `AccountHub` keeps crash times in a 10-minute window, publishes `stopped: "crashed"`, and clears it only on the person's switch.
4. **Machine identity (T-05).** The hub writes `machine-identity-seed.json` (flag `wx`) into the new account's state folder from the source account's settings; the account's server applies it through `updateSettings` only when its own entry is missing or automatic, then leaves a marker. The hub publishes each account's environment id; the web adds the account label to a sibling's name on a clash and keeps siblings out of "old record".
5. **Titles (T-06)** in `AgentSessionPrompt.ts`: strip the app's context lead up to its `Current user message:` marker and its one-line `[Persi: …]` notes; `isHarnessMarkupTitle` flags the heading so the existing start-up repair renames old threads. Shared cases go to `threadList.cases.json` and the iPhone mirror.
6. **Chip rename (T-07):** `onRename` in `OrchestratorSwitcher`, the dialog mounted by `ProjectOrchestratorSwitcher`. No new phrase.
7. **Folder notice (T-08).** No new file: 2005's `accounts/live-paths/<id>.json` already lists each home's project roots. A per-home reader answers "which other homes have a project in or around this folder"; `ProjectFolderCheck` gains optional `otherAccounts { using, unknown }`; the publisher also runs when the set of homes changes and after project changes. The notice saves the project's `defaultThreadEnvMode` (`worktree` or `local`), which is also what stops it from returning.
8. **Claim names (T-09, T-10).** SpecWeave: opt-in `SPECWEAVE_AGENT_SCOPE`, `holdRelation` (`self`, `legacy`, `other`), release of a legacy hold written under the holder's own name, clearer refusals; `foldLedger` untouched. Own pull request to `develop`. The app sets the variable in `specweaveAgentEnvironment` and strips an inherited one; safe in either order because an older SpecWeave ignores it.
9. **Cleanup (T-11).** `studio_homes` and `managed_home` in `scripts/release/release.sh` learn `accounts/<id>`; `worktree owners` runs per home.

Rejected: a "is the session live now" check before resuming (a session idle now can be continued by the other account a minute later); forking at import (88 copies nobody asked for); a new cross-account file for folders (live-paths has them); changing the ledger fold (old and new SpecWeave would read one ledger differently).

Risks: each account forks its own copy, so the two continuations diverge by design, and a fork is a new session file the other account can import later (it forks again, so the original stays safe). A fork copies the transcript. Stderr may carry text the redaction misses; the file stays local and is in no upload.

## Decisions

### Asked
- D-01 Make two accounts on one folder work properly, autonomously → yes (Anton, December 24, 2026).

### Defaulted (change any before sw-do)
- D-02 The fork happens at the first message, not at import → yes (reversible).
- D-03 A new account copies the machine name, color and icon from the account it was added to; the color may equal the first account's → yes.
- D-04 The notice offers worktrees and does not turn them on by itself → yes.
- D-05 The claim scope is the Persi thread id → yes.
- D-06 Imported message bubbles keep their raw text → yes, a later increment.

### Open
- none

## Tasks

### T-01 Real isolated run of the first message on the build before the fix
- AC: AC-01 | Files: .specweave/increments/2018-two-accounts-one-folder/reports | Test: test -s .specweave/increments/2018-two-accounts-one-folder/reports/import-first-message-before.md

### T-02 First message in an imported thread forks
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2, repositories/anton-abyzov/specwithcode/apps/server/src/project/AgentSessionImporter.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/AgentSessionImporter.integration.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts apps/server/src/project/AgentSessionImporter.integration.test.ts

### T-03 The same run on the fixed build
- AC: AC-01 | Files: .specweave/increments/2018-two-accounts-one-folder/reports | Test: test -s .specweave/increments/2018-two-accounts-one-folder/reports/import-first-message-after.md

### T-04 Account process logs, stderr file, crash-loop stop and quit-all test
- AC: AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/accounts, repositories/anton-abyzov/specwithcode/packages/contracts/src/desktopAccounts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/account, repositories/anton-abyzov/specwithcode/apps/web/src/i18n | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/accounts apps/web/src/components/account apps/web/src/i18n/i18n.test.ts

### T-05 This Mac's name, color and icon for a new account
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/accounts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/desktopAccounts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio, repositories/anton-abyzov/specwithcode/apps/web/src/cloud, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/accounts apps/server/src/fleet/MachineIdentitySeed.test.ts apps/web/src/studio/machineNickname.test.ts apps/web/src/components/settings/machinesSettings.logic.test.ts

### T-06 Imported chats are titled by the person's first message
- AC: AC-11 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project, repositories/anton-abyzov/specwithcode/packages/shared/src/threadList.cases.json, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/ThreadTitle.swift | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/AgentSessionPrompt.test.ts apps/server/src/project/AgentSessionScanner.test.ts apps/server/src/project/ImportedThreadTitleRepair.test.ts apps/web/src/studio/threadListCases.test.ts

### T-07 Rename in the machine chip
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/OrchestratorSwitcher.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/OrchestratorSwitcher.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/OrchestratorSwitcher.test.tsx

### T-08 Notice when another account uses the folder
- AC: AC-13 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/accountLivePaths.ts, repositories/anton-abyzov/specwithcode/apps/server/src/accountLivePublisher.ts, repositories/anton-abyzov/specwithcode/apps/server/src/storageCleanup.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project, repositories/anton-abyzov/specwithcode/packages/contracts/src/project.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectDefaultsSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n, repositories/anton-abyzov/specwithcode/docs/user/share-a-computer.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/accountLivePaths.test.ts apps/server/src/accountLivePublisher.test.ts apps/server/src/project/ProjectFolderChange.test.ts apps/web/src/components/studio/SharedFolderNotice.test.tsx apps/web/src/i18n/i18n.test.ts

### T-09 Per-thread claim names in SpecWeave
- AC: AC-14 | Files: repositories/anton-abyzov/specweave/src/core/tasks, repositories/anton-abyzov/specweave/src/cli/commands/task.ts, repositories/anton-abyzov/specweave/src/core/session/pickup.ts, repositories/anton-abyzov/specweave/src/core/increment/reopen.ts, repositories/anton-abyzov/specweave/tests/unit, repositories/anton-abyzov/specweave/skills, repositories/anton-abyzov/specweave/plugins | Test: cd repositories/anton-abyzov/specweave && npx vitest run tests/unit/core/tasks tests/unit/cli/commands/task-newcomer.test.ts tests/unit/core/session/pickup.test.ts

### T-10 The app gives each thread its claim scope
- AC: AC-14 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/specweave | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/RuntimeInstructions.test.ts apps/server/src/mcp/toolkits/specweave/identity.test.ts apps/server/src/mcp/toolkits/specweave/ledgerHandlers.test.ts apps/server/src/provider/providerSpawnSites.test.ts

### T-11 Release cleanup and the folder rule read every account
- AC: AC-16 | Files: scripts/release/release.sh, scripts/release/release-self-test.sh, AGENTS.md | Test: bash scripts/release/release-self-test.sh

### T-12 SpecWeave release that carries the claim scope
- AC: AC-14 | Files: .specweave/increments/2018-two-accounts-one-folder/reports | Test: test "$(npm view specweave version)" != "3.2.12" && npx -y specweave@latest task whoami 2>/dev/null; SPECWEAVE_AGENT_SCOPE=abc npx -y specweave@latest task whoami | grep -q '#abc'
