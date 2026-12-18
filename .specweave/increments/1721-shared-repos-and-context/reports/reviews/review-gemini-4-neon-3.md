<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=../../../.specwithcode/m5/scratch/2026-12-08-shared-repos/specwithcode base=b5a60acb7fb7cdbf34d363d03c08753c3e69bfcb head=3027636dfd54103de14fac9755980b27f627c6f9 at=2026-12-08T22:36:16.031Z -->
# Review: 1721 Shared repositories and context (PR #1418, round 3)
Verdict: ship · risk: low · 12 files · 4 findings (0 critical, 0 high, 2 medium, 2 low)

Reviewer context: fresh session (Gemini 4 Neon on Gemini CLI, reviewing Claude Opus 5.5)

Reviewed repository: `/Users/anton/.specwithcode/m5/scratch/2026-12-08-shared-repos/specwithcode`

Reviewed commit: `3027636dfd54103de14fac9755980b27f627c6f9` (`1721-shared-repos`, diff since round 2 `05351c74cf369ce990b251a8466e94bf2d725db3`: commits `70fca4038` and `3027636df`)

Tests run:

- Server: `cd /Users/anton/.specwithcode/m5/scratch/2026-12-08-shared-repos/specwithcode/apps/server && npx vp test run src/project/ProjectRepositoryDiscovery.test.ts src/project/sharedRepositories.test.ts src/project/ProjectWorkspaceSharedRepositories.test.ts src/project/ProjectWorkspaceService src/project/projectEnvironmentContext.test.ts` (7 files, 50 passed)
- Web: `cd /Users/anton/.specwithcode/m5/scratch/2026-12-08-shared-repos/specwithcode/apps/web && npx vp test run src/components/studio/ProjectWorkspaceSettings.test.tsx src/components/studio/AttachFolderEmptyState.test.tsx src/components/studio/ProjectWorkspace.threads.test.tsx src/components/studio/ProjectEnvironment.test.tsx src/components/studio/projectSettingsSearch.logic.test.ts src/components/studio/ProjectFolderChange.test.tsx src/components/studio/ProjectRepositoryList.test.tsx` (7 files, 181 passed)

## Round 2 findings disposition

- **R2-1 [medium]** (`apps/server/src/project/ProjectRepositoryDiscovery.ts:392-409`, `warmProjectRepositories` microtask gap): **closed**. Commit `70fca4038` clears `warming = null` inside `finally` before the async runner settles.
- **R2-2 [medium]** (`apps/server/src/project/ProjectRepositoryDiscovery.ts:340-347`, stale cached lists never re-warmed): **closed**. `peekProjectRepositories` now returns `{ value, stale }` checking both `saved` key equality and the 60-second TTL, `ProjectWorkspaceService.ts:555-558` queues stale peers for warming, and `warmProjectRepositories` skips only entries with `stale === false`.
- **R2-3 [medium]** (`apps/server/src/project/ProjectWorkspaceService.ts:535-545`, synchronous `realpathSync` on every project root): **closed**. Replaced with `storedScratchRootMatcher(serverConfig.value.baseDir)`, which resolves only the Scratch folder once and compares stored paths without touching other projects' disks.
- **R2-4 [medium]** (missing `ProjectWorkspaceService.contextSnapshot` integration test): **closed**. Added `apps/server/src/project/ProjectWorkspaceSharedRepositories.test.ts`, verifying two real Git repos with HTTPS/SSH remotes for the same `owner/name` and AC-03 bare-project snapshot output.

## Round 3 findings (commit `3027636df`, AC-04 web changes)

### [medium] `apps/web/src/components/studio/ProjectWorkspaceSettings.tsx:869,890` + `apps/web/src/components/studio/ProjectFolderChange.tsx:400` `startOpen` ignored when Project Settings is already mounted

`ProjectWorkspaceSettings` keeps the Environment tab permanently mounted inside `<div hidden={tab !== "environment"}>` (line 869) and passes `startOpen={initialRow === "project-folder"}` to `ProjectFolderChange` (line 890). `ProjectFolderChange` reads `startOpen` only once on mount in `const [open, setOpen] = useState(startOpen)` (`ProjectFolderChange.tsx:400`).

When Project Settings is already open on another tab (such as General or Memory) and the user jumps to `Where it runs` via Command Palette (`CommandPalette.tsx:3541` -> `openProjectSettings(..., { tab: "environment", row: "project-folder" })`), `useProjectSettingsDialog` and `InPlaceProjectSettingsHost` update `initialTab`/`initialRow` without remounting `ProjectWorkspaceSettings`. Because `ProjectFolderChange` was already mounted with `open = false`, flipping `startOpen` from `false` to `true` leaves the path box collapsed. Previously `ProjectFolderChange` sat under `{tab === "general" && (...)}`, so jumping from other tabs mounted it fresh. Opening settings from a closed state via `Attach folder or repository` or `Relink…` mounts fresh and still opens the form.

Fix: sync `open` when `startOpen` transitions to `true` (for example `useEffect(() => { if (startOpen) setOpen(true); }, [startOpen])` in `ProjectFolderChange.tsx`).

### [medium] `apps/web/src/components/studio/ProjectWorkspaceSettings.tsx:869-920` + `apps/web/src/components/studio/ProjectEnvironment.tsx:285-286` + `apps/web/src/components/studio/projectWorkspace.css:1043-1055` Environment tab renders `Where it runs` and `Workspace` above `<h2>Environment</h2>` with a stray top border

For code projects, `ProjectFolderChange` (`<section className="project-setting-row">` with `<h3>Where it runs</h3>`) and `<SettingsSection id="project-use-worktrees" title="Workspace">` (`<h2>Workspace</h2>`) render directly inside `<div hidden={tab !== "environment"}>` before `<ProjectEnvironment>`, which renders the tab's own `<section className="project-settings-section"><h2>Environment</h2>`.

As the first element of the tab, `.project-setting-row` draws `margin-top: 22px; padding-top: 20px; border-top: 1px solid var(--desk-line)` above nothing, starts the tab with an `<h3>` before any `<h2>`, and pushes the tab's own `<h2>Environment</h2>` title and lead sentence mid-page below both sections.

Fix: render the `<h2>Environment</h2>` heading (and lead) at the top of the Environment tab inside `.project-settings-section`, then `Where it runs`, `Workspace`, and the repositories/folders body below it.

### [low] `apps/web/src/studio/newProjectMessages.ts:115` + `apps/web/src/components/settings/ProjectDefaultsSettings.tsx:960` user-facing copy still points to `Project settings > General`

Two user-facing messages still send people to the General tab for controls that moved to Environment in `3027636df`:

- `apps/web/src/studio/newProjectMessages.ts:115`: `"Attach a folder or repository anytime from Project settings > General."`
- `apps/web/src/components/settings/ProjectDefaultsSettings.tsx:960`: `"Each project has its own Use worktrees switch, on its General tab..."`

Fix: update both strings (and `apps/web/src/hooks/useNewProject.test.tsx:376`) to name `Environment`.

### [low] `apps/web/src/components/studio/ProjectWorkspaceSettings.test.tsx:520-526,1557-1565` stale tests pass only because the hidden Environment tab stays in the DOM

`ProjectWorkspaceSettings.test.tsx:1557-1565` clicks `"General"` and asserts `expect(container.textContent).toContain("Where it runs")`, and lines `520-526` render `"general"` while querying `[data-use-worktrees]`. Both pass only because `<div hidden={tab !== "environment"}>` keeps hidden nodes in `container`. Meanwhile, the search-row anchor ordering test at lines `590-607` covers only `row.tab === "general"` and does not assert `findProjectSettingsAnchor` on `row.tab === "environment"`.

Fix: update both tests to assert visibility on the `environment` tab (and absence from the visible `general` tab), and add an `environment` tab search-anchor ordering check.

## Verified unchanged behavior

- `jump-to-row`: `findProjectSettingsAnchor` (`projectSettingsSearch.logic.ts:323-339`) skips `[hidden]` subtrees and matches `Where it runs` and `Workspace` when `tab === "environment"`.
- `dirty` / `blockedReason`: `ProjectFolderChange` and `ProjectFolderDetach` retain the same `dirty` guard, and `environmentDraftDirty` continues to guard dialog close, deletion, and navigation links.
- `ProjectRepositoryList`: `onOpenGeneral` is no longer passed from `ProjectWorkspaceSettings.tsx`, so the `"Open General"` button does not render, and `WORKTREES_OFF_LINE` (`projectRepositoryRows.logic.ts:223-224`) does not reference General.
- Deep links: `AttachFolderEmptyState.tsx:105` and all four handlers in `ProjectWorkspaceSurface.tsx:2076,2473,2508,2530` target `environment` / `project-folder`.

Nits: `onOpenGeneral` in `ProjectEnvironment.tsx:55,77-78,379` and `ProjectRepositoryList.tsx:33,50,70-75` no longer has a production caller (kept only by `ProjectRepositoryList.test.tsx:144`).

## Author response

All four findings fixed in the next commit on `1721-shared-repos`:

1. `ProjectFolderChange` opens the path box when `startOpen` turns true on a mounted tab (effect on `startOpen`).
2. Where it runs and Workspace now render inside `ProjectEnvironment` under its `Environment` heading and lead (`whereItRuns` slot), so the tab starts with its heading.
3. `newProjectMessages.ts`, `ProjectDefaultsSettings.tsx` and code comments now say Environment.
4. Placement tests render `environment`; the row-order test runs for both `general` and `environment`.

Tests: 6 web files, 189 passed; web typecheck has no new diagnostics.
