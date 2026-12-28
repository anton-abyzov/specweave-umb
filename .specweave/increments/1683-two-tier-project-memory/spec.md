# 1683 Two-tier project memory: CORE.md, search-first topic files and a weekly Dream

## Problem

Every new thread, compaction and non-receipt provider turn receives the whole `MEMORY.md` index plus a `memory_inventory` file list. In the `specweave` project that is about 24,500 characters (22,272 + about 2,200), about 4,000 characters short of silently truncating, while about 90% of threads never read a memory file. 53 of 182 topic files are not in the index, the inventory cuts off after about 42 names, nothing marks a note as replaced or expired, and `MEMORY.md` is edited more than 3 times a day, which makes it the main merge hotspot between machines.

Design source: `.specweave/reports/threads/2026-12-06-redesigning-specwithcode-project-memory-ae9ba0-c65c4a.md` (option E). The owner approved it on December 6, 2026 with "Build it, keep every old file".

## Scope

In: what the project context snapshot carries for memory; optional frontmatter on memory files; local read counts; knowledge search filtering and ranking; a weekly consolidation routine that never deletes; migrating the `specweave` project's memory; docs and the Memory panel's wording.

Out: a new sync protocol (files stay the sync unit); merging topic clusters by hand (the Dream routine's job over the following weeks); moving off-topic files to other projects; a memory catalog UI with status filters; semantic (embedding) search.

## Acceptance Criteria

- [ ] AC-01: A project that has `CORE.md` gets one `memory_core` section with its text, at most 4,500 characters, and no `memory_index` or `memory_inventory` section; an agent write of `CORE.md` above 4,500 characters is refused with a message that says to move detail into a topic file
- [ ] AC-02: A project without `CORE.md` gets `MEMORY.md` trimmed to whole lines within 4,500 characters with a line naming how to read the rest, and no `memory_inventory`; a `MEMORY.md` that fits is delivered unchanged
- [ ] AC-03: A memory file's optional frontmatter (`kind`, `status`, `supersedes`, `superseded_by`, `expires_at`, `tags`) is parsed; a file without it is `active` with its kind taken from its name prefix; an agent write with an unknown `status` or an unparseable `expires_at` is refused
- [ ] AC-04: Knowledge search leaves out memory files that are `superseded`, `expired`, `archived` or past `expires_at` by default, returns them with `status: "all"`, and each memory hit reports its status and its `supersedes` and `supersededBy` pointers
- [ ] AC-05: Among equal text matches, a more recently changed document ranks above an older one and a memory file read more often on this machine ranks above one never read; read counts are kept per machine, never synced, and rise on `studio_project_memory_read` and on a knowledge read of a memory document
- [ ] AC-06: Projects past 30 memory files get one weekly "Memory Dream" routine, set up once and left as the person changed or removed it; its prompt forbids deleting or emptying files and only marks notes `superseded` or `expired` with a pointer, and it keeps `CORE.md` within the cap; the routine is also a template any project and the personal assistant can add
- [ ] AC-07: In the `specweave` project every file that existed before the migration still exists, replaced or expired notes carry a status and a pointer, and a `CORE.md` of at most 4,500 characters built from the standing rules is in place; the owner sees its text before it is written
- [ ] AC-08: Memory sections of a full snapshot for the `specweave` project shrink by at least 75%, measured on a real thread's snapshot before and after

## Approach

All code is in `repositories/anton-abyzov/specwithcode`.

1. **Frontmatter and core text** (`packages/shared/src/projectMemoryMeta.ts`, new). A small flat parser: only the leading `---` block, the six known keys, unknown keys ignored (existing files carry `name`, `description`, `type`, `metadata:`). `kind` falls back to the name prefix (`decision_`, `reference_`, `feedback_`, `project_`, `user_`). Exports `PROJECT_MEMORY_CORE_NAME = "CORE.md"`, `PROJECT_MEMORY_CORE_CHARACTER_LIMIT = 4_500`, `memoryMetaOf`, `memoryMetaProblem`, `isMemoryHidden(meta, today)` and `trimToWholeLines`.
2. **Snapshot** (`ProjectContextSnapshot.ts`, `ProjectWorkspaceService.ts`). `memory_core` when `CORE.md` exists, else `memory_index` trimmed. `memory_inventory` goes; files holding conflict markers from two machines are named inside the memory section instead, so they stay visible. The role lines say where standing rules go and that the rest is searched. The floor that keeps memory from being starved by a long goal applies to both names.
3. **Knowledge index** (`knowledgeIndex.ts`, `ProjectKnowledge.ts`, contracts). Schema version 2 adds `status`, `memory_kind`, `expires_at`, `supersedes`, `superseded_by` to `documents`; a version-1 file is derived data and is rebuilt. `CORE.md` is not indexed, like `MEMORY.md`. The SQL filters hidden notes and returns candidates with their BM25 score; ranking is finished in TypeScript: `bm25 × kindWeight × (0.65 + 0.35·e^(−days/30)) × (1 + 0.15·ln(1 + reads))`. Hidden notes also leave the inline view of a small project.
4. **Read counts** (migration `079_ProjectMemoryStats.ts`). `project_memory_stats(project_id, name, read_count, last_read_at)` and `project_memory_dream(project_id, set_up_at)` in the state database, never exported by `LinkedMemorySync`. Counted in the MCP handlers only, so a person browsing the Memory panel does not skew ranking.
5. **Dream** (`packages/shared/src/routineTemplates.ts`, `apps/server/src/project/MemoryDreamSetup.ts`). A `/memory-dream` command that expands at run time like `/proactive-briefing`, a template, and a setup loop modelled on `AideBriefingSetup` (once per project, marker row, weekly Sunday 03:00, project default model, skipped when the project has no default model, is archived or is a chat).
6. **Migration of the `specweave` project** through the memory tools on the live app, after merge: write `CORE.md`, add `status` and `superseded_by` to replaced or expired notes. No file is deleted or renamed.

Rejected: a hard reject of oversize `CORE.md` inside `writeMemory` itself (a sync from another machine or the person's own edit must not fail; the snapshot bounds whatever is stored). Counts of active files in the context line (each new file would re-send the section).

Risks: a project with a long `MEMORY.md` and no `CORE.md` loses the tail of its index from context until its Dream runs or someone writes `CORE.md`; the trimmed section says how to read the rest and search covers every file. The proposed `CORE.md` holds private working rules, so it is shown to the owner as a saved report, not in the public repository's pull request.

## Decisions

### Asked
- D-01 Build option E, and what happens to old files? → "Build it, keep every old file" (owner, December 6, 2026): nothing is deleted, by migration or by the Dream.

### Defaulted (change any before sw-do)
- D-02 The Dream is set up by the app only for projects past 30 memory files; smaller ones add it from the templates. A weekly run costs tokens, and a small memory has nothing to consolidate.
- D-03 Fallback cap for `MEMORY.md` without `CORE.md` equals the `CORE.md` cap, 4,500 characters.
- D-04 The proposed `CORE.md` is shown in a saved report linked from the thread, not pasted into the public pull request, because it holds private working rules. The pull request states its size.
- D-05 Statuses: `active`, `superseded`, `expired`; `archived` is accepted as a synonym of hidden for notes other tools wrote.
- D-06 Read counts rise only on agent tool reads.

### Open
- none

## Tasks

### T-01 Frontmatter parser and core constants
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/projectMemoryMeta.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/projectMemoryMeta.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/projectMemoryMeta.test.ts

### T-02 Snapshot carries CORE.md or a trimmed index, no inventory
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextSnapshot.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextBudget.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextDelivery.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/LinkedMemorySync.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectWorkspaceService.test.ts apps/server/src/project/ProjectContextBudget.test.ts apps/server/src/project/ProjectContextDelivery.test.ts

### T-03 Read counts, write guards and the memory tools
- AC: AC-01, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations/079_ProjectMemoryStats.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectMemoryStats.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/projectMemory/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/projectMemory/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/projectMemory/handlers.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/projectMemory/handlers.test.ts

### T-04 Search hides replaced notes and ranks by recency and use
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/projectKnowledge.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/knowledge/knowledgeIndex.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/knowledge/knowledgeRanking.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/knowledge/knowledgeRanking.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/knowledge/ProjectKnowledge.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/knowledge/ProjectKnowledge.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/projectKnowledge | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/knowledge

### T-05 Weekly Memory Dream routine
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/routineTemplates.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/routineTemplates.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/MemoryDreamSetup.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/MemoryDreamSetup.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/MemoryDreamSetup.test.ts packages/shared/src/routineTemplates.test.ts

### T-06 Docs and the Memory panel's wording
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/docs/studio/project-knowledge.md, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectContextDelivery.md, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectMemory.tsx | Test: node node_modules/typescript/bin/tsc --noEmit --project apps/web/tsconfig.json

### T-07 Pull request, review on Gemini 4 Neon, merge
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode | Test: gh pr checks --repo anton-abyzov/specwithcode --required

### T-08 Migrate the specweave project's memory and measure
- AC: AC-07, AC-08 | Files: .specweave/increments/1683-two-tier-project-memory/reports | Test: test -s .specweave/increments/1683-two-tier-project-memory/reports/migration.md

### T-09 Verify and close 1683
- AC: AC-07, AC-08 | Files: .specweave/increments/1683-two-tier-project-memory | Test: specweave verify 1683-two-tier-project-memory
