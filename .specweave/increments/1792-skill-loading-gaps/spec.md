# Fix the skill loading gaps found on M5

## Problem

The verification for 1781 (`.specweave/increments/1781-skills-used-per-thread/reports/2026-12-11-skill-loading-across-providers-m5-fe99cd-115458.md`) left five gaps open. Scouting on December 11, 2026 confirmed each root cause:

- **Copilot Enterprise.** When `COPILOT_HOME` is not `~/.copilot`, the Copilot CLI reads neither `~/.copilot/skills` nor `~/.agents/skills`. In a project folder the second account gets 11 skills, the first 36. The CLI supports `COPILOT_SKILLS_DIRS` for extra folders.
- **Muse.** Muse trusts a workspace only by exact root. Its trust file lists the home folder only, so every project and worktree is untrusted and their skills are skipped. The app never passes `--trust-workspace`.
- **Worktrees.** Git worktrees carry only committed files, so the umbrella's gitignored skills are in 0 of 96 thread folders. A thread whose folder is only the app repository's worktree has none of the umbrella's skills (102 threads). Nothing links skills after a worktree is created.
- **Stale sw-* skills.** The umbrella's `.claude/skills/sw-*` are symlinks, and SpecWeave refuses to write through a symlink, so no update ever refreshed them. 6 of 9 differ from SpecWeave 3.2.8, and sw-grill-me is missing.
- **vskill and the Skills page.** The Claude-field strip leaves orphan YAML lines; the lock does not say which agents a skill was installed for; a missing version is stored as 1.0.0; the app prefers the top-level `version` over `metadata.version`; a file written within 2 seconds of an install counts as current whatever it says; a private source behind the wrong sign-in reads as "not found"; fleet installs run an unpinned vskill.

## Scope

In: the fixes below in the app, vskill and the umbrella; a vskill release; reviews; headless or command proof on M5.

Out, with reason: writing Muse's trust file or filling the new Muse setting (the owner's trust decision); giving the M5 GitHub sign-in access to the private skills repo (auth); reinstalling the six Claude-only skills for all agents (the owner's choice); a periodic update check, flat plugin skill folders and re-hashing every copy after an install (larger, next increment); a SpecWeave `skills check` command (next increment); Cursor, Grok, OpenCode and Pi, which have no sessions on M5 and stay unknown; other machines.

## Acceptance Criteria

- [ ] AC-01: A Copilot instance whose `COPILOT_HOME` is set and is not the default home starts its sessions, probe and skill reads with `COPILOT_SKILLS_DIRS` holding the absolute `~/.agents/skills` and `~/.copilot/skills`, added to any value the instance already sets, without duplicates; the default home and other agents are unchanged; the Skills page lists `~/.agents/skills` for a Copilot instance only when that instance can read it.
- [ ] AC-02: The Muse provider has a setting "Folders Muse may trust", empty by default. Muse is started with `--trust-workspace`, and its skills are listed with it, only when the thread folder is one of those folders or inside one (real paths, on a path boundary). With the setting empty nothing changes, and the app never writes Muse's trust file.
- [ ] AC-03: When a thread starts or runs a turn in a folder that is not the project folder, each skill folder that exists in the project's skill roots and is missing in the thread folder is linked there: never overwriting, replacing only a dangling link, a junction on Windows. Links never show in `git status`: already ignored paths are left alone, others get a tagged rule in the repository's local exclude file. A thread folder that is only a nested repository's worktree gets the project's skills the same way. Skills named in `.agents/skills/.no-worktree-links` are skipped. A failure never blocks the launch or the turn.
- [ ] AC-04: The umbrella's sw-* skills are real copies in `.claude/skills` and `.agents/skills`, equal to what SpecWeave 3.2.8 installs, with sw-grill-me present; a dry run of the installer reports nothing to write.
- [ ] AC-05: vskill strips a Claude-only key together with its block, so the shared copy parses to the same values as the source; the app's comparison does the same. A lock entry records the agents it was installed for, `update` keeps to them, and a missing source version is marked as not declared. The obsidian-brain source carries one version. The change is released.
- [ ] AC-06: The Skills page reads `metadata.version` before `version`; a file written at install time no longer counts as current when the lock's version and the file's version differ, and the page says so; a repository saved as private that answers "not found" through gh reads as needing a sign-in with access; a skill installed for Claude Code only is marked; fleet installs run a pinned vskill version.
- [ ] AC-07: Each pull request was reviewed by Gemini 4 Neon with findings rechecked, required CI is green and it is merged. A report lists what was fixed, what is the owner's choice with its exact one-line step, and what stays unknown.

## Approach

1. App (`repositories/anton-abyzov/specwithcode`, one PR). New files: `apps/server/src/provider/acp/CopilotPersonalSkillDirs.ts`, `apps/server/src/provider/muse/MuseWorkspaceTrust.ts`, `apps/server/src/project/worktreeProjectSkills.ts`. Mount lines only in files near or over 1,500 lines (`AcpRegistryDriver.ts` is at 1,495: one wrapped call; `AcpRegistryAdapterV2.ts`, `ThreadLaunchService.ts`, `ProjectEnvironmentRuntime.ts`). Version and sync fixes in `projectSkillsInventory.ts`, `SkillRepoSources.ts`, `fleetSkills.ts` and the contracts beside them.
2. vskill (`repositories/anton-abyzov/vskill`, one PR): `src/installer/frontmatter.ts`, new `src/lockfile/entry-agents.ts`, `src/lockfile/types.ts`, `src/utils/version.ts`, small call-site lines in `src/commands/add*.ts` and `update.ts`, the obsidian-brain source. Then `bash scripts/release/release.sh ship vskill` and `verify`.
3. Umbrella: remove the 9 tracked sw-* symlinks, run `specweave skills enable jev project sync`, commit the result. Never `specweave update` (it also rewrites instructions, hooks and plugin settings).
4. The app's vskill pin is the version current at merge; the release checklist gets a line to bump it.

Rejected: a symlink inside the Copilot account's own home (touches a folder that holds a separate sign-in; the env variable does the same and writes nothing); passing `--trust-workspace` always (trust runs hooks and plugin config before the model, so it is the owner's choice); copying skills into worktrees (copies go stale).

Risks: Codex may not follow a linked skill folder (unverified; check its list in an app worktree). The umbrella's existing worktrees keep the old sw-* links until they rebase. Older vskill versions drop the new optional lock fields when they rewrite an entry.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Copilot gets its personal skills through `COPILOT_SKILLS_DIRS` at run time; no file is written in an account's home.
- D-02: Muse trust is a setting the owner fills; the app ships it empty.
- D-03: All project skills are linked into thread folders, including private ones; the owner can name exceptions in `.agents/skills/.no-worktree-links`.
- D-04: `--agent claude-code` keeps meaning "Claude Code only"; the lock now says so and the page marks it.
### Open
- Owner's choices are listed in the final report with one line each.

## Tasks

### T-01 Copilot personal skills for an account with its own home
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/CopilotPersonalSkillDirs.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/CopilotPersonalSkillDirs.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/AcpRegistryDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpRegistryAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/projectSkillsNativeOverlay.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/projectSkillsNativeOverlay.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/acp/CopilotPersonalSkillDirs.test.ts apps/server/src/project/projectSkillsNativeOverlay.test.ts

### T-02 Muse trusted folders setting
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/muse.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/muse/MuseWorkspaceTrust.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/muse/MuseWorkspaceTrust.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/muse/MuseSkills.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/muse/MuseSkills.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/muse/MuseConnection.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/muse/MuseRuntime.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/MuseDriver.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/muse/MuseWorkspaceTrust.test.ts apps/server/src/provider/muse/MuseSkills.test.ts

### T-03 Link project skills into thread folders
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/worktreeProjectSkills.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/worktreeProjectSkills.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadLaunchService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectEnvironmentRuntime.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/worktreeProjectSkills.test.ts

### T-04 Skills page version and sync fixes
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/projectSkillsInventory.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/projectSkillsInventory.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/SkillRepoSources.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/SkillRepoSources.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/projectSkillRepos.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fleetSkills.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fleetSkills.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fleetSkillsGithubSource.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/projectSkillsInventory.test.ts apps/server/src/project/SkillRepoSources.test.ts apps/server/src/fleet/fleetSkills.test.ts

### T-05 vskill strip, lock agents, declared version and release
- AC: AC-05 | Files: repositories/anton-abyzov/vskill/src/installer/frontmatter.ts, repositories/anton-abyzov/vskill/src/installer/frontmatter.test.ts, repositories/anton-abyzov/vskill/src/lockfile/types.ts, repositories/anton-abyzov/vskill/src/lockfile/entry-agents.ts, repositories/anton-abyzov/vskill/src/lockfile/__tests__/entry-agents.test.ts, repositories/anton-abyzov/vskill/src/utils/version.ts, repositories/anton-abyzov/vskill/src/commands/add.ts, repositories/anton-abyzov/vskill/src/commands/add-lockfile.ts, repositories/anton-abyzov/vskill/src/commands/update.ts, repositories/anton-abyzov/vskill/plugins/personal/skills/obsidian-brain/SKILL.md | Test: npm --prefix repositories/anton-abyzov/vskill test

### T-06 Refresh the umbrella's sw-* skills
- AC: AC-04 | Files: .claude/skills/, .agents/skills/, .specweave/config.json | Test: no tracked symlink under .claude/skills; `diff -r` of each sw-* pair is silent; installer dry run writes 0

### T-07 Reviews, CI, merges and the report
- AC: AC-07 | Files: .specweave/increments/1792-skill-loading-gaps/reports/ | Test: Gemini 4 Neon review per PR; required CI green; PRs merged; specweave verify 1792; specweave complete 1792
