# Optional Project Folders and Computer Environments — Design Report

**Increment:** `1643-optional-folder-environments`
**Date:** December 4, 2026
**Status:** Design & research report (no code changes)
**Anchor decision:** `decision_optional_project_folder.md` (December 4, 2026) — a project no longer requires a root folder; it may start with just a name and an environment, and attach folders or repositories later.

---

## Executive Summary

SpecWithCode currently models a project as a **folder first** (`workspaceRoot: TrimmedNonEmptyString` in contracts, `workspace_root TEXT NOT NULL` in SQLite, ~2,473 server references across 369 files and ~1,071 web references across 283 files). Yet the product's actual center of gravity is already **project-scoped**: `goal`, `instructions`, `project_memory`, coordinator and worker threads, routines, and MCP/Google connections live in SQLite and do not need a root directory to function.

Two architectural decisions make this transition clean without weakening security or duplicating fleet infrastructure:

1. **Folderless projects use an app-managed hidden workspace, never `~`.** Unlike Claude Desktop (which falls back to the user's home directory), SpecWithCode enforces `exposesProtectedFolder` (`apps/server/src/project/ProjectEnvironmentPaths.ts:87-115`) to block `~`, `/`, and credential directories (`.ssh`, `.aws`, `.claude`, `.codex`, `.specwithcode`, `Library/Keychains`). A folderless project should store `workspaceRoot: null` (no user folder attached) and run its threads in a private app-managed working directory (`<baseDir>/project-workspaces/<projectId>/`) so agents have a safe `cwd` and artifact/temp space without touching `~` or conflating with the global Scratch project. Attaching a folder or cloning a repository progressively turns on Git, PRs, Board/SpecWeave, worktrees, scripts, file search, and fleet folder copy.
2. **Environments build on the existing Fleet server (Model A) plus an optional BYO-cloud VM lifecycle adapter (Model C).** SpecWithCode already ships headless Linux workers (`specwithcode provision`, systemd user units, cgroup v2 memory guards, and SpecWithCode Connect tunnels). Adding a thin BYO-cloud VM lifecycle layer (Hetzner first, then DigitalOcean/GCP) that creates a VM via cloud-init running the same server and adds `sleep`/`destroy` controls delivers one-click cloud environments with full offline/background execution and zero billing liability. Plain SSH without the app (Model B) should be deferred (or limited to an optional "bootstrap/attach" path) because it breaks background persistence when the laptop closes and requires a second execution/filesystem transport; SpecWithCode-hosted VMs (Model D) should be rejected for now.

---

## 1. Where `workspaceRoot` Is Assumed Today & What Breaks Without It

All paths below are relative to `repositories/anton-abyzov/specwithcode/`.

### Summary Impact Matrix

| Subsystem | Current Assumption (`path:line`) | What Breaks If `workspaceRoot` Is Absent / `null` |
| --- | --- | --- |
| **Contracts & SQLite Schema** | `packages/contracts/src/project.ts:183`, `orchestrationProject.ts:13` (`TrimmedNonEmptyString`); `apps/server/src/persistence/Migrations/005_Projections.ts:11` (`workspace_root TEXT NOT NULL`); `019_ProjectionSnapshotLookupIndexes.ts:8-9` | Schema validation rejects `null`/empty; SQLite `INSERT`/`UPDATE` throws `NOT NULL constraint failed`; `ProjectStore.findActiveByWorkspaceRoot` collides if multiple folderless projects share `""`. |
| **Project Lifecycle & Locking** | `apps/server/src/orchestration-v2/ProjectCommands.ts:99` (`workspaceRoot: string`), `ProjectStore.ts:39,67,128,174,224,308`; `apps/server/src/project/ProjectService.ts:484,539-587,653,729,823-921` | `normalizeWorkspaceRoot` calls `realpath`/stat and fails; `requireWorkspaceAvailable` throws `ProjectConflictError` on duplicate empty roots; `workspaceLocks.withLock(workspaceRoot)` serializes unrelated projects or crashes. |
| **Thread `cwd` & Worktrees** | `apps/server/src/orchestration-v2/ThreadLaunchService.ts:104,123,343-349,541-577,764,795,863-894`; `RuntimePolicy.ts:170,227-228`; `ProviderTurnStartService.ts`, `ProviderSessionManager.ts`, `ProviderFallbackWorker.ts` | Provider CLI spawn has no `cwd`; `teamRulesForFolder(cwd)` cannot resolve; `isInsideFolder(project.workspaceRoot, worktreePath)` fails; `resolveFolderRepository` and `worktree` creation fail when no repo/folder exists. |
| **Board & SpecWeave** | `apps/server/src/project/ThreadIncrementProgress.ts:196-208,237-273,486-560,785-842,929-1068` | `incrementRootFor`, `isSpecweaveProject`, `specweaveState`, and `queryProjectIncrements` call `NodePath.join(workspaceRoot, ".specweave/...")`; without a root, Board has no increments and `specweave create-increment` has nowhere to write. |
| **Git Status, PRs & Enrichment** | `apps/server/src/project/ProjectEnrichmentService.ts:39,59-72,131-144,205-226`; `apps/server/src/pullRequest/PullRequestService.ts:739,791,840-841,972,1086,1311,1558-2396`; `apps/server/src/workspace/automaticPullSafety.ts:15-27` | `git`/`gh` commands spawned with `cwd: project.workspaceRoot` fail; repository identity lookup and favicon detection throw or return empty; auto-pull safety checks fail on invalid path. |
| **File Search, Workspace FS & Assets** | `apps/server/src/workspace/WorkspacePaths.ts:154-213`; `WorkspaceFileSystem.ts:48-108,416-886`; `WorkspaceEntries.ts:486`; `apps/server/src/assets/AssetAccess.ts:381,402,529-720` | Path sandboxing (`resolveWorkspacePath`) cannot anchor relative paths; `@` file picker and workspace search fail; asset/image reads tied to `workspaceRoot` fail. |
| **Documents, Designs & Knowledge** | `apps/server/src/documents/DocumentSession.ts:297,311,1155-1217,1372`; `apps/server/src/design/DesignService.ts:564`; `apps/server/src/project/knowledge/ProjectKnowledge.ts:439-441,795,889,1079`; `knowledgeSources.ts:192-195` | Sheets/Whiteboards/Word/Forms (`.specweave/artifacts/`), project Designs (`.specweave/design/`), and Library/Knowledge indexing all resolve relative to `workspaceRoot`. Without a fallback root, artifacts cannot be saved or indexed. |
| **MCP Tools (`studio-code`)** | `apps/server/src/mcp/toolkits/project/handlers.ts:133-134,308-338,368-376,535,817,858,1227-1402` | `studio_project_create` forces folder creation via `ManagedProjectFolders`; `studio_project_read`, worktree/git status, and SpecWeave handlers assume a non-null `workspaceRoot` string. |
| **Fleet Copy, Linking & Handoff** | `apps/server/src/fleet/MachineHandoff.ts:405,419,602,625,946-1685`; `apps/server/src/fleet/handoffGit.ts:220-226,588-591,721-1135`; `apps/server/src/fleet/folderTransfer/agentCopy.ts:360,426,515-546` | `discoverCopyScopes(current.workspaceRoot)` and `realRoot(input.workspaceRoot)` crash; remote copy and folder transfer assume a single root directory to copy/clone; project matching by Git remote has no remote to match. |
| **Web UI & New Project Dialog** | `apps/web/src/components/studio/ProjectCreationAction.tsx:31-47`; `NewProjectFolderPicker.tsx:30-156`; `CommandPalette.tsx:1152-1230`; `hooks/useNewProject.ts:66-160`; `studio/useProjectFolderHealth.ts:26-108` | `ProjectCreationAction` blocks `kind === "code"` creation unless `hasFolder && !folderProblem`; `CommandPalette` always computes `newProjectDefaultFolder` and runs `useProjectFolderChoice`; `ChatView.tsx` (50 refs), `MessagesTimeline.tsx` (38), `LibraryFileViewer.tsx` (21), `ProjectArtifactShelf.tsx` (20) assume a path string. |

### Subsystem Details

1. **Contracts & Persistence (`packages/contracts`, `apps/server/src/persistence`, `apps/server/src/orchestration-v2/ProjectStore.ts`)**
   - `Project` (`packages/contracts/src/project.ts:183`) and `OrchestrationProjectShell` (`packages/contracts/src/orchestrationProject.ts:13`) both require `workspaceRoot: TrimmedNonEmptyString`.
   - `ProjectEnvironmentSettings` (`packages/contracts/src/projectEnvironment.ts:75-100`) **already** defines `additionalFolders: string[]` (up to 16) and `repositories: ProjectRepository[]` (up to 32, `{ id, url, localPath }`), with `DEFAULT_PROJECT_ENVIRONMENT = { additionalFolders: [], repositories: [] }`.
   - SQLite `projection_projects` (`005_Projections.ts:11`) defines `workspace_root TEXT NOT NULL`, indexed by `idx_projection_projects_workspace_root_deleted_at` (`019_ProjectionSnapshotLookupIndexes.ts:8-9`).
   - `ProjectStore.ts:128,174,236,308` queries active projects by `workspaceRoot` and uses `isScratch(row.workspaceRoot)` to identify the Scratch project.
   - **What already does NOT need `workspaceRoot`:** `project_memory` and `project_memory_revisions` (`059_ProjectWorkspace.ts:6-12`), `goal`, `instructions`, `notifications`, `scripts`, `modelPreferences`, and `logicalProject` identity all live in SQLite keyed by `project_id`.

2. **Project Service & Security Guard (`apps/server/src/project/ProjectService.ts`, `ProjectEnvironmentPaths.ts`, `ManagedProjectFolders.ts`)**
   - `ProjectService.ts:729-733` calls `normalizeWorkspaceRoot` on every `create`, then invalidates `projectEnrichment` for `[workspaceRoot]`. Mutations lock on `workspaceLocks.withLock(workspaceRoot, ...)` (`ProjectService.ts:539-587`), which must switch to locking by `projectId` (plus `workspaceRoot` only when a root folder is present).
   - **Critical security invariant:** `ProjectEnvironmentPaths.ts:17-32,87-115` (`exposesProtectedFolder`) blocks `~`, `/`, and credential folders (`.ssh`, `.aws`, `.claude`, `.codex`, `.specwithcode`, `Library/Keychains`) using `stat` device/inode checks. Any folderless design **must preserve this guard** and never fall back to `~`.

3. **Thread `cwd`, RuntimePolicy & Worktrees (`ThreadLaunchService.ts`, `RuntimePolicy.ts`)**
   - `RuntimePolicy.ts:170` resolves `const cwd = localProject === null ? worktreePath! : localProject.workspaceRoot;`, then runs `teamRulesForFolder(cwd)` (`:178`) and checks `isInsideFolder(threadFolderProject.workspaceRoot, worktreePath)` (`:227-228`).
   - `ThreadLaunchService.ts:343-349,541-577,863-894` uses `project.workspaceRoot` as the default `cwd`, the root for nested-repo discovery (`resolveFolderRepository`), and `projectRoot` for worktree creation.
   - `ProviderTurnStartService.ts`, `ProviderSessionManager.ts`, `ProviderFallbackWorker.ts`, `ThreadTitleRegenerationService.ts`, `PromptSuggestionReactor.ts`, `ThreadSettlementService.ts`, and `ThreadWorkspaceRestore.ts` all fall back to `project.workspaceRoot` when `thread.worktreePath` is `null`.

4. **Board / SpecWeave (`ThreadIncrementProgress.ts`)**
   - `incrementRootFor` (`:196-208`), `isSpecweaveProject` (`:237-273`), `specweaveState` (`:486-560`), and `queryProjectIncrements` (`:785-842`) all inspect `<workspaceRoot>/.specweave/`.
   - Without an attached folder, `specweaveState` should cleanly return `"off"` (with a UI explanation: *"Attach a folder or repository to use Plans & Board"*), and `request_specweave_setup` should prompt the user to attach a folder first instead of failing.

5. **Git, PRs, File Search, Artifacts & Knowledge**
   - `PullRequestService.ts` and `ProjectEnrichmentService.ts` assume `workspaceRoot` is a valid directory for `git`/`gh` commands and favicon lookups.
   - `DocumentSession.ts:1155-1217` (Sheets, Whiteboards, Word, Forms) and `DesignService.ts:564` (Designs) currently store files under `<workspaceRoot>/.specweave/artifacts/` and `<workspaceRoot>/.specweave/design/`. *Note:* Designs already support a non-project owner (`kind: "playground"`, stored under app data), proving the storage layer can target an app-managed directory when no user folder is attached.
   - `ProjectKnowledge.ts:795,889` indexes both SQLite `project_memory` and disk files under `workspaceRoot`. With `workspaceRoot: null`, it should index SQLite memory (plus any app-managed artifacts/reports) and skip disk scanning without error.

6. **Fleet Copy & Handoff (`MachineHandoff.ts`, `handoffGit.ts`, `agentCopy.ts`)**
   - `MachineHandoff.ts:602,625` calls `discoverCopyScopes(current.workspaceRoot)` and `resolveCopyScope(current.workspaceRoot, input.copyRoot)`.
   - `handoffGit.ts:220-226,588-591` calls `realRoot(input.workspaceRoot)`.
   - For a folderless project, linking across machines (like Percy's linked seats, `decision_person_memory_sync.md`) needs **metadata + memory + artifact sync only** — no Git clone and no folder copy!

7. **Web UI (`ProjectCreationAction.tsx`, `CommandPalette.tsx`, `useProjectFolderHealth.ts`)**
   - `useProjectFolderHealth.ts:26-108` already short-circuits when `workspaceRoot.trim() === ""`, which is a good sign.
   - `ProjectCreationAction.tsx:31-47` explicitly blocks code-project creation when `!hasFolder || folderProblem`.
   - *Unverified detail:* Individual call sites in `ChatView.tsx` (50 matches) and `MessagesTimeline.tsx` (38 matches) were counted via grep but not every line was individually read; they will need a systematic null-guard pass (e.g. hiding file-relative links/git badges when `project.workspaceRoot === null`).

---

## 2. Computer Environment Models Compared

An **environment** is a computer (physical or virtual) where a project's threads can run. Below are four distinct models, evaluated against SpecWithCode's existing architecture (`docs/user/linux-worker.md`, `docs/user/provision-a-machine.md`, `decision_machine_join_flow.md`, `decision_copy_to_another_machine_flow.md`).

### Comparison Table

| Dimension | **Model A: Fleet Machine Running the App (Desktop or BYO Linux VPS)** *(shipped today)* | **Model B: Plain SSH Host (No App Installed)** *(remote CLI over SSH)* | **Model C: App-Provisioned Cloud VM (BYO Cloud API Key: Hetzner / DO / GCP)** *(lifecycle layer over Model A)* | **Model D: SpecWithCode-Hosted Cloud VMs** *(vendor-operated sandboxes)* |
| --- | --- | --- | --- | --- |
| **How it works** | Machine runs the SpecWithCode server (`systemd` on Linux, desktop/launchd on Mac, scheduled task on Windows) and joins via Connect or Tailscale. | Local SpecWithCode opens an SSH connection (`ssh user@host`) and runs provider CLIs, `git`, and file reads over multiplexed SSH channels. | User connects a cloud provider API token (e.g. Hetzner). SpecWithCode creates a VM with `cloud-init` that installs & joins the SpecWithCode server (Model A), and manages `sleep` (power-off/snapshot) and `destroy`. | SpecWithCode operates a cloud fleet (Firecracker/Fly/AWS), bills users per minute/month, and attaches ephemeral or persistent VMs to projects. |
| **Setup steps** | **Desktop:** Install app + 5-step join (`decision_machine_join_flow.md`).<br>**Linux VPS:** Rent VPS, SSH once, run 1-line installer + `specwithcode provision`, paste join code, turn on Allow workers. | Enter `host`, `user`, SSH key (or `~/.ssh/config` alias), and remote working directory. Zero daemon install on remote host. | Paste cloud API token (stored via `request_secret` / OS keychain), pick region + size (e.g. Hetzner CAX21), click **Create environment**. `cloud-init` runs `provision` + auto-joins via one-time Connect invite token. | Click **New cloud environment**, enter credit card / plan. Zero infrastructure setup. |
| **Security (keys, secrets, who runs commands)** | **Strong.** mTLS/Connect + per-machine device approval (`1327`), explicit `Allow workers` + permission ceiling, systemd user service with cgroup v2 memory guard (`docs/user/linux-worker.md`), secrets never copied automatically (`studio_file_transfer` asks owner). | **Weaker / awkward.** Local machine holds SSH private key with full shell access as remote user; no remote permission ceiling or cgroup guard; harder to enforce Team Rules or prevent rogue commands; agent-forwarding risks if misconfigured. | **Strong (inherits Model A) + scoped cloud token.** Cloud API token is scoped to VM lifecycle on one project/account; VM runs Model A's full security boundary, firewall closed (Connect outbound-only, no inbound ports needed). | **High operational liability.** SpecWithCode holds multi-tenant isolation responsibility, abuse/crypto-mining prevention, and compliance; user trusts vendor with code & secrets. |
| **Cost** | **User pays host directly** ($0 on own Mac/PC; ~$4–$15/mo for a 2–4 vCPU Hetzner/DO VPS). SpecWithCode adds $0. | **User pays host directly** ($0 if existing server/VPS). SpecWithCode adds $0. | **User pays cloud provider directly** (Hetzner ARM 4 vCPU / 8 GB ≈ €6.50/mo, or ~€0.01/hr when destroyed/snapshotted). Sleep/snapshot cuts idle compute cost (storage only). SpecWithCode adds $0. | **High fixed + variable cost** for SpecWithCode (billing, Stripe, abuse controls, idle warm pools, margins). Conflicts with MIT/local-first positioning. |
| **Offline behaviour** | **Full background execution.** Closing your laptop leaves the VPS/Mac running threads, watchers, and routines; reconnect from desktop, web, or iPhone anytime. | **Breaks when laptop sleeps.** Closing the laptop drops the SSH TCP session and kills or orphans running agent turns unless a custom `tmux`/daemon shim is installed (which reinvents Model A poorly). | **Full background execution** while VM is awake; auto-sleep after configurable idle timeout (e.g. 30–60 min with zero active threads/routines) and auto-wake on next turn (~20–40 s). | **Full background execution** with fast snapshot/resume (<5–15 s on Firecracker). |
| **How agent CLIs & sign-ins get there** | `specwithcode provision` installs pinned `git`, `gh`, `node 22`, `claude`, `codex`. **Own hardware:** sign in with subscriptions. **Rented VPS:** API keys only (Anthropic Console / OpenAI API key) per `docs/user/linux-worker.md` vendor-ToS rule. Sign-ins never sync across machines. | User must pre-install `claude`/`codex`/`node`/`git` on the SSH host and authenticate them via SSH. Subscription ToS warning still applies on datacenter IPs; no `provision` UI unless built over SSH. | `cloud-init` runs `specwithcode provision` automatically so `git`, `gh`, `node`, `claude`, `codex` are ready on first boot. API keys injected once over sealed `studio_file_transfer` (or `request_secret` into `~/.config/specwithcode/*.key`, mode `0600`) — never in cloud-init user-data! | Pre-baked VM image has CLIs. Still requires user's API keys (vendor ToS prohibits relaying consumer Claude/ChatGPT subscriptions into datacenter VMs). |

### Key Takeaway on Vendor ToS & Sign-Ins

`docs/user/linux-worker.md` already states a critical constraint that applies equally to Models A (VPS), B (SSH to VPS), C (provisioned cloud VM), and D (hosted VM):
- **Do not sign consumer Claude Pro/Max or ChatGPT/Codex subscriptions into datacenter IPs**, and **never proxy/relay subscription credentials**.
- On any rented cloud VM (Model A VPS or Model C provisioned VM), SpecWithCode should default the onboarding flow to **API keys** (`Anthropic Console` / `OpenAI API` / open models via OpenRouter/AnyModel), stored locally on the VM with `umask 077`, while consumer subscriptions remain for the user's own hardware (Mac, Windows PC, home Linux box).

### Why Model B (Plain SSH Without App) Is a Poor Primary Foundation

Claude Desktop's SSH environment works for single-turn interactive chat because Claude Desktop has no fleet, no background coordinators, no mobile app, and no multi-machine handoff. In SpecWithCode, a plain SSH host without the SpecWithCode server would:
1. Require a **second implementation** of workspace file browsing, git status, PRs, terminal streaming, and provider process management over SSH.
2. Lose **offline/background execution** (closing the MacBook breaks the SSH session) and **mobile monitoring** (iPhone cannot reach an SSH-only host directly).
3. Lose **cgroup v2 memory guards** and **remote permission ceilings**.

Where plain SSH *is* genuinely useful is as an **optional one-click bootstrap path** ("Have an SSH host? Connect via SSH to install & join the SpecWithCode server") — turning any SSH-accessible Linux box into a Model A fleet machine in 60 seconds without manual copy-paste.

---

## 3. The Folderless Project Design

### 3.1 What a Project With No Folder Can Do on Day One

A project created with just a **name** (and an **environment**, defaulting to this machine) is immediately a first-class workspace:

| Capability | Works on Day One (No Folder)? | Storage / Execution Backing |
| --- | --- | --- |
| **Goal & Instructions** | **Yes** | SQLite (`ProjectWorkspaceSettings`, keyed by `projectId`). |
| **Project Memory (`MEMORY.md` + topic files)** | **Yes** | SQLite (`project_memory` table, `059_ProjectWorkspace.ts:6`). |
| **Coordinator & Worker Threads** | **Yes** | Threads run with `cwd` = private app-managed project workspace (see §3.2). |
| **Routines (scheduled, manual, webhooks)** | **Yes** | App scheduler (`projectId`-scoped). |
| **Connections, MCP tools, Google (Gmail/Calendar/Drive)** | **Yes** | Project connections & Google status are `projectId`-scoped. |
| **HTML renders, Visuals, Reports, Sheets, Whiteboards, Word Docs, Forms, Designs** | **Yes** | Stored under `<baseDir>/project-workspaces/<projectId>/.specweave/artifacts/` and `design/` (see §3.2). |
| **Project Knowledge Search** | **Yes (memory + artifacts)** | Indexes SQLite `project_memory` and managed artifacts; skips code-folder walk. |
| **Model Tracks / Advisor / Review settings** | **Yes** | Stored in project settings keyed by `projectId`. |
| **Cross-Machine Linking** | **Yes (metadata + memory)** | Links logical project identity and syncs memory/settings across machines without requiring a Git remote or folder copy. |
| **Git Status, Branches, PRs, Auto-pull** | **Off (hidden)** | Turns on when a Git repository or folder containing `.git` is attached. |
| **Worktrees (`Use worktrees`)** | **Off (hidden)** | Turns on when a Git repository is attached. |
| **Board & SpecWeave Increments** | **Off (prompt to attach folder)** | Turns on when a folder is attached and SpecWeave is initialized there. |
| **Project Scripts & File Search (`@file`)** | **Off (scoped to artifacts only)** | Full code search and repo scripts turn on when a folder is attached. |

### 3.2 Where Threads Run (`cwd`) — Protecting `~`

When a folderless project starts a thread, provider CLIs (`claude`, `codex`, `copilot`, etc.) still require a valid filesystem `cwd` from the OS.

- **Why NOT `~` (home directory):** `ProjectEnvironmentPaths.ts:87-115` (`exposesProtectedFolder`) explicitly forbids `~` so agents cannot accidentally read or mutate `~/.ssh`, `~/.aws`, `~/.claude`, `~/.codex`, `~/.specwithcode`, or `Library/Keychains`. Falling back to `~` (as Claude Desktop does) would punch a hole in SpecWithCode's core security invariant.
- **Why NOT the global Scratch project:** Per `decision_chats_without_project.md`, Scratch chats are intentionally isolated from projects (no shared project goal or memory).
- **Solution — App-Managed Project Workspace (`managedWorkspaceDir`):**
  - Data model distinguishes **user-attached folders** from the **runtime fallback `cwd`**:
    - `project.workspaceRoot: string | null` (the primary user-attached folder; `null` for folderless projects).
    - `project.environment.folders` / `additionalFolders` + `repositories` (additional user-attached folders and repos).
    - When `workspaceRoot === null`, the server resolves an internal, app-managed directory:
      `<baseDir>/project-workspaces/<projectId>/` (created lazily on first thread or artifact write, never shown as a "Code folder" in Git/Board UI, and excluded from `findActiveByWorkspaceRoot` collision checks).
  - Threads in a folderless project get `cwd = <baseDir>/project-workspaces/<projectId>/` (or per-thread subfolder `<baseDir>/project-workspaces/<projectId>/threads/<threadId>/` if concurrent workers shouldn't clobber scratch files).
  - Artifacts (`.specweave/artifacts/*.sheet.json`, `*.docx`, `*.excalidraw`, `*.form.json`, `reports/*.md`) and Designs (`.specweave/design/`) live under `<baseDir>/project-workspaces/<projectId>/.specweave/` until the user attaches a folder (at which point they can either stay app-managed or be offered a one-click "Move artifacts into `<folder>/.specweave/`").

### 3.3 What Turns On When a Folder or Repository Is Attached

A user can attach a folder or clone a repository at any time from **Project Settings → Folders & Repositories** (or from an inline empty-state CTA in Board / Source Control / Composer):

1. **First folder or cloned repo attached:**
   - Sets `project.workspaceRoot` to that folder's normalized path (or promotes it as the primary folder in the unified folder list).
   - Immediately activates:
     - **Git & PRs:** `ProjectEnrichmentService` detects repo identity & favicon; source control bar, branch picker, and PR linking/watching activate.
     - **Worktrees:** `Use worktrees` toggle becomes available (if the folder is a Git repo or holds nested Git repos).
     - **Board & SpecWeave:** `specweaveState` evaluates the folder; user can initialize SpecWeave via the existing `request_specweave_setup` card.
     - **File search, Library & Scripts:** `@` file mentions, Library viewer, and project scripts (`play`, `test`, `lint`, `build`) activate.
     - **Team rules:** `teamRulesForFolder(cwd)` loads any `.specwithcode/` or repo-level rules from the attached folder.
     - **Fleet folder copy:** "Copy to another machine…" switches from metadata-only link to full Git-clone / folder-copy options.
2. **Additional folders or repositories attached:**
   - Stored in the existing `ProjectWorkspaceSettings.environment.additionalFolders` and `environment.repositories` (`packages/contracts/src/projectEnvironment.ts:75-100`).
   - Multi-repo threads continue to use `studio_worktree_add_repository` and `workspaceStrategy.repositories`.
3. **Detaching the last folder:**
   - Refused while any thread in that folder is actively running (mirroring `change_folder` guard in `studio_project_request`).
   - Once idle, sets `workspaceRoot = null` (never deletes files on disk!) and returns the project cleanly to folderless mode, keeping its threads, goal, instructions, and SQLite memory intact.

### 3.4 Migration of Existing Projects (Zero Data Loss)

| Aspect | Migration Behaviour |
| --- | --- |
| **SQLite Schema** | Add a migration making `projection_projects.workspace_root` nullable (`TEXT`, dropping `NOT NULL` via SQLite table rebuild) and updating `idx_projection_projects_workspace_root_deleted_at` to a partial index `WHERE workspace_root IS NOT NULL AND deleted_at IS NULL`. |
| **Existing Projects** | **Untouched.** Every existing project keeps its exact `workspace_root`, `additionalFolders`, `repositories`, `.specweave/` increments, worktrees, scripts, and logical project links. |
| **Locking & Uniqueness** | `ProjectService` locks mutations by `projectId` (and additionally by `workspaceRoot` only when non-null). `requireWorkspaceAvailable` skips uniqueness checks when `workspaceRoot === null`. |
| **Personal Assistant (Percy)** | Keeps its existing private managed folder (`kind === "personal"`) or migrates transparently; Percy's special cross-machine person-memory and routing rules remain unchanged. |
| **Wire / Fleet Compatibility** | Per `decision_retire_1_0`, 1.1 machines share updated contracts where `workspaceRoot: Schema.NullOr(TrimmedNonEmptyString)`. Older 1.0 peers (if still seen during upgrade) never receive a folderless project link; the server refuses linking a folderless project to a peer that does not advertise `optionalProjectFolder` capability. |

### 3.5 The New Project Dialog (Folderless & Folder-Backed)

Today (`ProjectCreationAction.tsx:31-47`, `CommandPalette.tsx:1152-1230`), creating a code project requires both a name and a validated folder, and immediately runs `git init` + starter README + icon commit (`ManagedProjectFolders.ts:217-240`).

**Proposed New Project Dialog:**

```text
┌──────────────────────────────────────────────────────────┐
│  New project                                        [✕]  │
├──────────────────────────────────────────────────────────┤
│  Name                                                    │
│  [ Q4 Launch Research                                 ]  │
│                                                          │
│  Environment                                             │
│  [ 💻 This Mac (M5)                                 ▾ ]  │
│    • This Mac (M5) — Ready                               │
│    • Hetzner Worker (Linux) — Ready                      │
│    • + Add machine or cloud VM…                          │
│                                                          │
│  ▸ Folder or repository (optional)                       │
│    None — start without a folder. You can attach a       │
│    folder or clone a repository anytime.                 │
│                                                          │
│    [ No folder ]  [ Existing folder ]  [ New folder ]    │
│    [ Clone repo ]                                        │
│                                                          │
│    (Expanded only when Existing / New / Clone chosen:)   │
│    Location: [ ~/Projects/q4-launch-research ] [Browse]  │
│    [✓] Set up SpecWeave (plans & board)                  │
│    [ ] Publish private GitHub repository                 │
│                                                          │
│                            [ Cancel ]  [ Create project ]│
└──────────────────────────────────────────────────────────┘
```

**Behaviour:**
- **Create project** is enabled as soon as **Name** is non-empty and the chosen **Environment** is reachable (no folder required!).
- Default selection for Folder is **No folder** (or remembers the user's last choice per intent — see Owner Decision D-02 below).
- Choosing **Existing folder**, **New folder**, or **Clone repo** expands the existing `NewProjectFolderPicker` / clone flow inline without changing how folder-backed projects work today.
- Choosing **+ Add machine or cloud VM…** opens the machine join / BYO cloud VM sheet without losing the project name.
- `studio_project_create` MCP tool matches: `title` alone creates a folderless project when `folder: "none"` (or by default — see Owner Decision D-02), while passing `workspaceRoot` or `createFolder: true` creates/binds a folder.

---

## 4. Recommended Model, Phased Build Plan & Owner Decisions

### 4.1 Recommendation

1. **Adopt Model A (existing Fleet server) + Model C (thin BYO-cloud VM lifecycle layer over Model A).**
   - Every remote computer environment — whether your second Mac, a home Linux box, a manually rented VPS, or an app-provisioned Hetzner/DigitalOcean/GCP VM — speaks the **exact same SpecWithCode server + Connect protocol**.
   - Model C adds only a thin cloud-provider adapter (`create` via `cloud-init` running the verified installer + `specwithcode provision` + one-time Connect invite token, `sleep`/power-off on idle, `wake` on next turn, and `destroy` with confirmation) without inventing a second execution transport or taking on hosting/billing liability.
   - **Defer Model B (plain SSH without app)** except as an optional "Bootstrap an SSH host into a Fleet worker" helper.
   - **Reject Model D (SpecWithCode-hosted cloud VMs)** for now.
2. **Adopt nullable `workspaceRoot: string | null` with an app-managed hidden workspace (`<baseDir>/project-workspaces/<projectId>/`).**
   - Preserves `ProjectEnvironmentPaths.ts` (`~` remains strictly protected), keeps existing projects 100% intact, and progressively unlocks Git/Board/Worktrees/Scripts when a folder or repo is attached.

### 4.2 Phased Build Plan (4 Increments)

Each increment is scoped to 5–7 testable acceptance criteria (respecting SpecWeave's `<= 8` product AC rule).

#### Phase 1 — Folderless Project Core (Contracts, DB, Server & Managed Workspace)
*Goal:* A project can exist with `workspaceRoot: null` on the server, run threads safely in a managed workspace, and keep all existing folder-backed projects unchanged.
- **AC-01:** `Project` and `OrchestrationProjectShell` accept `workspaceRoot: string | null`; SQLite migration makes `projection_projects.workspace_root` nullable with a partial uniqueness index (`WHERE workspace_root IS NOT NULL AND deleted_at IS NULL`) and preserves all existing rows unchanged.
- **AC-02:** `ProjectService` creates, updates, and locks folderless projects by `projectId` without calling `realpath` or triggering `ProjectConflictError` when multiple projects have `workspaceRoot: null`.
- **AC-03:** Threads in a folderless project execute with `cwd` inside `<baseDir>/project-workspaces/<projectId>/` (lazily created); `exposesProtectedFolder` (`~`, `/`, credential dirs) remains enforced and no thread ever falls back to `~`.
- **AC-04:** Goal, instructions, `project_memory`, routines, MCP/Google connections, and Office/Design artifacts (`.specweave/artifacts/`, `.specweave/design/` inside the managed workspace) work end-to-end on a folderless project.
- **AC-05:** `specweaveState`, `ProjectEnrichmentService`, `PullRequestService`, `ProjectKnowledge`, and `WorkspaceFileSystem` handle `workspaceRoot: null` cleanly (returning `"off"` / empty results with zero unhandled errors).
- **AC-06:** Unit and integration tests cover creating two folderless projects, running a turn in one, saving memory + an artifact, and verifying an existing folder-backed project's migration is lossless.

#### Phase 2 — New Project Dialog, Progressive Folder Attach/Detach & Folderless UI
*Goal:* Users can create a project with just a name, see a calm folderless workspace UI, and attach or detach folders/repos at any time.
- **AC-01:** The New Project dialog enables **Create project** with only a Name and Environment (Folder defaults to optional/collapsed); choosing Existing folder, New folder, or Clone repo preserves today's creation flows.
- **AC-02:** In a folderless project, Git/PR controls, branch pickers, and worktree toggles are hidden; Board and Source Control show a clear empty state with an **Attach folder or repository** action; `ChatView`, `MessagesTimeline`, and `ProjectArtifactShelf` render without errors.
- **AC-03:** Attaching a folder or cloning a repository onto a folderless project sets `workspaceRoot`, immediately activates Git/PR enrichment, file search, scripts, and SpecWeave setup, and persists across reload.
- **AC-04:** Detaching the primary folder (refused while threads are running) sets `workspaceRoot: null` without deleting any files on disk and preserves all threads, goal, instructions, and memory.
- **AC-05:** `studio_project_create` supports creating a folderless project (without running `git init` or creating a directory in `~/Projects`), and `studio_project_read` reports `workspaceRoot: null` and attached folders accurately.
- **AC-06:** UI/component tests verify New Project creation with and without a folder, progressive unlock on attach, and safe refusal of detach while busy.

#### Phase 3 — Fleet Linking for Folderless Projects & One-Click SSH Bootstrap
*Goal:* Folderless projects link cleanly across fleet machines (metadata + memory sync), and users with an existing Linux VPS can turn it into a fleet environment from the app.
- **AC-01:** Linking a folderless project across two 1.1 fleet machines syncs its logical identity, goal, instructions, and `project_memory` without requiring a Git remote or running `discoverCopyScopes`.
- **AC-02:** Linking a folderless project to an older peer that lacks `optionalProjectFolder` capability is refused with a clear upgrade message rather than crashing.
- **AC-03:** "Add machine → Connect via SSH" runs a guided, auditable bootstrap over the user's SSH connection that installs the verified SpecWithCode release archive, runs `specwithcode provision`, and pairs the machine via a one-time Connect invite token (never storing SSH passwords or turning on `Allow workers` automatically).
- **AC-04:** On a newly joined Linux VPS, onboarding defaults to API-key setup (showing the datacenter-IP subscription warning from `docs/user/linux-worker.md`) and transfers keys via sealed `studio_file_transfer` (`umask 077`).
- **AC-05:** Tests verify folderless logical-project linking, capability gating against older peers, and idempotent SSH bootstrap dry-run/plan output.

#### Phase 4 — BYO Cloud VM Lifecycle (Hetzner First, Extensible Adapter)
*Goal:* Users can create, auto-sleep, wake, and destroy cloud Linux environments from SpecWithCode using their own cloud API token.
- **AC-01:** A `CloudEnvironmentProvider` adapter interface (`create`, `status`, `sleep`, `wake`, `destroy`, `listSizes`) is implemented for Hetzner Cloud (first provider), with the user's API token stored privately via `request_secret` / OS keychain and never logged or exposed to agents.
- **AC-02:** Creating a cloud environment provisions a VM with `cloud-init` that installs the verified SpecWithCode server + `specwithcode provision` and joins the user's fleet via a short-lived one-time Connect invite token (outbound-only; no inbound ports opened; API keys never placed in `cloud-init` user-data).
- **AC-03:** The machine card in **Settings → Machines** and the Environment picker show live VM state (`creating`, `running`, `sleeping`, `destroying`) and estimated hourly/monthly cost from the provider API.
- **AC-04:** Idle auto-sleep powers off the VM after a user-configured idle window (default 30 min) only when zero threads, routines, or transfers are active; launching a thread on a sleeping environment wakes it automatically and reports wake progress.
- **AC-05:** Destroying a cloud environment requires explicit user confirmation, refuses while threads are running (unless forced), revokes its fleet device/Connect trust, and deletes the VM via the provider API.
- **AC-06:** Adapter contract tests (with mocked Hetzner API) verify create, idle-sleep guard, wake-on-launch, and destroy + trust revocation.

---

### 4.3 Decisions Only the Owner Can Make

Each decision below requires owner sign-off before implementation begins, with a recommended default.

| ID | Decision | Options | Recommendation |
| --- | --- | --- | --- |
| **D-01** | **Computer environment strategy** | **A.** Fleet server + BYO Cloud VM lifecycle (Model A + C)<br>**B.** Add plain SSH execution without app (Model B) as well<br>**C.** Build SpecWithCode-hosted VMs (Model D) | **Option A (Model A + C).** Reuses 100% of Connect, `provision`, background execution, mobile access, and cgroup guards with zero hosting liability. Offer SSH only as a bootstrap helper into Model A (Phase 3). |
| **D-02** | **Default folder state in New Project dialog & `studio_project_create`** | **A.** Default to **No folder**; user expands "Folder or repository" when creating a code project<br>**B.** Keep **New folder** as default for code projects, with a one-click "No folder" option | **Option A.** Matches `decision_optional_project_folder.md` ("start with a name and an environment, attach folders later") and removes the #1 friction point for research, planning, and multi-repo projects. |
| **D-03** | **First cloud provider for Phase 4 BYO VM lifecycle** | **A.** Hetzner Cloud (cheapest ARM/x64, simple REST API, already used in `docs/user/linux-worker.md`)<br>**B.** DigitalOcean<br>**C.** Google Cloud / AWS EC2 | **Option A (Hetzner Cloud)** first to validate the adapter interface, followed by DigitalOcean and GCP. |
| **D-04** | **Artifacts when a folder is later attached to a folderless project** | **A.** Keep existing managed artifacts where they are and offer a one-click "Move artifacts into `<folder>/.specweave/`" action<br>**B.** Auto-move managed artifacts into `<folder>/.specweave/` on attach | **Option A.** Never silently dirty a user's Git working tree when they attach an existing repository. |
| **D-05** | **Relationship between folderless projects and `kind: "personal"` (Percy)** | **A.** Keep Percy (`kind: "personal"`) distinct for its cross-machine person-memory and project-routing privileges; regular folderless projects are ordinary projects with `workspaceRoot: null`<br>**B.** Merge `kind: "personal"` into folderless projects | **Option A.** Avoids muddling Percy's special privacy/routing rules (`decision_personal_assistant_percy.md`, `decision_person_memory_sync.md`) while keeping regular folderless projects simple. |
