# 1654 Cross-project discovery, Percy remote routing, and clickable coordinator links

## Problem

When the owner asks a project coordinator about work belonging to a different project — especially one living on another machine in their fleet — the coordinator hits a wall. For example, asking the `specweave` coordinator on M5 for an EasyChamp Stripe payment link ("5 players") failed because EasyChamp lives on M4:

1. **No cross-machine project discovery.** `RemoteWorkers.ts` already probes reachable fleet machines' `studio_project_list` (60s TTL, filtered by work grant), but `studio_machine_list` discards every remote project except a match for the calling project. A project coordinator cannot discover that EasyChamp exists on M4, nor get its coordinator link.
2. **Percy routes locally only.** `studio_route_targets` and `studio_project_route` only inspect local projects inside Percy's approved folders and explicitly forbid remote routing, even though Percy is now linked across the owner's `own`-grant machines (increment 1448).
3. **Uninitialized coordinator links appear broken.** `StudioThreadLink` (web) and `ThreadLinkResolver.swift` (iOS) already resolve `studio://thread/<environmentId>/<threadId>` across connected machines and projects, but only against `threadShells`. If a target project's `project-coordinator:<projectId>` thread has never been opened yet, clicking or rendering its link shows a dead "Thread not found" chip instead of opening that project's workspace.

## Scope

**In:**
- On-demand, read-only, 1-hop cross-project discovery (`studio_project_directory`) returning minimal metadata (`projectId`, `title`, `machine`, `logicalProjectId`, `coordinatorThreadId`, `coordinatorLink`) for local and grant-allowed remote code projects — **no blanket cross-project sync**.
- Strict privacy and grant enforcement on discovery: excludes Percy/personal projects, archived projects (by default), and `goal`/memory/transcripts/files; enforces caller work-grant scope so a `team`-scoped or restricted thread cannot pivot through its host's `own` fleet connection to enumerate private projects.
- Upgrading Percy (personal assistant) as the cross-machine routing bridge: extend `studio_route_targets` and `studio_project_route` across `own`-grant fleet machines with a dedicated destination-side remote-route receiver that verifies linked-Percy identity, destination folder/project restrictions, `userAsked` provenance, mode ceiling, and idempotent single-turn delivery.
- Clickable cross-project and cross-machine coordinator/thread links on desktop web and iOS, bound strictly to the linked `environmentId` (never silently substituting a local copy of a linked project), resolving uninitialized `project-coordinator:<projectId>` links against known projects and handling offline/revoked machines cleanly without enqueuing work.
- Coordinator system-prompt guidance explaining when to call `studio_project_directory`, how to link the owner to another project's coordinator verbatim, and that code coordinators never autonomously message another project.

**Out (deferred to follow-up increment):**
- Blanket syncing of all projects, memory, threads, or repositories across machines (rejected; explicit per-project linking via `studio_project_add_to_machine` remains the only sync path).
- One-click person-confirmed message forwarding card from a code project coordinator (`studio_project_handoff_request` — Phase 2 follow-up increment; opening EasyChamp and posting the owner's words there are distinct actions with separate approval/binding requirements).
- Letting a code project coordinator read another project's memory files, instructions, secrets, or thread transcripts.
- Changing `personalChatBoundary.ts` (generic sends into or out of Percy remain refused).

## Acceptance Criteria

- [ ] AC-01: A project coordinator calling `studio_project_directory` with a required `query` (name lookup) receives matching local and 1-hop reachable remote code projects with `projectId`, `title`, `machine` (`local` or `{ machineId, environmentId, label }`), `logicalProjectId`, `coordinatorThreadId`, and a ready-made `coordinatorLink` (`studio://thread/<environmentId>/<coordinatorThreadId>` for remote); Percy/personal projects, archived projects (unless requested), project `goal`, memory, and transcripts are omitted.
- [ ] AC-02: Discovery enforces caller and grant boundaries on both sides: a `team`-scoped or restricted-project thread (including one resumed locally, never relying solely on an absent incoming credential) cannot leverage its host's `own` fleet grant to enumerate private projects, cached probe entries are filtered/invalidated after grant revocation, and remote probes never fan out transitively beyond 1 hop.
- [ ] AC-03: Percy's `studio_route_targets` lists eligible projects on `own`-grant fleet machines alongside local targets (with `machine`, `grantedBy`, and machine-qualified `coordinatorLink`), excluding `team`/`legacy` grants and machines where Percy sharing is disabled or the destination refuses the target.
- [ ] AC-04: Percy's `studio_project_route` routes a user's message to an eligible remote project by deriving the forwarded user message, Percy-coordinator caller identity (rejecting code coordinators on the same owner machine), and mode ceiling from trusted source runtime state, while the destination independently verifies linked-Percy `own`-grant identity, destination folder/project restrictions, `userAsked` provenance, and mode ceiling, with atomic enqueue deduplication so sequential or concurrent retries produce exactly one coordinator turn.
- [ ] AC-05: Code project coordinators remain unable to call `studio_project_route` or push into Percy or another project's coordinator; their system prompt instructs them to discover the owning project via `studio_project_directory` and reply with its verbatim clickable `coordinatorLink`.
- [ ] AC-06: On web (`StudioThreadLink`) and iOS (`ThreadLinkResolver` + its navigation caller), a `studio://thread/<environmentId>/project-coordinator:<projectId>` link resolves to that exact machine's project workspace even before its `threadShell` exists, an explicitly referenced remote worker link opens on the named machine even when a local thread shares the same title, linked copies never silently substitute another machine, and navigation never enqueues work.
- [ ] AC-07: Clicking a cross-machine coordinator or worker link when the target machine is offline, disconnected, or has revoked access shows a clear non-navigating status chip/explanation rather than failing silently or opening the wrong machine.

## Approach

### Architecture & Trade-offs

#### 1. On-demand directory vs. cross-project sync
- **Chosen: On-demand 1-hop directory (`studio_project_directory`), zero blanket sync.**
- **Why:** Syncing all projects, memory, and threads across every machine violates least privilege (work vs. personal machines, team-granted machines), risks disk/DB bloat (cf. 1499 Percy DB copy), and bleeds sensitive project context (payment tools, client data) into unrelated prompts. `RemoteWorkers.ts` already caches 1-hop `studio_project_list` probes per reachable peer (60s TTL); exposing a minimal, grant-filtered directory reuses that machinery without copying any project content.

#### 2. What a project coordinator may know and read
- **Default visibility:** Minimal identity only (`projectId`, `title`, `machine`, `logicalProjectId`, `coordinatorThreadId`, `coordinatorLink`). `goal` is omitted by default because project goals can contain private client or business details. No memory, instructions, files, or thread transcripts from other projects.
- **Permission checks:**
  - Local projects: exclude `isPersonalAssistantProject(project)` and archived projects (unless `includeArchived: true`). If the caller itself carries a `workGrant` (e.g. a remote-started thread under a `team` or `listed`/`linked` grant), filter local results through `assertProjectInGrant` and **do not** query other fleet machines (preventing grant-pivoting across machines).
  - Remote machines: query only reachable machines where the calling host holds a ready worker grant and the caller is a local thread (not another machine's credential). Remote `studio_project_list` remains strictly local-only (1-hop, never transitive) and already filters by the receiving machine's incoming work grant.
  - `logicalProjectId` is returned solely so callers/UI can recognize linked copies across machines; each machine copy keeps its own machine-bound `coordinatorLink`.

#### 3. Percy as the cross-machine routing bridge
- **Why Percy, not code coordinators:** Percy is the owner's single cross-project front door and already has `userAsked` provenance, folder-grant checking (`projectRouting.ts`), mode-ceiling enforcement (`assertTargetWithinLimits`), and idempotent delivery (`route:<sha256>`). Keeping autonomous/one-turn routing behind Percy preserves `personalChatBoundary.ts` and prevents a compromised or confused code-project agent from triggering actions in another project (such as one with Stripe/prod tools).
- **Remote routing mechanics:**
  - Do **not** loosen `workGrantAccess.ts` (`assertThreadWritable` still blocks generic remote `studio_thread_send` to coordinator threads).
  - Add a dedicated internal remote-route MCP/RPC action callable only by the owner's linked Percy (`grant.kind === "own"`, matching `cloudUserId`, `personalAssistantShared` enabled — reusing increment 1448's boundary; rejecting `team` and `legacy` grants).
  - The **destination machine** independently verifies: (a) the target project is inside the destination Percy's approved folders (or approved remote-routing scope), (b) `userAsked` appears verbatim in the forwarded user message text, (c) caller's runtime/interaction mode ceiling is not exceeded, and (d) idempotency key `route:<sha256(originEnv, originThread, messageId, targetProject)>` deduplicates retries into a single coordinator turn.
  - Attachments (if any) are transferred via the existing attachment/file-transfer path before delivery; if transfer fails, delivery aborts without partial state.

#### 4. Clickable cross-project & cross-machine links
- Canonical format remains `[Title](studio://thread/<environmentId>/<threadId>)` (remote) and `[Title](studio://thread/<threadId>)` (local).
- `StudioThreadLink.tsx` (web) and `ThreadLinkResolver.swift` (iOS) add a fallback specifically for `project-coordinator:<projectId>` targets: when no `threadShell` exists yet on the exact `environmentId`, look up `projectId` in that exact `environmentId`'s projects store and render a clickable chip that navigates to that machine's project workspace.
- Strictly bind resolution to `props.environmentId` when `linkedEnvironment === true`: never fall back across environments to a local copy of the same `logicalProjectId`.
- Navigation is read-only and never enqueues or sends a message.

#### 5. Code-coordinator UX for "wrong project" (Phase 1 vs. Phase 2)
- **Phase 1 (this increment):** SpecWithCode coordinator on M5 calls `studio_project_directory({ query: "EasyChamp" })`, finds EasyChamp on M4, and replies concisely with EasyChamp's clickable `[EasyChamp](studio://thread/<m4-envId>/project-coordinator:<id>)` chip (and notes the owner can open it directly or ask Percy to route it).
- **Phase 2 (separate follow-up increment):** Add a person-only confirmation card (`studio_project_handoff_request`, never auto-accepted even in Full access, per `decision_card_answer_provenance.md`) that binds the exact message, destination project, and machine on the card, rechecks access at delivery, and forwards in one click — without granting any extra tool/payment authority in the destination project.

### Implementation Order
1. **Contracts & directory service (`T-01`):** Shared schemas + server `studio_project_directory` tool + grant/anti-pivot enforcement.
2. **Percy cross-machine routing (`T-02`):** Destination-side remote-route verification/idempotency + extending `studio_route_targets` & `studio_project_route` across `own`-grant fleet machines.
3. **Coordinator & Percy prompts (`T-03`):** Update `ProjectWorkspaceService.ts` prompts for `studio_project_directory` and cross-machine Percy routing.
4. **Web & iOS clickable coordinator links (`T-04`, `T-05`):** Exact-environment `project-coordinator:<projectId>` resolution before `threadShell` exists + offline/revoked/elsewhere handling on web and iOS.

### Risks & Mitigations
- **Grant pivoting across machines:** Mitigated by checking `workGrantOf(caller)` and `isOtherMachineCredential` before querying peers; remote `studio_project_list` never recurses.
- **Duplicate turns on flaky Connect/LAN links:** Mitigated by deterministic idempotency key checked on the destination coordinator before enqueuing.
- **Wrong-machine open for linked projects:** Mitigated by forbidding cross-environment fallback when `linkedEnvironment === true` in `StudioThreadLink` and `ThreadLinkResolver`.

## Decisions

### Asked
- none (design-and-plan turn; owner-only decisions listed under Open below)

### Defaulted (change any before sw-do)
- **D-01 Blanket cross-project sync vs. on-demand directory** → On-demand 1-hop directory (`studio_project_directory`); no blanket sync of projects, memory, or threads (reversible; keeps least privilege and avoids DB bloat).
- **D-02 Metadata fields in `studio_project_directory`** → Minimal identity only (`projectId`, `title`, `machine`, `logicalProjectId`, `coordinatorThreadId`, `coordinatorLink`); omit `goal`, memory, instructions, and transcripts by default (reversible; avoids leaking private goal details).
- **D-03 Link binding for linked projects** → Machine-bound (`environmentId` exact match); `logicalProjectId` groups copies in directory output only and never causes an M4 link to silently open an M5 copy (reversible).
- **D-04 One-click forwarding card from code coordinators** → Split into a separate Phase 2 increment (`studio_project_handoff_request`, person-only card bound to exact message/project/machine) rather than bundling write-forwarding with read-only discovery and Percy routing (reversible).

### Open (owner decisions — recommended option first)
- **D-05 Should `studio_project_directory` require a name `query` (lookup) or allow unfiltered listing of all projects?**
  - **Option A (Recommended):** Require a non-empty `query` string (targeted lookup by project name, avoiding broad inventory enumeration across machines).
  - **Option B:** Allow optional `query` so a coordinator can list every grant-allowed code project across local and connected fleet machines.
- **D-06 Should a code project coordinator be able to read another project's thread transcripts, or stay metadata-only?**
  - **Option A (Recommended):** Metadata-only directory + clickable `coordinatorLink`. Code coordinators never read another project's threads or memory; cross-project status/reports stay in Percy.
  - **Option B:** Allow read-only `studio_thread_list` (titles/statuses only, no transcripts) for local and `own`-grant remote code projects.
  - **Option C:** Allow full read-only `studio_thread_read` across `own`-grant code projects.
- **D-07 For Percy cross-machine routing, how should destination project eligibility be gated on the remote machine?**
  - **Option A (Recommended):** Enforce the destination machine's Percy approved folders (`grantingFolder` on that machine) plus `own` work grant + `personalAssistantShared` enabled (strict parity with local Percy routing).
  - **Option B:** Allow Percy to route to any non-personal project covered by the `own` work grant on the destination machine without requiring folder approval on that machine.
- **D-08 Do you want the Phase 2 one-click forwarding card (`studio_project_handoff_request` from a code coordinator) planned right after this increment?**
  - **Option A (Recommended):** Yes — ship discovery + Percy remote routing + clickable links first in `1654`, then open a small follow-up increment for the person-only forwarding card.
  - **Option B:** No — clickable `coordinatorLink` + Percy cross-machine routing is enough; skip forwarding from code coordinators.

## Tasks

### T-01 Add 1-hop grant-scoped `studio_project_directory` tool and project toolkit schema/handler wiring
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteWorkers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/directory.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/directory.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter specweave-studio exec vp test run src/mcp/toolkits/project/directory.test.ts
- Note: Defines MCP schemas and handler registration in `tools.ts`/`handlers.ts` for both `studio_project_directory` and the remote-routing fields/receiver used by `T-02` (so `T-02` runs after `T-01` with disjoint files).

### T-02 Extend Percy routing across `own`-grant fleet machines with source provenance and atomic destination deduplication
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/projectRouting.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/route.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteStudioMcpClient.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/route.remote.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter specweave-studio exec vp test run src/mcp/toolkits/project/route.remote.test.ts

### T-03 Update project coordinator and Percy prompts for directory discovery and remote routing
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter specweave-studio exec vp test run src/project/ProjectWorkspaceService.test.ts

### T-04 Resolve exact-machine uninitialized coordinator links, remote workers, and offline/revoked states on web
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/StudioThreadLink.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/StudioThreadLink.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useOpenThread.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/web exec vp test run --project unit src/components/StudioThreadLink.test.tsx

### T-05 Resolve exact-machine uninitialized coordinator links, remote workers, and offline/revoked states on iOS
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/ThreadLinkResolver.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/IncrementProgress.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/ThreadLinkResolverTests.swift | Test: swift test --package-path repositories/anton-abyzov/specwithcode/apps/ios/SWCKit --filter ThreadLinkResolverTests

