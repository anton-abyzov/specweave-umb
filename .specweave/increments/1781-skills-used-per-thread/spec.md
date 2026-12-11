# Show which skills and versions each thread and its subagents used

## Problem

The owner cannot see which skills a thread used, which version ran, or what its subagents and delegated workers used. He also suspects skills do not load well across providers and models.

The verification of December 10, 2026 on M5 (`reports/2026-12-11-skill-loading-across-providers-m5-fe99cd-115458.md`) confirms both:

- The only "used" view is the composer popover's "Used in this session" group. It runs in the browser, accepts only Claude's `Skill` tool (`packages/shared/src/toolActivity.ts:22`), reads only the loaded part of one thread, and shows today's version.
- 95% of threads that used a skill are child threads (269 of 284), so a parent shows almost nothing. Copilot (200 loads), Gemini CLI (207) and Muse (50) loads are never recorded. No item stores a folder, version or hash.
- Claude names project skills `specweave-umb:sw-review` in umbrella worktrees (47 of 141 calls); the app lists them as "Not in this list".
- The app lists 0 skills for Gemini CLI and none for Muse, though both load skills.
- Review workers in an app-only worktree are told to load sw-review, which is not there (4 recorded failures, 102 threads exposed).

## Scope

In:

- One shared detector of skill use for every provider that gives a signal: Claude `Skill`, Copilot skill tool, Gemini `activate_skill`, Muse read-skill, and a read of a `SKILL.md` (Codex, Antigravity and others) marked as a read, not a certain use.
- A stamp on the tool item when it arrives on the server: skill name, how it was detected, folder, version from the file and content hash.
- A server read that rolls a thread's skill uses up over its native subagents and delegated workers, including history from before the stamp (version "not recorded").
- A "Skills" menu in the thread header, the version on the timeline's skill row, and a skills line on the board's increment view.
- Fixes: one name rule for Claude's prefixed names; skill discovery for Gemini CLI by folder scan; skill discovery for Muse with its "untrusted" state shown; the review brief names the skill's folder when the worker's folder lacks it.
- Headless UI check with screenshots, Gemini 4 Neon review, CI, merge.

Out: vskill changes (lock format, field strip, plugin path, update timer); refreshing the umbrella's sw-* copies; seeding gitignored project skills into worktrees; changing Copilot Enterprise's home or Muse's trust file (owner's settings); mobile; other machines. These are listed in the report for follow-up.

## Acceptance Criteria

- [x] AC-01: The shared detector returns the skill name and detection kind for a Claude `Skill` call, a Copilot skill tool call (`Using skill: X` or `input.skill`), a Gemini `activate_skill` call (name and folder from its text), a Muse read-skill call (ok only) and a completed read of a path ending in `/SKILL.md` (tool or shell); it returns nothing for failed calls, greps, edits and other tools. Fixtures are real payload shapes from M5.
- [x] AC-02: One name rule maps `specweave-umb:sw-review` and `sw-review` to the same skill and keeps plugin and `anthropic-skills:` namespaces; the composer popover's used group and the new views use it, so a prefixed use marks the listed skill as used.
- [x] AC-03: When a tool item that is a skill use reaches the server, the stored item carries an optional `skillUse` with name, kind, folder, file version and content hash, resolved at that moment; a replay or projection rebuild keeps the stored values; a skill that cannot be resolved is stored with null folder, version and hash; items without a skill use are unchanged, and an older client still decodes the item.
- [x] AC-04: A server read returns, for up to 100 thread ids, each thread's skill uses rolled up over its native subagents and delegated workers at any depth: skill, version and hash at use (or "not recorded" for older items), kind, count, last use, provider, and which thread used it (itself, subagent or worker). It reads all stored items, not the client's window. It needs the same permission as reading the thread.
- [x] AC-05: The thread header shows a Skills control with the count of distinct skills; its menu lists each skill with its version at use, the short hash, who used it and how often, groups reads apart from certain uses, and says "No skill use recorded" with a note that some providers give no signal, never a bare "none". Both header variants show it.
- [x] AC-06: The timeline's skill row shows the version at use when the item carries one.
- [x] AC-07: The board's increment view lists the skills its threads used, with versions, from one batched read.
- [x] AC-08: The app lists Gemini CLI's skills from its folders (`.gemini/skills` and `.agents/skills` in the thread folder and its parents up to the repository root, `~/.gemini/skills`, `~/.agents/skills`, honouring `GEMINI_CLI_HOME`) when the agent advertises none.
- [x] AC-09: The app lists Muse's skills from `muse skills list --json` for the thread folder; when Muse reports the folder's skills as untrusted, the list says so; a missing or failing command yields an empty list and no error.
- [x] AC-10: A review brief says "Load the sw-review skill" as today when the worker's folder has it, and otherwise names the absolute `SKILL.md` path in the project folder to read, or omits the line when the project has none.
- [x] AC-11: A headless UI check renders the header menu, the timeline row and the board line on synthetic data in light and dark, asserts their text, and saves screenshots in `reports/`. Gemini 4 Neon reviewed the change, findings were rechecked, required CI is green and the PR is merged.

## Approach

All paths are under `repositories/anton-abyzov/specwithcode/`. Files over 1,500 lines get mount lines only.

1. Shared: new `packages/shared/src/skillUse.ts` with `detectSkillUse(item)` and `skillNameKey(name)`; `claudeSkillInvocation` stays and delegates.
2. Contracts: optional `skillUse` in `OrchestrationV2DynamicToolExtraFields` and on command execution items (`packages/contracts/src/orchestrationV2.ts`); new `packages/contracts/src/threadSkillUses.ts` for the read.
3. Server stamp: new `apps/server/src/orchestration-v2/skillUseStamp.ts`, one mount line in `ProviderEventIngestor.ts` before the `turn-item.updated` event is emitted. It resolves the folder from the detector's path, else from the provider's skill list for the session folder, then reads the file once (`projectSkillsScan.readSkillFileFacts`) for version and hash. The stamp is in the event, so a rebuild cannot rewrite it. A failure to resolve never blocks the item.
4. Server read: new `apps/server/src/project/threadSkillUses.ts` walks `orchestration_v2_projection_subagents` from each thread through `child_thread_id` (recursive query), reads tool items of those threads, uses the stamp when present and the detector otherwise. RPC `projects.threadSkillUsesRead` beside `threadIncrementProgressRead`.
5. Web: new `apps/web/src/components/chat/SkillsUsedMenu.tsx` and `.logic.ts`, mounted in `ChatHeader.tsx` and `studio/shell/ProjectThreadHeader.tsx`; a version tag on the skill row (helper in a new file, mount in `MessagesTimeline.tsx`); a skills line in `BoardIncrementView.tsx`; the popover's name match uses `skillNameKey`.
6. Discovery: new `apps/server/src/provider/acp/GeminiCliSkills.ts` used by the ACP registry driver when the agent is Gemini CLI and advertises no skills; new `apps/server/src/provider/muse/MuseSkills.ts` wired into the Muse driver.
7. Review brief: `OrchestratorMcpService.ts:958-963` picks its wording through a new small helper that checks the worker's folder and the project folder.

Why the header: skill use is a fact about the whole thread and its children, and the header already holds the subagent chip, so the roll-up has one fixed, always visible place. The timeline answers "when and which version in this turn". The board answers "for this increment", and gets the same data through one batched read. Storing the stamp on the item needs no database migration.

Rejected: a new table with a migration (needs owner approval and adds a second source of truth); computing in the browser (cannot see child threads or old history); resolving the version in the projector (a rebuild would rewrite it with today's version).

Risks: detection of reads is a heuristic, so reads are labelled as reads. The stamp adds one small file read per skill use. Gemini's skill name is parsed from text and may change with its CLI; a miss degrades to no stamp.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Primary place is the thread header; the timeline row and the board line are secondary views of the same data.
- D-02: The stamp lives on the tool item, not in a new table, so no migration.
- D-03: The content hash is the version of record; the file's version number is shown when it has one.
- D-04: A read of a `SKILL.md` is listed under "Read", apart from certain uses.
- D-05: Copilot Enterprise's missing personal skills and Muse's untrusted project folder are reported, not changed: both are the owner's settings.
### Open
- none

## Tasks

### T-01 Shared skill-use detector and name rule
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/skillUse.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/skillUse.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/toolActivity.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ComposerSkillsPopover.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ComposerSkillsPopover.logic.test.ts | Test: cd repositories/anton-abyzov/specwithcode && npx vp test run packages/shared/src/skillUse.test.ts apps/web/src/components/chat/ComposerSkillsPopover.logic.test.ts

### T-02 Stamp skill use and version on the item at ingest
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/skillUseStamp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/skillUseStamp.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderEventIngestor.ts | Test: cd repositories/anton-abyzov/specwithcode && npx vp test run apps/server/src/orchestration-v2/skillUseStamp.test.ts

### T-03 Rolled-up skill uses read
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/threadSkillUses.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/index.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/rpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/threadSkillUses.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/threadSkillUses.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/projectWorkspaceRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/RpcInstrumentation.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectWorkspace.ts | Test: cd repositories/anton-abyzov/specwithcode && npx vp test run apps/server/src/project/threadSkillUses.test.ts

### T-04 Header menu, timeline version and board line
- AC: AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/SkillsUsedMenu.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/SkillsUsedMenu.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/SkillsUsedMenu.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ChatHeader.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectThreadHeader.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/board/BoardIncrementView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/board/BoardIncrementSkills.tsx | Test: cd repositories/anton-abyzov/specwithcode && npx vp test run apps/web/src/components/chat/SkillsUsedMenu.logic.test.ts

### T-05 Skill discovery for Gemini CLI and Muse
- AC: AC-08, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/GeminiCliSkills.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/GeminiCliSkills.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/AcpRegistryDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AcpRegistryProbe.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/muse/MuseSkills.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/muse/MuseSkills.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/MuseDriver.ts | Test: cd repositories/anton-abyzov/specwithcode && npx vp test run apps/server/src/provider/acp/GeminiCliSkills.test.ts apps/server/src/provider/muse/MuseSkills.test.ts

### T-06 Review brief names the skill where the worker can read it
- AC: AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/reviewSkillHint.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/reviewSkillHint.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts | Test: cd repositories/anton-abyzov/specwithcode && npx vp test run apps/server/src/mcp/reviewSkillHint.test.ts

### T-07 Headless UI check, review, CI and merge
- AC: AC-11 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/skills-used/, .specweave/increments/1781-skills-used-per-thread/reports/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp build --config apps/web/tests/skills-used/vite.config.ts && node apps/web/tests/skills-used/verify.mjs <reports dir>; Gemini 4 Neon review; required CI green; PR merged

### T-08 Verify and close 1781
- AC: AC-11 | Files: .specweave/increments/1781-skills-used-per-thread/reports/ | Test: specweave verify 1781; specweave complete 1781
