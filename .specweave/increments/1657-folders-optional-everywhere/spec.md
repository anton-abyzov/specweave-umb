# Make project folders optional everywhere: migrate existing projects, per-machine folders only where code runs, environment cleanup

## Problem

The owner, December 5, 2026: "What is the point of having such folders? Do we really need this on different machines? ... Is it mandatory to have project folders? What about environments? They could also be cleaned up."

1645-1647 made *new* projects folderless, but everything that already exists was created folder-first, and the model still leaks folders everywhere:

- Project settings > General leads with "Project folder on M5" plus a folder row per machine, as if the path were the project's identity. It is not: memory, goal, instructions, threads and plans are keyed by project ID and sync without a folder (`apps/server/src/project/ProjectWorkspaceService.ts:483-499`, `project/LinkedMemorySync.ts:151-184`).
- Per-machine folders disagree in practice and nothing surfaces it: the specweave project points at the umbrella on M5, the nested `repositories/anton-abyzov/specweave` on m4 and linux-mini, and `~/swc-projects/specweave` on m1 (live `studio_project_list`, December 5, 2026).
- Projects that never needed a folder carry one anyway: Bean & Brew roots in `~/Library/Caches/swc-campaign/...`, plain-notes and firstproject in near-empty folders.
- 1647 D-02 refuses linking a folderless copy to a folder-backed one (`repository_mismatch`), so a machine cannot join a code project "identity only".
- The project Environment tab (additionalFolders, registered repositories) is residual: since 1323 every clone in the folder is available with nothing to register, and every live project's two lists are empty. It also collides with the word "Environment" as 1643/1648 use it (machines and cloud VMs).

Full analysis with code citations: `reports/folders-optional-design.md`.

## Scope

In: the design and the owner's policy decisions. The attachment model (folder = optional per-machine attachment), mixed folder/folderless linking, the existing-projects review-card migration, the Environment-tab retirement and stale-entry cleanup, the new General-tab layout, and the build-increment plan. Out: any code, the already-shipped 1645-1648 work, Percy (1643 D-06), cloud-VM behaviour (1648), and any automatic detach or path change.

## Acceptance Criteria

- [x] AC-01: A design report answers "is a folder mandatory" from the code and live fleet data, names every folder consumer and every folder-independent asset with file citations, and specifies the attachment model, mixed linking, migration review cards, environment cleanup and settings layout. (`reports/folders-optional-design.md`)
- [x] AC-02: An adversarial review on Gemini 4 Neon is recorded in `reports/`, and every accepted finding is folded into the design and this spec. (Done: `reports/review-gemini-4-neon.md`, fix-first, 8 findings, all accepted and folded in on December 5, 2026. A second round on GPT-6.2 Sol, `reports/review-gpt-6.2-sol.md`, fix-first 0/5/3/1, all accepted and folded in the same day.)
- [x] AC-03: The spec records the owner's decisions D-01 to D-06 (or their standing recommended defaults) with approval provenance (who confirmed, where, when), and the ACs for the build increments that follow. (Done: all six approved, "Yes to all six" on the decision card, December 5, 2026; build increments listed below, first one planned as 1658.)

## Approach

1. Audit the code and live fleet state (done; report section 2-3).
2. Design the attachment model building on 1645-1647 instead of reopening them (report section 4-7).
3. Adversarial review on Gemini 4 Neon; fold findings back.
4. Owner picks the decisions below; build increments follow.

Rejected alternatives:
- One shared folder path for all machines: machines already legitimately differ (different users, disks, layouts); forcing agreement breaks m1 today.
- Auto-detaching junk folders: violates the standing rule that agents cannot remove folders and risks surprising a machine mid-work; review cards instead.
- Dropping folders entirely: Git, worktrees, Board/SpecWeave, file search and copy-to-machine genuinely need a path on the machine where code runs.

## Decisions

Recommended options for the owner; each default stands until changed. No schema migration is needed (1645's nullable `workspace_root` shipped under the approved 1643 D-07), so these are policy and UX decisions, but D-03's review cards act on existing projects, so they wait for the owner.

### Asked
- D-01: Adopt the attachment model: a project is its identity; a folder is an optional per-machine attachment, required only where code runs → **yes** (owner: "Yes to all six" on the decision card, December 5, 2026, answered from the owner's session)
- D-02: Allow mixed linking behind a new `mixedFolderProjectLink` capability, checked before either side writes anything (prepare, preview and accept, both directions, retries and partial commits; older 1647 peers get `needs_update`): a folderless copy may link to a folder-backed project as a "no folder here" member; repository identity becomes a *group* agreement — any member joining with a folder, or attaching/changing one later, is validated against the linked group's recorded repository/layout identity, closing the folderless-intermediary bypass; linking pre-existing projects stays explicit and user-confirmed with a keep/lose preview; until all of this ships, 1647 D-02's refusal stands → **yes** (owner: "Yes to all six" on the decision card, December 5, 2026, answered from the owner's session)
- D-03: Migration by review card, never automatic: each machine shows "Folders this project does not need" (scratch/cache roots, no-repo-no-specweave folders via a gitignore-blind walk, unused copies judged on that machine itself); hard exclusions are the system scratch project, Percy, `origin: "automated"` projects, any folder with worktree-bound threads (running or idle), unpushed or unique commits, scheduled routines on that machine, or pending work; the card shows the exact impact before the person's click and is revalidated on the owning machine at apply time; code projects are kept and differing repository identities (never raw paths) are flagged, not changed → **yes** (owner: "Yes to all six" on the decision card, December 5, 2026, answered from the owner's session)
- D-04: Retire the project-settings Environment tab for ordinary projects: "Approved extra folders (agent access)" stays a visible, clearly named per-machine group (these are live access grants) and remains valid on folderless copies (the runtime today requires the execution root to match `workspaceRoot`; the build increment owns that change), "Repositories to clone" keeps prepare and moved-path re-pointing, cleanup classifies on the owning machine from canonical paths (a `localPath: null` clone intent or a path on a sleeping VM/unmounted disk is intentional, never stale; Update path offered before removal; person's click); Percy keeps its folder-access surface; "Environment" then means only machines and cloud VMs → **yes** (owner: "Yes to all six" on the decision card, December 5, 2026, answered from the owner's session)
- D-05: Folder-local artifacts on detach (1646's deferred gap): a folder whose `.specweave/artifacts/` or `.specweave/design/` is non-empty is excluded from plain detach; the card shows the artifact count and offers "Copy artifacts to the managed workspace, then detach" → **yes** (owner: "Yes to all six" on the decision card, December 5, 2026, answered from the owner's session)
- D-06: Board on a machine with no folder → recommended: ship the 1646 empty state with its local attach action first, naming the folder-backed machines; a read-only Board that reads from a deterministically chosen connected *Board-capable* member (user-set source, else first Board-capable in `projectWorkerMachines` order — a nested-clone member cannot read an umbrella Board; coordinators are equals, there is no main machine) is a follow-up with source and freshness labels, project-scoped read authorization, and no wake of sleeping VMs for passive reads. **Yes** (owner: "Yes to all six" on the decision card, December 5, 2026, answered from the owner's session)

### Defaulted (change any before sw-do)
- D-07: General-tab layout per report section 7: identity first, then "Where it runs" with one row per machine (Attach… / Change… / Detach), repository-identity difference notes warn only on a verified capability difference (never ordinary path differences, no baseline machine), Use worktrees names the machine whose setting it is and keeps its saved value while hidden, and settings search/deep links to the old Environment tab land on the folded-in groups.
- D-08: Copy-to-another-machine gains "No folder on {machine}" (link identity only, fresh folderless member; no Git state and no secrets transfer) beside "Download from GitHub" and "Copy files". Clone-first and sealed-secrets rules stay on the file-copy modes; code-dependent handoff never selects a no-folder destination.
- D-09: Detach semantics stay 1646 AC-04 (files kept, threads/goal/memory preserved, refused while threads run), tightened by D-03's exclusions and D-05's artifact handling. Seeding runs both ways: an empty joiner takes the kept copy's goal/instructions whether or not the kept copy has a folder; a joiner with its own non-empty goal/instructions keeps them (extends 1647 D-03); nothing is overwritten. Attach, detach and identity-only joins never move coordinator placement, routine ownership, membership generations or epoch fencing.
- D-10: Scripts: plain scripts run in the managed workspace when no folder is attached; `runOnWorktreeCreate` is skipped there; repository-dependent scripts are labelled as needing a folder on that machine.

### Open
- none

## Design summary

Report: `reports/folders-optional-design.md`.

- **Is a folder mandatory? No.** Since 1645-1647 a project exists, runs threads in `<baseDir>/project-workspaces/<projectId>/`, keeps memory and links across machines with `workspaceRoot: null`. A folder is needed only, per machine, for Git/PRs, worktrees, Board/SpecWeave, file search and file copies.
- **Per machine, not per project.** The settings screenshot's folder-per-machine rows are each machine's own projection; they already disagree harmlessly. The design makes that honest: each machine row is an attachment or "No folder — managed workspace".
- **Migration**: review cards, owner clicks; live candidates today are plain-notes, firstproject and specweave's unused m1 copy (the system scratch project and the automated Bean & Brew fixture are excluded).
- **Environment cleanup**: the tab's lists are empty on every live project; its access grants stay visible on General and stale entries get re-point-aware cleanup.

## Tasks

### T-01 Code and fleet audit plus attachment-model design
- AC: AC-01 | Files: .specweave/increments/1657-folders-optional-everywhere/reports/folders-optional-design.md | Test: test -s .specweave/increments/1657-folders-optional-everywhere/reports/folders-optional-design.md

### T-02 Adversarial review (Gemini 4 Neon) and fold-back
- AC: AC-02 | Files: .specweave/increments/1657-folders-optional-everywhere/reports/ | Test: ls .specweave/increments/1657-folders-optional-everywhere/reports/ | grep -qi review

### T-03 Owner decisions and build plan
- AC: AC-03 | Files: .specweave/increments/1657-folders-optional-everywhere/spec.md | Test: ! grep -q "Owner[:] pending" .specweave/increments/1657-folders-optional-everywhere/spec.md

## Build increments (after the owner's decisions)

- Mixed linking: `mixedFolderProjectLink` capability gated before any write, group-level repository identity (join/attach/change validated against the linked group's recorded identity; umbrella/nested layouts, last-folder detach, stale claims, concurrent changes and unavailable peers specified), "No folder on {machine}" in the copy dialog, two-way seeding, coordinator/epoch invariants preserved (D-02, D-08, D-09).
- Settings: General "Where it runs" per-machine rows, Environment tab folded in with visible access grants, extras valid on folderless copies (runtime change), owning-machine cleanup card, capability-difference notes (D-04, D-07).
- Migration review cards per machine with the exclusion rules, impact preview, apply-time revalidation on the owning machine, artifact handling and person-click detach (D-03, D-05).
- Follow-up: read-only Board from a Board-capable member with source/freshness labels for no-folder machines (D-06).
