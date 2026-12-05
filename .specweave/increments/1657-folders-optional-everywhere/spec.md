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
- [x] AC-02: An adversarial review on Gemini 4 Neon is recorded in `reports/`, and every accepted finding is folded into the design and this spec. (Done: `reports/review-gemini-4-neon.md`, fix-first, 8 findings, all accepted and folded in on December 5, 2026.)
- [ ] AC-03: The spec records the owner's decisions D-01 to D-06 (or their standing recommended defaults) and the ACs for the build increments that follow.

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
- D-01: Adopt the attachment model: a project is its identity; a folder is an optional per-machine attachment, required only where code runs → recommended **yes**. (Owner: pending)
- D-02: Allow mixed linking behind a new `mixedFolderProjectLink` capability (older 1647 peers get `needs_update`): a folderless copy may link to a folder-backed project as a "no folder here" member; linking pre-existing projects stays explicit and user-confirmed with a keep/lose preview; attaching a folder later re-runs the fingerprint check against folder-backed members → recommended **yes**. (Owner: pending)
- D-03: Migration by review card, never automatic: each machine shows "Folders this project does not need" (scratch/cache roots, no-repo-no-specweave folders via a gitignore-blind walk, unused copies judged on that machine itself); hard exclusions are the system scratch project, Percy, `origin: "automated"` projects and any folder with worktree-bound threads (running or idle); detaching is the person's click; code projects are kept and differing repository identities (never raw paths) are flagged, not changed → recommended **yes**. (Owner: pending)
- D-04: Retire the project-settings Environment tab for ordinary projects: "Approved extra folders (agent access)" stays a visible, clearly named per-machine group (these are live access grants), "Repositories to clone" keeps prepare and moved-path re-pointing, cleanup is re-point-aware (Update path offered before removal; person's click); Percy keeps its folder-access surface; "Environment" then means only machines and cloud VMs → recommended **yes**. (Owner: pending)
- D-05: Folder-local artifacts on detach (1646's deferred gap): a folder whose `.specweave/artifacts/` or `.specweave/design/` is non-empty is excluded from plain detach; the card shows the artifact count and offers "Copy artifacts to the managed workspace, then detach" → recommended **yes**. (Owner: pending)
- D-06: Board on a machine with no folder → recommended: ship the 1646 empty state naming the folder-backed machines first; a read-only Board that reads from a deterministically chosen connected folder-backed member (user-set source, else first with `.specweave/` in `projectWorkerMachines` order; coordinators are equals, there is no main machine) is a follow-up, not a blocker. (Owner: pending)

### Defaulted (change any before sw-do)
- D-07: General-tab layout per report section 7: identity first, then "Where it runs" with one row per machine (Attach… / Change… / Detach), repository-identity difference notes with no baseline machine, and Use worktrees applying to this machine's attached folder (hidden when this machine has none).
- D-08: Copy-to-another-machine gains "No folder on {machine}" (link identity only, fresh folderless member) beside "Download from GitHub" and "Copy files".
- D-09: Detach semantics stay 1646 AC-04 (files kept, threads/goal/memory preserved, refused while threads run), tightened by D-03's worktree-bound-thread exclusion and D-05's artifact handling. A joiner with its own non-empty goal/instructions keeps them on link (extends 1647 D-03); nothing is overwritten.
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
- AC: AC-03 | Files: .specweave/increments/1657-folders-optional-everywhere/spec.md | Test: grep -q "D-05" .specweave/increments/1657-folders-optional-everywhere/spec.md

## Build increments (after the owner's decisions)

- Mixed linking: `mixedFolderProjectLink` capability, folderless member joins a folder-backed logical project, fingerprint re-check on later attach, "No folder on {machine}" in the copy dialog (D-02, D-08).
- Settings: General "Where it runs" per-machine rows, Environment tab folded in with visible access grants, re-point-aware cleanup card, repository-identity difference notes (D-04, D-07).
- Migration review cards per machine with the exclusion rules, artifact handling and person-click detach (D-03, D-05).
- Follow-up: read-only Board from a deterministically chosen folder-backed member for no-folder machines (D-06).
