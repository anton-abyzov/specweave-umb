# Machine checkouts keep up with origin by themselves, and the machine menu says what really differs

## Problem

On m4 the machine menu of the specweave project shows a yellow chip "1 of 1 repositories differ" on m1, m3 and M5 (Anton, December 23, 2026). He asked why it keeps showing, who should synchronize the repositories and when, and for the checkouts to stay clean and current with their remotes by themselves.

Measured on m4, December 23, 2026 (`reports/research.md`):

1. **The chip is caused by m4's own files, not by the other machines.** The umbrella on m4 is on `main` at `origin/main`, with 49 modified tracked files and 16 untracked entries. `machineSyncFact` (`apps/web/src/studio/machineRowState.ts:80`) counts a repository as differing when either side is not clean, so every other machine's row turns yellow whatever that machine holds.
2. **"1 of 1" means only the root was read.** Sync lists repositories with the handoff walk (`handoffGit.discover`), which fails on the first link to a folder (`.claude/skills/...`, 201 such links) and on size (34,076 folders against a limit of 20,000). `ProjectSync.scan` then lists the root alone with `scanLimited: true`, and the chip counts before it looks at `scanLimited`. The six nested repositories are never compared.
3. **Nobody moves the nested checkouts.** They are clean and behind origin (specwithcode 9 commits, vskill 45, specweave 88, vskill-platform 15). Since 1204 and 1604 the app only fetches; the fast-forward needs a person to open Sync, and Sync does not list them (point 2).
4. **The umbrella root never gets clean.** The SpecWeave CLI rewrites `metadata.json` when it reads it (`metadata-manager.ts:195`: it adds `externalLinks`, drops the trailing newline, unescapes `—`), so any `specweave status` dirties tracked files. A credentials file and a verify cache in the root are not ignored.

Increment 1435 (backlog since November 20) described points 1 and 2 and was never built. This increment builds its core and adds the automatic part.

## Scope

In: Sync lists the root and every nested repository; the status carries per-repository counts; the chip names what differs, in a neutral tone, and a machine's own uncommitted files are a note on its own row; a background job that fetches and fast-forwards clean default-branch checkouts under Sync's existing guards, with a setting; SpecWeave stops rewriting `metadata.json` on read; the umbrella ignores its secret and cache files; docs and the eight phrase catalogs.

Out: `projectSync.relate` and the per-repository popover of 1435 (AC-04, AC-07); any merge, rebase, reset, stash, branch switch, commit or push by the app; moving a checkout that has uncommitted or untracked files, commits of its own, a branch other than origin's default, or a running thread; committing or discarding the unpushed work that sits in m4's umbrella (listed in the report for its owners); the handoff walk; phone apps.

## Acceptance Criteria

- [ ] AC-01: In a project folder shaped like the umbrella (root repository, nested clones two levels down, links to folders in `.claude/skills` and inside a clone), `projectSync.status` returns the root and every nested clone with `scanLimited: false`. No link is followed. Linked worktrees and clone staging folders stay unlisted.
- [ ] AC-02: A nested folder that is not verifiably a repository of its own (Git names another top level) is listed `unread` and the others are still read. `scanLimited` is true only when the walk stopped at its folder budget or found more clones than it lists.
- [ ] AC-03: Each repository's status adds optional `uncommitted` (count), `upstream`, `ahead`, `behind` (against the local `origin` ref, no network) and `defaultBranch` (whether the checked-out branch is origin's default). A machine on an older version omits them and still decodes.
- [ ] AC-04: Uncommitted files on the machine shown are a note on its own row ("{n} uncommitted files") and never count as a difference on another machine's row.
- [ ] AC-05: A row that differs has a neutral chip that says how: for one differing repository its name and difference ("vskill: Other commit", "{n} uncommitted files", "Other branch", "Only on {machine}"), for several "{k} of {n} repositories differ", and for a single-repository project the difference alone, never "1 of 1". The chip's tooltip lists every repository with its difference.
- [ ] AC-06: When either side's scan was limited, the chip reads "Only the project folder was checked" in the warning tone, with or without differences. Warning tone is used only for that; "Could not compare" stays muted as before.
- [ ] AC-07: With the setting on, the server fetches each project's repositories on a schedule and fast-forwards a checkout only when all hold: on origin's default branch, behind with no commits of its own, no uncommitted or untracked files, no running thread in it, and every guard of Sync's fast-forward passes. Everything else is fetched only. Tests cover each refusal with real Git repositories.
- [ ] AC-08: The job never runs two rounds at once, holds the project's Sync lock, skips personal projects and projects without a folder, survives a failing repository or project, and writes one log line per moved checkout.
- [ ] AC-09: The setting "Keep checkouts up to date" is in Settings > Projects > Source Control, for a machine and per project. It is on by default. With it off nothing is fetched or moved by the job. The server refuses nothing else differently.
- [ ] AC-10: `MetadataManager.read` leaves a file that only lacks schema defaults (`externalLinks`, `priority`) byte-identical, also through `getAll`; every write ends the file with a newline. A legacy file is still repaired on disk once (the lifecycle e2e depends on it).
- [ ] AC-11: The umbrella ignores `.specweave/project/credentials.json` and root-level `<40 hex>.json` verify caches.
- [ ] AC-12: New phrases exist in all eight catalogs; `docs/user/moving-a-project.md` and `docs/user/add-a-machine.md` describe the job and the chip; the comment in `automaticPullSafety.ts` names the new rule.

## Approach

**Repository set (server).** `ProjectSync.scan` stops calling `handoffGit.discover`. It reads `readFolderLayoutWithLinks(root)` (the walk the Environment page and worktrees use: three levels, a 5,000-folder budget, stops at a checkout, skips dot and dependency folders) and lists `.` plus each nested clone whose real path equals its path under the root, so nothing reached through a link is listed. `syncRepositories` then checks each one as today (`isLinkedWorktree`, clone staging) and additionally that Git's top level is the folder, else `unread`. The root must still be a repository. `handoffGit.discover` is untouched.

**Status (contract and server).** `ProjectSyncRepositoryStatus` gains the optional fields. `readRepositoryStatus` returns the count it already computes and reads `@{upstream}`, `rev-list --left-right --count`, and `refs/remotes/origin/HEAD`, all local.

**Chip (web).** `machineSyncFact` compares commits and branches for the count, takes each side's uncommitted files as that side's fact, and returns a summary plus per-repository lines for the tooltip. `machineRowState` adds the shown machine's note. `SYNC_PILL.differs` becomes neutral; a `limited` tone carries the warning colour.

**Keep-up job (server).** New `fleet/ProjectKeepUp.ts`: a parked loop (`forkParked`, first round 2 minutes after start, then every 15 minutes) that, per project with the resolved setting on, calls `ProjectSync.fetch`, keeps the steps planned `fast-forward` whose branch is origin's default, and calls `ProjectSync.run` with that fetch's id and no clones. It adds no new way to move a checkout: the ref transaction on HEAD, the clean-tree and in-use checks before and under the lock, and the readback are Sync's. The default-branch test is the job's own, taken from the fetch record. New project-scoped setting `keepCheckoutsCurrent`, modelled on `defaultAutoPull`.

**Why this reverses 1204 and 1604 D-01.** 1204's reason was that Git has no merge that pins the checked-out ref; Sync's guarded move (1390) answers that with a ref transaction held while `read-tree -m -u` runs. What remains is that a clean checkout may be in use by a terminal or IDE the app cannot see. `read-tree -m -u` refuses to write over a file that changed, so no edit is lost; the residual risk is files changing under a running build. The setting is the answer to that, and its default is D-01.

**SpecWeave.** `develop` already keeps the two defaults in memory (the installed 3.2.10 does not, so the fix reaches machines with the next SpecWeave release). This increment pins that with a byte-for-byte test and makes `write` end the file with a newline.

Rejected: skipping only `.claude/skills` in the handoff walk (most links are inside the clones, and the size limit fails anyway); a `git pull` or merge (can leave a half-merged tree); comparing machines by ahead and behind against origin alone (each machine's refs are as old as its last fetch); fast-forwarding any branch that has an upstream (a feature branch belongs to its thread).

Risks: Sync's dialog now lists and moves nested repositories (1435 D-02). A thread running in the project folder blocks every nested move, so a busy umbrella is fetched only. An older machine lists its root alone; AC-06 words that.

## Decisions

### Asked
- D-01 Default of "Keep checkouts up to date" (reverses 1204 and 1604 D-01) → on by default, with the per-machine and per-project switch ("Yes, go ahead and keep it on", Anton, December 23, 2026).

### Defaulted (change any before sw-do)
- D-02 A machine's own uncommitted files do not count against other machines (1435 D-05) → yes (reversible).
- D-03 Sync's dialog also lists and fast-forwards nested checkouts (1435 D-02) → yes, under the unchanged rules (reversible).
- D-04 Interval → 15 minutes, first round 2 minutes after start (reversible).
- D-05 Untracked files block an automatic move (1161 D-03) → yes.
- D-06 1435's `relate` call and popover → not built here; the tooltip lists repositories.

### Open
- none

## Tasks

### T-01 Sync lists the root and every nested repository
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ProjectSync.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/projectSyncScan.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ProjectSync.nested.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ProjectSync.scan.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/ProjectSync.nested.test.ts apps/server/src/fleet/ProjectSync.scan.test.ts apps/server/src/fleet/ProjectSync.service.test.ts

### T-02 Status carries uncommitted, upstream, ahead, behind and default branch
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/projectSync.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/projectSyncFacts.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ProjectSync.results.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/ProjectSync.results.test.ts

### T-03 Chip names the difference, neutral tone, own files on own row
- AC: AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/machineRowState.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/machineRowState.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/useProjectSyncMenu.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/useProjectSyncMenu.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/OrchestratorSwitcher.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/OrchestratorSwitcher.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectSyncDialog.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/sync/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/studio/machineRowState.test.ts apps/web/src/components/studio/useProjectSyncMenu.test.ts apps/web/src/components/studio/OrchestratorSwitcher.test.tsx apps/web/src/components/studio/projectSyncDialog.logic.test.ts apps/web/src/i18n/i18n.test.ts

### T-04 Keep-up job fast-forwards clean default-branch checkouts
- AC: AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ProjectKeepUp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ProjectKeepUp.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/ProjectSync.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/projectSyncRecord.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/apps/server/src/workspace/automaticPullSafety.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/ProjectKeepUp.test.ts

### T-05 Setting "Keep checkouts up to date"
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/projectSettings.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectDefaultsSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearchItems.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearch.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/projectOverrideRows.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/shared/src/projectSettings.test.ts apps/web/src/i18n/i18n.test.ts

### T-06 Docs say what the job and the chip do
- AC: AC-12 | Files: repositories/anton-abyzov/specwithcode/docs/user/moving-a-project.md, repositories/anton-abyzov/specwithcode/docs/user/add-a-machine.md | Test: cd repositories/anton-abyzov/specwithcode && grep -q "Keep checkouts up to date" docs/user/moving-a-project.md

### T-07 SpecWeave reads metadata without writing it
- AC: AC-10 | Files: repositories/anton-abyzov/specweave/src/core/increment/metadata-manager.ts, repositories/anton-abyzov/specweave/tests/unit/increment/metadata-manager-read-pure.test.ts | Test: cd repositories/anton-abyzov/specweave && npx vitest run tests/unit/increment/metadata-manager-read-pure.test.ts

### T-08 Umbrella ignores its secret and cache files
- AC: AC-11 | Files: .gitignore | Test: git check-ignore -q .specweave/project/credentials.json && git check-ignore -q 7c26eff7f179c10eafa01c9702430c82366cc958.json
