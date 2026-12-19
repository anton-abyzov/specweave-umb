# New project creation works for every folder and Git case

## Problem

On December 4, 2026 the owner tested New project on a brand-new MacBook Air (home `/Users/annaabyzova`). He chose `~/Projects/FBLA trip quide` with Choose… (the macOS folder dialog). The browser listed the folder (together-we-go, video) and the footer said "Creates ~/Projects/FBLA trip quide/quorum on MacBook Air". Create project then failed with the toast "Could not create the project. The folder '/Users/annaabyzova/Projects/FBLA trip quide' does not exist on this device. Choose another folder." The error showed in a toast at the far corner of the window, not in the dialog. He asked for every path and Git case to work, a better dialog, and a view on whether a project needs a root folder at all (Claude Desktop now picks an environment plus a folder per session).

### Root cause (most likely; see proof limit)

Every path in the browse and create contracts is a `TrimmedNonEmptyString` (`packages/contracts/src/filesystem.ts`, `packages/contracts/src/project.ts`). Decoding strips leading and trailing whitespace. A folder whose name ends with a space (`FBLA trip quide `, easy to type in Finder) therefore breaks:

1. Choose… returns the real path `…/FBLA trip quide `. The browse request ends in `/`, so the trim does not touch it, and the server lists the real folder.
2. The server answers `parentPath: "…/FBLA trip quide "`. The client's decoder trims it to `…/FBLA trip quide`, and that becomes the picker's choice. The breadcrumb cannot show a trailing space, so nothing looks wrong.
3. The server preview ("Creates or Uses") for the trimmed path fails. The client silently falls back to its own guess, so the footer still says "Creates …".
4. Create sends the trimmed `parentPath`. `stat` gets ENOENT, which maps to `parent_missing`, and the toast follows.

Reproduced on December 4: `Schema.decodeUnknownSync(ProjectCreateNewInput)({ parentPath: "/Users/a/Projects/FBLA trip quide " })` returns `"/Users/a/Projects/FBLA trip quide"`, and so does `FilesystemBrowseResult.parentPath`. Entry `name` and `fullPath` are trimmed too, so clicking such a folder in the list fails as well ("does not exist"). Spaces inside a name, unicode, `~` and a trailing slash are handled correctly today. The new tests pin them.

Reproduced end to end on December 4 on the released 1.1.33 build with a scratch data folder: a parent named `Trip notes ` gives the owner's exact toast, and the fixed build creates the project (`reports/headless-check.md`). Proof limit: the real folder name on the MacBook Air is not confirmed yet. The owner was asked, through the coordinator, to run `ls -1 ~/Projects | cat -vet`.

Ruled out: `~` expansion (the client only sends server-resolved absolute paths, and the server refuses a literal `~`), percent-encoding (paths travel as JSON strings), and a check on the wrong machine (browse and create use the same `environmentId`).

## Scope

In: paths that keep their exact spelling through browse, New folder, preview and create. Server tests for every folder and Git case. Inline errors in the dialog, a footer that never claims "Creates" when the machine cannot use the folder, a quieter single-machine header, and a recommendation on root folders.

Out: sign-in and first-run (another worker owns them). Clone keeps a trimmed `destinationPath`, which is harmless because the destination ends in the repository's name. `studio_project_create`'s `parentPath` (typed by agents) still trims. Add existing folder refuses a folder whose own name has a space at either end, with the same words as New project. Any change to the project model. That waits for the owner's answer to D-01.

## Acceptance Criteria

- [ ] AC-01: A parent folder whose name has leading or trailing spaces, inner spaces, unicode (NFC or NFD), an emoji, a symbolic link or a trailing slash can be browsed, previewed and used for New project. The project is created in `<exact parent>/<slug>` on the chosen machine.
- [ ] AC-02: Browse, New folder, preview and create keep a path byte for byte on the wire (contracts and server). Older clients and servers still decode every message. A project folder whose own name ends in whitespace (binding an existing folder) is refused with words that say why and how to fix it, never "does not exist".
- [ ] AC-03: Server tests cover the folder and Git matrix: a missing parent, a file as parent, an empty folder, a folder named like the project, a non-empty non-Git folder, an existing repository (bound as is, its Git untouched), a folder inside a Git repository (new subfolder, own repository), a new folder with `git init` and a first commit, SpecWeave on and off, `~` refused, and a refused folder (`~/.ssh`).
- [ ] AC-04: A failed create shows its reason inside the dialog, next to Create project, naming the machine. It stays until the name, folder or machine changes, and the dialog stays open.
- [ ] AC-05: When the machine cannot read the folder being shown, the footer says so in the machine's own words and Create project stays off. A client guess never shows "Creates".
- [ ] AC-06: With one machine, the dialog shows "On MacBook Air (this device)" as one line instead of a one-button chooser. The project row says what will be made, without "the location chosen below". The ready hint is one short sentence.
- [ ] AC-07: The spec records a root-folder recommendation compared with Claude Desktop's environment-and-folder model, the owner's answer (D-01), and the follow-up increment that carries the model change.
- [ ] AC-08: A headless check on a scratch data folder (never the live app) creates projects through the real dialog in a parent whose name ends in a space and in one with unicode and inner spaces. Screenshots and a log are saved under `reports/`.

## Approach

1. `packages/contracts/src/baseSchemas.ts`: add `FilesystemPathString` (non-blank, not trimmed). Use it in `filesystem.ts` for browse `partialPath`, `cwd`, result `parentPath` and `homePath`, entry `name` and `fullPath`, outcome `path`, `FilesystemCreateDirectoryInput.parentPath` and its result `path`, and in `project.ts` for `ProjectCreateNewInput.parentPath`, `ProjectCreateNewResult.workspaceRoot` and `ProjectCreateFailure.folder`. Names a person types (project name, New folder name) stay trimmed. Wire compatibility: an older peer trims, which was the old behaviour. A newer peer accepts anything an older one sends.
2. Server: `ManagedProjectFolders` keeps the exact parent. Binding an existing folder whose basename has leading or trailing whitespace fails with a plain cause (project `workspaceRoot` stays a trimmed string everywhere else). The harness moves to `ManagedProjectFolders.test-fixtures.ts` so the matrix gets its own test file (the old file was over 1,500 lines).
3. Web: `NewProjectFolderPicker` reports a server preview error as a blocking state, not a guess. `useNewProject` hands the failure text back to the dialog. `ProjectCreationAction` shows it as an alert. `ProjectMachineChoice` renders one line when there is one machine. Copy changes in `ProjectCreationPreview` and the ready hint.
4. Typed input never reaches the wire padded: a browse starts only for text beginning with `/` or `~/`, and the folder asked for ends at the last separator (pinned in `packages/client-runtime/src/state/filesystem.test.ts`). `PathField` submits trimmed text.

Rejected: trimming only on the server and re-adding spaces on the client (cannot be recovered). Changing `workspaceRoot` everywhere (about 150 fields, stored events). A folder whose own name ends in whitespace is rare, so a clear refusal is cheaper and safe.

### Root folder: recommendation

Claude Desktop (code.claude.com/docs/en/desktop, December 2026): each Code session picks an environment (Local, Cloud, SSH) and a folder. When none is set, a session falls back to the home folder. Claude's chat Projects hold instructions and knowledge with no folder at all.

SpecWithCode already splits these. A chat has no project and gets its own hidden folder (1424, decision_chats_without_project). A project is goal, instructions, memory, Board, worktrees and SpecWeave. Those need one place on disk for `.specweave/`, the Board's source and worktrees, and every project already carries `additionalFolders` and `repositories`, which is Claude's "attach a folder or repository".

Recommendation: keep one root per code project, but stop making the person choose one. New project creates `~/Projects/<name>` by default, shown as one line with "Change…". "Add folders or repositories" (existing `additionalFolders` and `repositories`) can be attached at create time or later. Making the root fully optional (a project that is only an environment) would mean a new project kind with no `.specweave`, Board, worktrees or Git status, which SpecWithCode's chats already cover. That changes the project model, so it is D-01 and is not built here.

## Decisions

### Asked
- D-01: Should a project need a root folder? Asked on December 4 with ask_user. Recommended: keep one root but default it. → Owner, December 4, 2026: "I think we need to remove this mandatory project. Also, think about environments. I think we should have computer environments, but rethink with Gemini for Neon if we could implement something like VDS or some external virtual machines and use it somehow." The root folder becomes optional and projects get environments (this computer, another machine, an external VM or VPS). That is a project-model change, planned in its own increment (1643) and designed with Gemini 4 Neon. 1642 ships the path fix and dialog work.
### Defaulted (change any before sw-do)
- D-02: A project folder whose own name ends in whitespace is refused with a clear reason. A parent with one is fully supported (reversible).
- D-03: A failed create shows inline in the dialog only, no toast (reversible).
### Open
- none

## Tasks

### T-01 Exact paths on the wire
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/baseSchemas.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/filesystem.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/project.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/filesystem.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/contracts/src/filesystem.test.ts packages/contracts/src/project.test.ts

### T-02 Server folder and Git matrix
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ManagedProjectFolders.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ManagedProjectFolders.test-fixtures.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ManagedProjectFolders.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ManagedProjectFolders.paths.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/project/ManagedProjectFolders.paths.test.ts apps/server/src/project/ManagedProjectFolders.test.ts

### T-03 Dialog: inline errors, honest footer, one-machine line
- AC: AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useNewProject.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/CommandPalette.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/NewProjectFolderPicker.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectCreation.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectCreationAction.tsx | Test: cd apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/NewProjectFolderPicker.test.tsx src/components/studio/ProjectCreation.test.tsx src/hooks/useNewProject.test.tsx

### T-04 Root folder recommendation and owner decision
- AC: AC-07 | Files: .specweave/increments/1642-new-project-creation/spec.md | Test: grep -q "Root folder: recommendation" .specweave/increments/1642-new-project-creation/spec.md

### T-05 Headless proof on a scratch data folder
- AC: AC-08 | Files: .specweave/increments/1642-new-project-creation/reports/headless-check.md | Test: test -s .specweave/increments/1642-new-project-creation/reports/headless-check.md
