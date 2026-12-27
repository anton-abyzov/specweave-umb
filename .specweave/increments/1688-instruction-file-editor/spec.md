# Edit and draft the project's AGENTS.md in the app

## Problem

A project's standing rules live in two places, and the app shows only one. Project settings › Memory has a "Project instructions" box (`apps/web/src/components/studio/ProjectWorkspaceSettings.tsx`) whose text the app stores and adds to project context. The repository's own instruction file (`AGENTS.md`, or `CLAUDE.md`), which every tool reads, is not shown or edited anywhere: `GitManager.ts` reads it only for commit messages. A person who wants to change what Codex, Copilot, Gemini and Claude all read must leave the app, and a new project starts with no file at all unless `specweave init` wrote one.

The owner asked (December 6, 2026) to follow the Claude Code desktop app's new instructions editor with a checked draft, built in our own design. Study and guards: `.specweave/increments/1686-simpler-process-agent-rules/reports/2026-12-06-claude-code-desktop-study-copy-ed7329-e37b11.md` (sections 2, 3, 6) and `reports/rea-findings.md` (section 1). No code, prompt text or wording is taken from the other product.

## Scope

In: a "Repository instruction file" section in project settings › Memory for projects with a folder; server read, safe save and "Draft for me"; a per-project store of each drafted rule's source; a settings search entry; unit tests and a headless screenshot.

Out: committing the file; editing from a thread's worktree (the section edits the project folder's file); personal or user-level instruction files; `.claude/` nested files; merging a draft into existing text; the personal assistant project and projects without a folder; translation (the neighbouring strings in this dialog are plain English).

## Acceptance Criteria

- [x] AC-01: Project settings › Memory shows a "Repository instruction file" section that names the file it will write before any typing: `AGENTS.md` when it exists or when neither file exists, `CLAUDE.md` only when it is the sole file and does not import `AGENTS.md`, and `AGENTS.md` when `CLAUDE.md` only imports it. The section and the "Project instructions" box each say how they differ (a file in the repository every tool reads; text only Persi adds).
- [x] AC-02: Save writes on the project's own machine, only inside the project root after symlinks are resolved (a link that leaves the root is refused), creates a file only when none exists, rewrites one only when its hash still matches what was read, keeps the byte order mark and line endings, refuses more than 512 KiB, and never commits.
- [x] AC-03: When the file changed on disk since it was read, nothing is overwritten: the section shows a conflict and the person chooses between loading the file from disk and saving their text over it.
- [x] AC-04: Save is a guarded RPC (`filesystem:write`) and Draft is a guarded RPC (`orchestration:operate` and `filesystem:read`); the server refuses each without its scope before the handler runs, and the matching control is off with the reason shown.
- [x] AC-05: "Draft for me" is offered only while the file is empty or missing. The server samples the folder under fixed caps per kind and in total, honours `.gitignore`, skips secret-named files and symlinks, and makes one model call without tools on the project's Daily track entry or default model, falling back to the project's text generation model when that provider cannot generate text, and saying so plainly when no model can. Stop cancels the call.
- [x] AC-06: A drafted rule is kept only when its named file was in the sample and its quote is found in that file's sampled text; at most 6 one-line rules. Lines that grant permissions, name credentials, hosts or network commands, import another file (`@path`), or tell the agent to skip a check or a review are left out and counted with the reason, never shown as rules.
- [x] AC-07: The draft appears as a list of editable one-line rules, each with its source file and a remove control, plus "Add a line"; nothing is written until the person presses Save, which writes `- rule` lines.
- [x] AC-08: The app keeps each drafted rule's source in its own store, not in the file. On a later read, a rule still in the file shows its source, or "source line no longer found" when the quote is gone from that file. The section is found by settings search.

## Approach

Server (`apps/server/src/project/`):

1. `InstructionFile.ts` (pure helpers plus file work): `chooseInstructionFile`, `decodeInstructionBytes`/`encodeInstructionText` (BOM, CRLF), `instructionFileHash` (sha256 of the bytes), containment after `realpath`, exclusive create (`wx`), temp file plus rename for a rewrite after a re-read hash check.
2. `InstructionSample.ts`: probes a fixed list of file names and folders (never a whole-repository listing, which a large dot folder would exhaust), drops what `git check-ignore` reports as ignored, picks by kind under byte and count caps; regular files only.
3. `InstructionDraft.ts`: builds the prompt (sampled text inside nonce-fenced data blocks), verifies quotes, filters risky lines.
4. `ProjectInstructionFileService.ts`: `read`, `save`, `draft`, and the source store (`<stateDir>/instruction-rule-sources/<hash of project id>.json`).
5. `TextGeneration`: a new optional `generateInstructionRules` on the shared runner, forwarded by the Codex managed and OpenCode wrappers. ACP registry instances (Copilot, Gemini) provide no application text generation, so they fall through to the next candidate.
6. Contracts: `packages/contracts/src/projectInstructionFile.ts`, three RPCs in their own group `WsProjectInstructionFileRpcGroup` (the core group is at the type-depth limit), scopes in `CLIENT_GUARDED_RPC_SCOPES` and the server table, `RPC_AGGREGATES`.

Web: `ProjectInstructionFile.tsx` (new) rendered above "Project instructions"; atoms in `packages/client-runtime/src/state/projectWorkspace.ts`; Stop uses the command's abort signal, which interrupts the RPC and so the provider process; a row in `projectSettingsSearch.logic.ts`.

Rejected: reusing `projects.writeFile` (takes a client `cwd`, has no hash check for text files and is not client-guarded); a database table for sources (a schema migration for a small list); showing flagged lines as rules with a warning (a hostile line would still be one click from the file).

Risk: the risk filter is a word list and will leave out some honest rules ("never skip the pre-commit hook"). The person can type such a line with "Add a line". The real guards are the tool-less call and the person's Save on a visible list.

## Decisions

### Asked
- none (the product decisions came with the task)

### Defaulted (change any before sw-do)
- D-01 Remote projects: the destination machine does the read, the draft and the write. Every RPC is sent to the project's own environment, so a project on another machine is edited there.
- D-02 Draft model: the project's Daily track first entry (or its default model when the project is not on tracks), then the project's text generation model. A candidate is skipped when its provider has no application text generation (ACP registry instances today). The result names the model used.
- D-03 Risky lines are left out, not flagged in place: the section shows how many were left out and why, with their text read-only. A person may type one by hand.
- D-04 Sample caps, chosen for a prompt of about 10,000 tokens (bytes per file × files): README 8,192 × 1; contributor guides 6,144 × 2; other agent files 4,096 × 3; manifests 3,072 × 4; lint and tool settings 1,024 × 6; CI files 2,048 × 3; 40,960 in total. No source files are sampled.
- D-05 The sample probes named files at the root and in `.github/`, `.github/workflows/`, `.cursor/rules/`, `docs/` (at most 200 entries read per folder). `.gitignore` is honoured through `git check-ignore`; a folder that is not a repository has no ignore rules to honour.
- D-06 A rule: one line, at most 200 characters, control and invisible characters removed; its quote at least 12 characters and found in the sampled text after whitespace is collapsed.
- D-07 Sources never come from the client. The draft keeps each rule's source and quote on the server under a rule id; Save sends ids with the edited text. They are stored per project in the server's state folder as JSON (at most 50), and a source path is re-checked by the sample's own rules on every read.
- D-08 The conflict choice is "Load the file from disk" or "Save my text over it"; no automatic merge.
- D-09 The draft call runs in an empty temporary folder with a 90 s limit, so a provider CLI cannot pick up the project's own files or hooks. Runners that only ask the model not to use tools (Antigravity) are not used.
- D-10 Strings are plain English like the rest of this dialog.
- D-11 A model candidate is skipped only when it cannot run (no text generation on that provider, provider off, model not listed), never after a failed run. With no candidate left the draft is refused with "no model here can draft".
- D-12 A file that is not UTF-8, is a directory or link target outside the root, or is over 512 KiB is shown as not editable with the reason; it is never rewritten.

Proof limits: Copilot and Gemini run through ACP registry instances, which have no application text generation, so a project whose only providers are those gets the "no model" refusal until such a path exists. Codex's one-shot call runs in a read-only sandbox without network, not without a shell; it is given an empty folder.

### Open
- none

## Tasks

### T-01 Contracts and scopes
- AC: AC-04 | Files: [repositories/anton-abyzov/specwithcode/packages/contracts/src/projectInstructionFile.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/rpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectInstructionFileRpc.test.ts

### T-02 File choice and safe save
- AC: AC-01, AC-02, AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/project/InstructionFile.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/InstructionFile.test.ts] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/InstructionFile.test.ts

### T-03 Sample, draft check and risk filter
- AC: AC-05, AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/project/InstructionSample.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/InstructionDraft.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/InstructionSample.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/InstructionDraft.test.ts] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/InstructionSample.test.ts apps/server/src/project/InstructionDraft.test.ts

### T-04 Service, text generation method, handlers and source store
- AC: AC-02, AC-05, AC-08 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectInstructionFileService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectInstructionFileService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectInstructionFileRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectInstructionFileRpc.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/textGeneration/TextGeneration.ts, repositories/anton-abyzov/specwithcode/apps/server/src/textGeneration/TextGenerationOperations.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectInstructionFileService.test.ts apps/server/src/project/ProjectInstructionFileRpc.test.ts

### T-05 Editor section, draft list and settings search
- AC: AC-01, AC-03, AC-04, AC-07, AC-08 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectInstructionFile.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectInstructionFile.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectSettingsSearch.logic.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectWorkspace.ts] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/ProjectInstructionFile.test.tsx apps/web/src/components/studio/projectSettingsSearch.logic.test.ts

### T-06 Builds, headless screenshot and docs
- AC: AC-07 | Files: [repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mocks.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/instruction-file-check.mjs, repositories/anton-abyzov/specwithcode/docs/studio/instruction-file.md] | Test: cd repositories/anton-abyzov/specwithcode && node apps/server/scripts/cli.ts build && cd apps/web && node ../../node_modules/vite-plus/bin/vp build
