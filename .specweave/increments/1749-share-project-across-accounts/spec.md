# Share one project with another Connect account without sharing the machine

## Problem

Anton, December 9, 2026: "I have a project, and I want to share this project with another user account, for example, with my daughter Anna. [...] Maybe we're not going to use the whole machine so that she could control my machine, right? But probably we're going to just share the project so she could either copy or clone, or whatever is needed to do it right." His example is the cybersecurity project on his machine.

Today there is no way to do this. Evidence (specwithcode `origin/main` `99a32f4a1`, December 9, 2026):

- **Every cross-machine project path assumes one owner.** Add to machine refuses work that came from another machine (`apps/server/src/mcp/toolkits/project/addToMachine.ts:152-155`) and always links the copy; linked copies merge memory both ways (`apps/server/src/project/LinkedMemorySync.ts:40-45`). On the receiving machine, clone, create, folder receive and link accept each refuse unless the caller's grant covers all of that machine's projects (`apps/server/src/mcp/toolkits/project/handlers.ts:1352,1580,1603,1630`). So pushing one project into Anna's machine would need her to give Anton's machine reach over all her projects.
- **Another account cannot be a client of his machine, by design.** A machine mints a Connect session only when the proof's `sub` is its linked account (`apps/server/src/cloud/CloudLink.ts:1892`). Increment 1736 (decision A, December 9, 2026) keeps one instance per Connect account and rejects a guest seat: hiding rows inside one instance stops no terminal, agent or file read.
- **The only cross-account path hands over the whole machine.** A join line gives the redeemer every standard scope plus `access:write`, `fleet:update` and `fleet:skills` (`apps/server/src/fleet/fleetRedemption.ts:24-29`), and the redeem checks no account.
- **A plain folder copy leaks.** Its default selection sends the repository, tracked, untracked and ignored data (`apps/server/src/fleet/folderTransfer/classify.ts:26-31`). The content check reads only the first 64 KB of at most 2,000 untracked files and never a tracked file (`apps/server/src/handoff/snapshotSecrets.ts:3-8`). `.mcp.json` and `.claude/settings.local.json` are not on the secret path list (`apps/server/src/workspace/WorkspaceSensitivePaths.ts:415`).
- **A project is more than its folder.** The app's project memory lives in its database, so Git does not carry it. Goal and instructions live in the project record. Threads live in the database and are never redacted. Connections keep their values in the machine's secret store.
- **A provider reads a project's own settings and hooks by itself.** Claude threads start with `settingSources: ["user", "project", "local"]` unless `noShell` is set (`apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts:1347`), so a tracked `.claude/settings.json` hook in a received folder would run in her first thread.
- **The relay stores no files.** Its bindings are a database, queues, DNS and tunnels (`infra/relay/src/worker.ts:183-211`).
- **No principal exists for another person.** Principals are `device` or `coordinator` (`packages/contracts/src/auth.ts:405-408`).

Design, options compared, diagrams and the phase 2 design: `reports/project-share-design.md`.

## Scope

In (phase 1, no auth change):
- A share package: an owner-approved, frozen, filtered and checked copy of one project, signed with a key made for that share.
- "Share project…" writes the package to a file. "Import shared project" on the other person's machine creates her own independent project from it.
- Updates from the owner and changes sent back by her travel as further packages, or through Git when she has access to the repository.
- A trust step on the receiving side, a Sharing list and a guide.

Out:
- Shares bound to the other person's Connect account (invite code, approval, pull, update notice, revoke). This is phase 2, an auth change. It is designed in the report and becomes its own increment once Anton answers D-01.
- Any session, seat, role or read access for another account on the owner's machine (1736 decision A, 1296 guest session).
- Linking the two copies, live two-way sync, shared threads or a shared coordinator.
- Thread history, transcripts and attachments in a package.
- Hosted storage for packages (D-10).
- Managing repository collaborators on GitHub or another host from the app.
- The controlled machine role (1388), joining machines across accounts (1296), anonymous artifact share links and their viewer (1747), Team plans and seats (0897), mobile apps.
- Personal assistant projects. They are never shared.

## Acceptance Criteria

Export

- [ ] AC-01: "Share project…" opens a review that lists what will travel, by category and by file: project title, icon, goal and instructions; each repository (a choice per repository); increments; agent instruction files (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`); app memory; connection names. `.specweave/` falls into three groups. On by default: `increments/` (without `_abandoned`) and `docs/`. Offered file by file, unticked: `reports/` and `artifacts/`, tracked or ignored, and the AC-04 paths. Always left behind and listed as such: everything else (state, logs, metrics, backups, scratch, handoffs, tmp, cards, `_abandoned`, `design/`, `project/hub.json`). From the project record only title, icon, goal and instructions travel; every other workspace setting stays. The owner sees the file count and size and must confirm before anything is written. A personal assistant project has no such action and the server refuses it. A project folder with no Git repository is shared through the same categories and checks, file by file. A project with no folder shares only its title, icon, goal, instructions and ticked memory.
- [ ] AC-02: Repository content is built from the raw blobs of the one commit shown in the review, with no Git attributes, filters, `export-subst` or replace objects applied. Untracked and rebuildable files, `.git/config`, hooks, stashes, worktrees, other branches, tags and notes never travel. Symbolic links and submodules are not carried and are listed as left behind. A path whose attributes name a filter (git-crypt, transcrypt, LFS) is listed and left out unless the owner ticks it. Default is the files of that commit with no history.
- [ ] AC-03: "Include history" is a separate choice. It sends one ref at the reviewed commit, runs the path rules and the content check over every tree and every commit and tag message it would send, and shows the distinct author names and addresses in the review. A hit, or a symbolic link or submodule entry in any tree of that history, blocks history mode and offers "send without history". A repository with a remote can travel by reference instead (an https or scp-style URL with no user part, and the commit): the review then states that the other person needs her own access on the host and that everything tracked there, history included, is hers to read once she has it.
- [ ] AC-04: Unticked by default and offered one by one, with a warning that notes can say where credentials are kept without holding one: app memory files, `.specweave/memory/**`, `.specweave/skill-memories/**` and `.specweave/reports/threads/**`. Memory files marked local-only or flagged by the memory secret scan are not offered.
- [ ] AC-05: Never in a package, whatever is ticked: the secret store, provider sign-ins, settings and per-project overrides, project scripts kept in the project record, Google account bindings, connection values, files matching the secret path rules or the project's own `secretFiles`, `.env*`, agent and editor config that can run code or hold values (`.claude/**`, `.codex/**`, `.cursor/**`, `.gemini/**`, `.agents/**`, any `mcp.json` or `.mcp.json`, `opencode.json*`, `.vscode/**`, `specweave-studio.json`), `*.har`, packet captures, shell history files, `.specweave/state/**`, `.specweave/logs/**`, `.specweave/metrics/**`, thread history, attachments, routines, grants, link members and other projects. The manifest and every other field the app writes hold no absolute path, environment id, machine name or account id of the owner.
- [ ] AC-06: Everything that travels is checked in full on the exact bytes written into the package: every file, the title, goal and instructions, ticked memory, and commit messages when history is sent. The patterns are the union of the app's three secret pattern sets plus URLs with a password, JWTs, webhook URLs and further token formats. A hit shows the place, line number and kind, never the value, and blocks the export until the owner removes that item or confirms that one hit. A file that cannot be checked as text (images, audio, video, PDF, archives, office files, other binaries) or cannot be read is unticked by default and listed by name as "not checked". The result says what was checked and never claims the package holds no secret.
- [ ] AC-07: The review also reports, without blocking, where tracked text names the owner's home folder, OS user, host name, machine names or Git addresses, and states that tracked files travel as written.
- [ ] AC-08: The package is one file with a manifest (format version, a random 128-bit share id, version number, the owner's chosen display label, the source commit of each repository, a SHA-256 per entry), signed with a key made for that share and never a device or fleet key. A passphrase is optional. A test plants one secret per pattern family in a tracked file, in memory, in history, in a commit message, in goal text, in `.mcp.json`, in `.claude/settings.local.json`, in a `secretFiles` path, in a `.gitmodules` URL, behind a git-crypt style filter and in a zipped report, plus an `export-subst` file; with no confirmations, every planted item is blocked, absent or listed as not checked. A second case confirms one hit and exactly that item travels.

Import

- [ ] AC-09: "Import shared project" verifies the signature and every hash, shows who it says it is from (the label, marked "not verified"), what it contains and its size, and asks for a folder. It refuses: an existing non-empty folder; entries outside the target; symbolic links, hard links, special files and submodule entries, also inside a history bundle; any path segment that is or folds to `.git`; device names; two entries that collide on the target volume; more than 20,000 files or 512 MB after unpacking, counted while unpacking and before anything is written past the limit; an unknown format version. The import shows the share key's fingerprint, which the sender can read out, and pins it for later versions. The importer creates each repository itself with a fresh config and hooks off. A snapshot becomes one first commit that records the source commit; a history bundle is verified and unpacked as its single ref, whose tip is recorded as the base for updates. A folder that had no Git repository gets a repository on her side too, so updates work the same way for every project. The result is her own project with a new id, linked to nothing, and a key pair of her own for this share.
- [ ] AC-10: A received project is untrusted until she confirms "Trust this project". Before that the app starts no thread or terminal in it, runs no script, worktree setup or submodule step, reads no `specweave-studio.json`, connection config, agent config or project skills from its folder, delivers none of its goal, instructions or knowledge into any context, installs none of its pages as apps and keeps its files out of the knowledge index. The trust review shows the received goal, instructions, memory and agent instruction files in full and lists every hook, script and agent config file found in the folder, which matters for a repository she cloned by reference. A test plants a `.claude/settings.json` hook and a `.mcp.json` server in an untrusted project and a `.agents/skills` skill in an untrusted project, and no provider adapter, skill scan, connection discovery or context delivery loads them. The project starts with the personal assistant kept out.

Updates and returns

- [ ] AC-11: A later version of the same share (same share id, same signing key, higher version) imports as an update. Repository content arrives, in each repository the share includes, as a commit on `swc/shared/<shareId>/v<N>` whose parent is the commit she received for the previous version, so she merges it without special flags, and her branches never move. A share with no folder updates only goal, instructions and memory. A package with the same share id and another key is refused.
- [ ] AC-12: Memory in an update merges against the bytes last received, kept per share in her data folder. A file missing from the new version never deletes hers. A file with no base, and every index or core memory file, arrives as a proposal. A clash leaves her file unchanged and writes the incoming text beside it. Goal and instructions show a diff she accepts or declines.
- [ ] AC-13: She can send changes back as a return package made with the same selection and checks, signed with her key for the share and naming the version it is based on. On the owner's machine the first return from a key asks him to confirm three words with her; later returns must use that key. A return for an unknown share id or key is not imported.
- [ ] AC-14: A return is only a proposal on the owner's machine: in each Git repository of the share, a commit on `swc/from-share/<shareId>/r<N>` parented on his own source commit (refused when he no longer has it), and memory files as proposals beside his own. For a folder of his that has no Git repository, the returned files are kept in the app's data folder and shown as a file diff he applies or discards. A share with no folder returns only goal, instructions and memory proposals. He reviews it as a diff without a checkout; the review lists changes to hooks, scripts and agent or editor config first. The app starts no thread or worktree on such a ref and runs no setup for it until he accepts. Nothing merges or reaches a thread's context before that.
- [ ] AC-15: Every export, import, update and return is in a Sharing list with the label, what was included, the version and date. The list says plainly that a copy already given cannot be taken back, and links to 1747's artifact link list on `/gallery`.

Both sides

- [ ] AC-16: A guide, "Share a project with someone", covers both sides, what travels, what never does, what the app cannot control (a host's repository access, a copy already given, text that names his machine) and how to stop. It shows no real email address or account id.
- [ ] AC-17: New strings are in every catalog, no file passes 1,500 lines, team rules that place a hold refuse an export, and the app's CI checks pass.

## Approach

**Model.** A share is a copy, never access. The owner's machine freezes a filtered package and the other person's machine builds her own project from it, under her own account, sign-ins and subscription. The two copies are never linked. Each direction is a version the receiver chooses to apply.

**Options compared** (detail in the report):

| Option | Auth change | Verdict |
|---|---|---|
| A. Copy by file (this increment) | None | Build first |
| B. Git clone of a shared repository | None in the app | Inside A as "repository by reference": the app cannot filter tracked files or history, and Git carries no app memory, goal or instructions |
| C. Account-bound share, pull of frozen versions (phase 2) | Yes: relay record, one narrow route | Recommended after A, as its own increment |
| D. Live sync, linked copies across accounts | Yes, large | Rejected: linking merges memory both ways under same-owner trust |
| E. Shared or read-only role on the owner's machine | Yes, largest | Rejected by 1736 |
| F. Hosted package storage | Yes, plus new spend | Not proposed (D-10) |

**Files, in order** (all under `repositories/anton-abyzov/specwithcode/`):

1. `packages/contracts/src/projectShare.ts` and `projectShareRpc.ts`: manifest, categories, review, import and return results; the RPC group, merged in `packages/contracts/src/rpc.ts` with one line and exported from `packages/contracts/src/index.ts`.
2. `apps/server/src/project/share/`: `shareSelection.ts` (categories and path rules; reuses `isSecretLikeProjectPath`, `isUntrackedSecretConfigPath`, the project's `secretFiles`, `localOnlyMemorySet`), `shareContentCheck.ts` and `sharePatterns.ts`, `shareGit.ts` (`git ls-tree` and `cat-file` of one commit with `GIT_NO_REPLACE_OBJECTS`, as `apps/server/src/fleet/handoffGit.ts:162` does; a single-ref bundle for history), `sharePackage.ts`, `shareImport.ts` (reuses `fleet/folderTransfer/paths.ts` and `safeGitConfig.ts`), `shareUpdate.ts`, `shareMemoryUpdate.ts`, `shareReturn.ts`, `shareTrust.ts`.
3. The trust gate. The main gate refuses thread creation and turn start for an untrusted project where the project is known, before any adapter runs: `orchestration-v2/Orchestrator.ts`, `ThreadLaunchService.ts` (which also runs worktree setup and setup scripts) and `ProviderTurnStartService.ts`. The adapters themselves do not know the project, so the gate cannot live there (Claude reads project settings unless `noShell`, `ClaudeAdapterV2.ts:1347`; Cursor always does, `CursorAdapterV2.ts:320-344`). The other readers are gated one by one: terminal open (`terminal/Manager.ts`), `ProjectSetupScriptRunner.ts`, `mcp/WorktreeMcpService.ts`, instruction file reads in `git/GitManager.ts`, `StudioProjectFileLoader.ts`, `ProjectSkillsService.ts` and the skill scan in `provider/ProviderRegistry.ts`, native connection discovery, `ProjectContextDelivery.ts` and the snapshots in `ProjectWorkspaceService.ts`, the knowledge sources and memory index (`knowledge/ProjectKnowledge.ts`), and artifact app install (desktop `artifactApps/ArtifactAppInstaller.ts`, web `InstallAsAppButton.tsx`). The same launch gate refuses a thread or worktree on a `swc/from-share/` ref.
4. A create-only migration, numbered at implementation time (082 or later; 1747 takes 081), registered in `apps/server/src/persistence/Migrations.ts`. Frozen packages and base stores live under the data folder, not the project folder and not attachments.
5. RPC handlers, added to `RpcAuthorization.ts`, `observability/RpcInstrumentation.ts` and `apps/server/src/server.ts` with one line each.
6. Web: `apps/web/src/components/project-share/`, mounted from the project menu, the sidebar and Settings, and strings in `apps/web/src/i18n/phrases/projectShare/`, added to each of the eight locale files in `apps/web/src/i18n/phrases/`.
7. `docs/user/share-a-project.md`.

**Key decisions.**
- The check runs on the bytes that ship. Building from raw blobs keeps Git filters from decrypting or fetching anything and keeps `export-subst` from writing addresses into files.
- Agent and editor config never travels, so a package cannot bring a hook or a server definition. Agent instruction files do travel, visibly: without them the project is not the project. This differs from 1388 AC-09, which leaves instruction files and `.specweave/` out because its recipient is a machine that runs the owner's work.
- An untrusted project gets no thread at all. One gate at thread start is simpler to prove than a separate switch per provider, and it also covers a repository she cloned by reference.
- A return package is untrusted on the owner's side in the same way, held to a ref that nothing runs on.
- Stopping means no further versions. A copy cannot be recalled, and the app says so.

**Seams with other increments.**
- 1736: unchanged. On one computer, each person has her own OS user and instance; a share moves the project between the two instances as between two computers.
- 1747 (confirmed with its thread, December 9, 2026): owns anonymous bearer links for one frozen artifact, its own table (migration 081) and routes, and the untrusted page policy. 1749 owns shares of a whole project. No shared table or route. Pages inside a received project use 1747's untrusted policy once it merges. 1747's snapshots live in the app home, so a package never carries them.
- 1388 (paused): its export differs (see Key decisions). With D-01 answered A, 1749 supersedes 1388 AC-09: when 1388 resumes it reuses `project/share/` with its own denylist as a preset. 1388 itself stays paused.
- 1296 (paused): nothing from it is on main. Phase 2 would build the code and attestation module in a general form that 1296 reuses, with the three words derived from the code and both key thumbprints as 1296 plans.

**Risks.**
- A secret in a form no pattern knows travels if the owner ticks its file, and files that cannot be read as text are not checked at all. The review shows every file and the result never claims a clean package.
- Tracked text (ledgers, reports) names the owner's machine, user and folders, and travels as written.
- Repository by reference depends on the host: the app cannot see or end her access there, and a clone brings every tracked file, agent config included. The trust gate covers that case.
- A phase 1 package names its sender only by a label and a key fingerprint; a package swapped in transit is caught only if she compares the fingerprint with him. The importer treats every package as hostile input.
- `packages/contracts/src/rpc.ts` (2,731 lines), `apps/server/src/server.ts` (1,852), `ProjectLink.ts` and `LinkedPeerSync.ts` are at or past the line limit; all new logic goes in new files.

## Decisions

### Asked
- D-01 Which sharing model to build → A: copy by file now (this increment), then account-bound shares through Connect as the next increment (user, decision card, December 9, 2026). Offered: A (recommended), B copy by file only, C live linked project across accounts, D do not build. A also accepts for phase 2 that keys stay the credential and the relay attests identity only, that the owner's machine answers one narrow inbound route and must be on for her to pull, and that changes she sends back stay manual (file or Git) until a later step. Phase 2 is still an auth change: its own increment, its own review and a run on two real accounts before release.

### Defaulted (change any before sw-do)
- D-02 Memory and thread reports → opt-in per file, none ticked.
- D-03 Repository content → files of one commit with no history; history and "by reference" are choices.
- D-04 1388 → stays paused; its AC-09 is superseded by 1749 (D-01 is A).
- D-05 Threads → never in a package.
- D-06 Package passphrase → optional, off by default.
- D-07 Agent instruction files travel and are shown; agent and editor config never travels.
- D-08 An untrusted received project starts no thread.
- D-09 1747 seam → separate tables and routes; migration 082 or later.
- D-10 Hosted package storage → not built. It would put package bytes at the relay and need new spend; revisit only if delivery while the owner's machine is off is wanted.
- D-11 This increment is phase 1 only. Phase 2 becomes its own increment after D-01, with the design in the report as its starting point.

### Open
- none

## Tasks

### T-01 Owner decision on the sharing model
- AC: AC-01 | Files: .specweave/increments/1749-share-project-across-accounts/spec.md | Test: awk '/^### Asked/{f=1;next}/^### /{f=0} f && /^- D-01 .*\(user\)/{ok=1} END{exit !ok}' .specweave/increments/1749-share-project-across-accounts/spec.md

### T-02 Contracts, selection, patterns and content check
- AC: AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/projectShare.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/index.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareSelection.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/sharePatterns.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareContentCheck.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareSelection.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareContentCheck.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/share/shareSelection.test.ts apps/server/src/project/share/shareContentCheck.test.ts

### T-03 Git content, package, signing and the planted-secret test
- AC: AC-02, AC-03, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareGit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/sharePackage.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareGit.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/sharePackage.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/plantedSecrets.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/share/shareGit.test.ts apps/server/src/project/share/sharePackage.test.ts apps/server/src/project/share/plantedSecrets.test.ts

### T-04 Import and its refusals
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareImport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareImport.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/hostilePackage.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/share/shareImport.test.ts apps/server/src/project/share/hostilePackage.test.ts

### T-05 Trust gate at every place that runs project content, and no launch on a return ref
- AC: AC-10, AC-14 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareTrust.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareTrust.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/untrustedLaunch.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadLaunchService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderTurnStartService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/terminal/Manager.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectSetupScriptRunner.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/WorktreeMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/git/GitManager.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ProviderRegistry.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/knowledge/ProjectKnowledge.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/artifactApps/ArtifactAppInstaller.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactApps/InstallAsAppButton.tsx, repositories/anton-abyzov/specwithcode/apps/server/src/project/connections/NativeConnectionDiscovery.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/knowledge/knowledgeSources.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/StudioProjectFileLoader.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectSkillsService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextDelivery.ts, repositories/anton-abyzov/specwithcode/apps/server/src/vcs | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/share/shareTrust.test.ts apps/server/src/project/share/untrustedLaunch.test.ts

### T-06 Updates, memory merge and return packages
- AC: AC-11, AC-12, AC-13, AC-14 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareUpdate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareMemoryUpdate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareReturn.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareUpdate.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareMemoryUpdate.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareReturn.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/share/shareUpdate.test.ts apps/server/src/project/share/shareMemoryUpdate.test.ts apps/server/src/project/share/shareReturn.test.ts

### T-07 Store, RPC and Sharing list data
- AC: AC-01, AC-15, AC-17 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/ShareStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareRpc.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/ShareStore.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/projectShareRpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/rpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/share/ShareStore.test.ts apps/server/src/project/share/shareRpc.test.ts apps/server/src/auth

### T-08 Web: review, import, trust, return review and Sharing list
- AC: AC-01, AC-09, AC-10, AC-14, AC-15 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/project-share, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings, repositories/anton-abyzov/specwithcode/apps/web/tests/project-share/vite.config.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/project-share/index.html, repositories/anton-abyzov/specwithcode/apps/web/tests/project-share/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-share/mocks.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-share/fixture.css, repositories/anton-abyzov/specwithcode/apps/web/tests/project-share/verify.mjs | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp build --config apps/web/tests/project-share/vite.config.ts && node apps/web/tests/project-share/verify.mjs "$PWD/.artifacts/project-share"

### T-09 Guide and strings
- AC: AC-16, AC-17 | Files: repositories/anton-abyzov/specwithcode/docs/user/share-a-project.md | Test: cd repositories/anton-abyzov/specwithcode && test -f docs/user/share-a-project.md && ! grep -Eq "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}" docs/user/share-a-project.md && node node_modules/vite-plus/bin/vp test run apps/web/src/i18n/i18n.test.ts

### T-10 Acceptance between two machines
- AC: AC-08, AC-09, AC-10, AC-11, AC-13, AC-17 | Files: .specweave/increments/1749-share-project-across-accounts/reports/acceptance.md | Test: specweave verify 1749-share-project-across-accounts
