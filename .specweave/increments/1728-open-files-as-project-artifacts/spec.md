# Files opened from Finder or a link land as artifacts in the right project

Status: design only. Nothing is built until the owner answers D-01 to D-03. Design review round 1 (Gemini 4 Neon, `reports/reviews/review-gemini-4-neon-1.md`): fix first; its ten findings are folded in below.

## Problem

The owner, December 8, 2026, looking at a Finder folder of four diagrams on M5: "does it really make sense to set up a Persi program as the default to open those Excalidraw diagrams? On a local machine, it might make sense, but it should open it properly as an artifact. Usually, an artifact is tied to a project, so rethink the concept ... If there is no such project, or how to manage artifacts correctly, think about this stuff and sharing permissions and all this."

Facts (app code at `origin/main` `9f31e20ae`, installed app 1.1.63 on M5):

1. **The folder.** `/Users/anton/.specwithcode/project-workspaces/e0935e6d-c5b9-4fac-939f-3731924c1b84/course/extras/transistor-binary/diagrams/`. It belongs to the `cyber-security` project, which has no folder attached (`workspace_root` is null), so its files live in the hidden app-managed workspace. The thread "Transistor and binary visual explainer" in that project generated the files with a script and regenerated them at 11:10 PM after a review.
2. **Nothing opens `.excalidraw` today.** The app declares no document types (`scripts/build-desktop-artifact.ts:3104-3117` has only the `studio` link scheme), has no `open-file` handler, and macOS reports no default app for the type. Finder shows a blank "Document". Nobody built or proposed a default opener before; the question is whether to add one.
3. **These boards are not artifacts of their project either.** The server lists office files only from `.specweave/artifacts/`, and returns nothing at all for a project without a `.specweave` folder (`apps/server/src/project/ProjectLibrary.ts:241-245`). The hub needs `.specweave/config.json`. Files a thread named are kept in one device's browser storage (`apps/web/src/components/chat/useArtifactShelfState.ts:45-55`).
4. **No path-to-project lookup.** The server finds a project only by an exact folder match (`apps/server/src/project/ProjectService.ts:664-682`). The CLI has a containment match that ignores extra folders (`apps/server/src/cli/toolCommand.ts:194-245`).
5. **Editing in place works only under the project's main folder.** A board there opens in the editor and saves back with a revision check (`WhiteboardFileView.tsx:41-88`). A path outside that one folder, including a project's extra folders and thread worktrees, opens view-only (`SheetFileView.tsx:33-54`). The board request `?open=` accepts only a path relative to the main folder (`apps/web/src/studio/projectPaneThreads.ts:210-222`).
6. **The server does not tie a write to a project.** `projects.writeFile` passes the client's `cwd` straight to the file system (`apps/server/src/ws.ts:3093-3104`, `apps/server/src/workspace/WorkspaceFileSystem.ts:702-715`); only the sensitive-path list stands in the way.
7. **No sharing model for files.** No artifact share links, no member roles, no cloud artifact store. Only designs carry access levels (`members` and `agents`, each `edit|comment|view`, `packages/contracts/src/design.ts:320-333`). Another machine reads a file through the owning machine's connection, read-only (1583 D-03). A project with no folder has no file sync: its artifacts exist on the machine that made them.

Persi is both the app and the assistant (`decision_persy_brand`, December 7, 2026). In this spec "the app" opens files. The assistant's personal project is only one possible home for a file.

## Recommendation

Yes to the app as the opener for `.excalidraw`, because no other app claims the type and the alternative is a dead file. But the opener is only the door. What happens behind it is the design:

```mermaid
flowchart TD
  A[Double-click in Finder, or a studio:// artifact link] --> B{Which project owns the path?}
  B -->|one| C[Open that project, Artifacts viewer, editable in place]
  B -->|several| D[Deepest folder wins. Same folder in two projects: latest thread activity]
  B -->|none| E[Open view-only in Loose files, with Add to project]
  D --> C
  E -->|Add to project: copy| C
  C --> F[Listed on the project's Artifacts shelf from the server's file scan]
```

1. **A file is an artifact because of where it is, not because it was imported.** A board inside a project's folders is that project's artifact. The file stays where it is and stays a plain `.excalidraw` (`decision_office_editors`: no second format, no import store). The shelf reads a server-side scan, so it works without SpecWeave and on every device.
2. **Owning project: one rule.** Collect every root of every project that is not deleted: its main folder or app-managed workspace (through `ProjectRuntimeRoot`, so both `~/Persi/Projects/<id>` from 1729 and the old `project-workspaces/<id>` link resolve to the same place), its extra folders, and its threads' worktrees. Compare real paths, normalised for case and Unicode form as the platform does. The root with the longest real path that contains the file wins, whatever its kind. Ties (one folder in two projects, allowed since 1721): active before archived, then the project with the latest thread activity, then `updatedAt`, then project id. Scratch and the personal project take part like any other.
3. **No owning project:** the file opens at once, view-only, in a "Loose files" view with one action, "Add to project…", which copies it into the chosen project's artifacts folder and reopens it there, editable. The original is untouched. Nothing is asked before the file is on screen. Editing in place outside any project is D-03.
4. **The project view opens it, not a Persi chat.** The main window switches to the owning project and opens the Artifacts viewer with origin "Finder". The resolver returns the root the file sits under, and the viewer saves against that root, so files in extra folders and worktrees are editable too.
5. **Edits save to the same file,** under the existing revision check. New: the server accepts an office-file write only when its folder is a root the resolver knows for a live project (fact 6 closes for these files). An open viewer follows changes made on disk by an agent or another editor.
6. **Other machines.** The file association is per machine and opens local files. A link is `studio://app/artifact?project=<id>&path=<relative path>[&root=<n>][&machine=<environment id>]`: the shared project id when the project is linked across machines, else the local project id; never an absolute path. On a machine without the file it opens read-only from the machine that has it (1583), or says that machine is offline. Opening a link never creates a folder or writes a file.
7. **Sharing.** Artifact access follows project access. Today that means the owner, on the owner's approved machines, read-only across machines. Artifacts of the personal project stay private to the Connect account and out of every work grant, as its memory does. When projects get members, artifacts take the design levels (`edit|comment|view` for members and for agents) rather than a new scheme. A public or guest link is a new outward surface (hosting, revocation, what leaves the machine) and is D-04.

Built on, not re-decided: 1721 D-06 and 1729 (the owner chose a visible `~/Persi/Projects/<id>` on December 8, 2026; once 1729 ships these four boards sit there, and this design resolves them by project either way); 1583 (reading from another machine); 1514 (the board picker); 1567 (the viewer names where a file was opened from); 1264 (the shelf shows deliverables, so boards qualify and logs do not).

## Scope

In (first slice, after approval): the `.excalidraw` document type on macOS, Windows and Linux; the open-file entry in the desktop app; the path-to-project resolver; opening in the owning project's viewer, editable under any of its roots; the write boundary for office files; the Loose files view with "Add to project"; the server scan that puts office files on the shelf; the artifact link; live reload of an open board; docs.

Out (own increments): which thread made a file (a path-to-thread record); syncing a folderless project's artifacts between machines (D-05); public or guest links (D-04); member roles; editing a file that sits on another machine; iPhone and Android as openers; "Update exports" for the `.png` and `.svg` beside a board; a project switcher in the viewer for a folder two projects share; tightening `projects.writeFile` for every other file type.

## Acceptance Criteria

- [ ] AC-01: On an installed stable build, `.excalidraw` files show the app's whiteboard icon and the kind "Excalidraw whiteboard", and a double-click opens the app whether it is running or not (macOS `open-file` is buffered from the first line of startup; Windows and Linux read the path from the launch arguments, ignoring flags and the dev entry script). The type is declared as imported, with the rank from D-01. Linux registers its own MIME type (`application/vnd.excalidraw+json`) so plain `.json` is unaffected. Dev and nightly builds register as "Open With" only, never the default. `.xlsx`, `.docx` and `.json` defaults do not change.
- [ ] AC-02: `projects.resolvePath` returns, for an absolute path, the ordered matches `{projectId, rootKind, rootPath, relativePath}` by the rule in Recommendation 2. Tests cover: the managed workspace through both the 1729 folder and the old link; an encoded project id; an extra folder nested inside another project's main folder; a worktree; a folder shared by two projects; a deleted project (never returned); a symlink leaving the project (no match); a case-only difference on macOS and Windows. The sensitive-path check runs before any file system call, and the call needs only the file read scope.
- [ ] AC-03: From a fixture, opening a board under a project's main folder, under one of its extra folders and under a thread worktree each brings up that project with the board in the editor; an edit saves to that same file and survives a restart; the breadcrumb says "Finder". A write of an `.excalidraw`, `.sheet.json` or `.form.json` whose `cwd` is not a resolver root of a live project is refused by the server with a message naming the reason.
- [ ] AC-04: Opening a board that no project owns shows it view-only under "Loose files" with "Add to project…", with no dialog before the board is visible. Choosing a project copies the file into that project's artifacts folder (a numeric suffix on a name clash), opens the copy editable, and leaves the original byte-identical. A file that is not a valid board (corrupt, over 16 MB, over 20,000 elements, or another type sent through "Open With") shows a plain error naming the file and the limit. The loose read takes an absolute path of any length the platform allows and no `cwd`.
- [ ] AC-05: Every `.excalidraw`, `.sheet.json` and `.form.json` under a project's main folder or managed workspace appears on its Artifacts shelf and in Library > Artifacts, on every device, with or without a `.specweave` folder. The scan reads at most 8 levels, 5,000 folders and 500 files; skips hidden folders, symlinks, nested git checkouts and worktrees, and `node_modules`, `dist`, `build`, `out`, `target`, `vendor`, `venv`, `.venv`, `Pods`, `DerivedData`; and finishes in under 300 ms on a fixture of 5,000 folders. When a budget is hit the snapshot says so and the Library shows "showing first N". Extra folders are not scanned; their boards open and edit but are listed only once a thread names them.
- [ ] AC-06: A board open in the viewer shows a change written to its file by another process within two seconds when there are no local edits, and the existing conflict state when there are. An editor that saves by rename is followed. At most 32 files are watched per connection, and a closed viewer or a dropped connection releases its watch.
- [ ] AC-07: "Copy link" gives the link in Recommendation 6. Opening it on the machine that has the file opens the board; on another of the owner's machines it opens read-only from that machine or names it as offline. A link with an absolute path, `..`, an unknown project or an unknown root opens nothing and says why. Opening a link creates no folder and writes no file. The board frame keeps its present guards (no embeds, no link navigation) and gains a content policy that blocks outbound requests.
- [ ] AC-08: `docs/user/opening-files-and-links.md` covers Finder, the owning project, loose files, links and other machines. Each case above is checked headless on a scratch data folder with screenshots in `reports/`; Finder registration is checked on an installed build with `mdls` and the Launch Services default for the type.

## Approach

1. **Resolver** (`apps/server/src/project/ProjectPathResolver.ts`, new; RPC `projects.resolvePath`): roots from `ProjectRuntimeRoot` (both managed roots and its id encoder), `additionalFolders` and known worktrees; real-path comparison; the total order in Recommendation 2; latest thread activity read from the thread projection. The CLI's `matchProject` moves onto it.
2. **Write boundary** (`apps/server/src/ws.ts`, `WorkspaceFileSystem.ts`): the locked office-file writer, already a separate branch (`WorkspaceFileSystem.ts:801-853`), asks the resolver whether `cwd` is a live project root. Other file types keep today's behaviour; tightening them is its own change because agents and tools write through the same call.
3. **Shelf scan** (`ProjectLibrary.ts`): the office scan moves in front of the `.specweave` early return and covers the root with the budgets in AC-05. `ProjectLibrarySnapshot` gains an optional `outputsTruncated`. `collectProjectArtifacts` already merges outputs by `file:<relative path>`, so pins and thread attributions keep working.
4. **Document type** (`scripts/build-desktop-artifact.ts`, `apps/desktop/resources`): electron-builder `fileAssociations`, an imported type on macOS conforming to `public.json`, the Linux MIME file, the Windows installer entry. The rank depends on the release channel. Bundle and install identifiers do not change.
5. **Open entry** (`apps/desktop`): `DesktopOpenFile.ts` buffers `open-file` at the top of `main.ts`, as `bufferEarlyArtifactAppLaunches` does, and takes paths from `second-instance` and first-launch arguments. A new IPC channel hands them to the web app once it is ready. The existing `open-url` listeners in `DesktopClerk.ts` and `DesktopLinuxUrlHandler.ts` stay as they are and pass `studio://app/artifact` links to the same queue.
6. **Open in project** (`apps/web`): an `openHostFile` intent calls the resolver and opens the Library viewer with the returned root as `cwd`, so the three office views save for any root. The `?open=` request gains an optional root index. No match: the Loose files route.
7. **Live reload** (`apps/server/src/workspace/OpenFileWatch.ts`, `ws.ts`): a subscription that watches the folder of each open file and invalidates the `readFile` query.
8. **Link** (`packages/shared/src/artifactLink.ts`): one parser for desktop and web. It resolves a project without calling anything that creates its managed folder.

Rejected:
- An import store (copy every opened file into app storage): two copies drift, and it breaks "plain `.excalidraw` files" from 1451.
- Sending unowned files to the personal project by default: they would inherit its privacy and cross-machine link rules without the owner choosing that.
- Asking "which project?" before showing the file: the path usually answers it, and a question in front of a double-click is the friction the owner objects to.
- Hub registration as the listing: it needs SpecWeave, and 1567 found it lists a subset.
- A precedence by root kind (worktree, then main folder, then extra folders): it contradicts "deepest wins" when one project's extra folder sits inside another's main folder.
- A separate small viewer app: a second bundle to sign, update and explain.

Risks: Launch Services caching the old "Document" kind until the app is re-registered; a project folder on a network or iCloud drive, where real paths and watches behave differently (the resolver falls back to the written path, the viewer to its 30 second refresh); the write boundary refusing a board in a folder the app does not know as a project root (the message says to add the folder to the project).

## Decisions

### Asked
- D-01 Make the app the opener for `.excalidraw`, and how strongly? A: default opener on stable installs (another app the person picks still wins). B: listed under "Open With" only. C: not at all → recommended A, for `.excalidraw` only; owner: pending
- D-02 Where does a file with no owning project go? A: Loose files, view-only, with "Add to project…". B: the Scratch ("No project") project, copied in on open. C: the personal project (Persi), copied in on open. D: always ask → recommended A; owner: pending
- D-03 May a loose file be edited in place, outside every project? It needs a write path bound to that one file (1583 D-03 treated a new file path as the owner's call). A: no, view-only until added to a project. B: yes, for files the person opened from Finder in this session → recommended A now; owner: pending
- D-04 Share links for an artifact to people outside the owner's machines. A: none for now. B: a revocable, read-only snapshot link through Connect (new hosting and a public surface; its own increment and design) → recommended A now, B as the next increment if wanted; owner: pending
- D-05 Copy a folderless project's artifacts to the owner's other machines automatically (files move between machines; today nothing does) → recommended yes, as its own increment after 1729 ships, since it changes where those files live; until then other machines read through the owning machine; owner: pending

### Defaulted (change any before sw-do)
- D-06 "Add to project" copies and leaves the original; it never moves or links (reversible).
- D-07 The project view opens the file in the main window; no separate document window (reversible).
- D-08 The deepest containing root wins; a shared folder goes to the project with the latest thread activity, with no switcher in this slice (reversible).
- D-09 `.xlsx` and `.docx` are not claimed; `.sheet.json` and `.form.json` cannot be claimed by extension without taking all `.json` (reversible).
- D-10 The server refuses office-file writes outside known project roots. Other file types are unchanged here (reversible; narrows access, never widens it).
- D-11 Dev and nightly builds never become the default opener (reversible).
- D-12 Review of this design and of the code: Gemini 4 Neon, no GPT reviewer (owner's rule).

### Open
- none

## Tasks

Gated: no task starts before the owner answers D-01 to D-03.

### T-01 Path-to-project resolver, RPC and the office write boundary
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectPathResolver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectPathResolver.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/project.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/workspace/WorkspaceFileSystem.ts, repositories/anton-abyzov/specwithcode/apps/server/src/workspace/WorkspaceFileSystem.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/toolCommand.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/server exec vitest run src/project/ProjectPathResolver.test.ts src/workspace/WorkspaceFileSystem.test.ts

### T-02 Office files in a project on the shelf, with or without SpecWeave
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectLibrary.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectLibrary.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/projectLibrary.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectArtifacts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectArtifacts.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactsLibrary.tsx | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/server exec vitest run src/project/ProjectLibrary.test.ts

### T-03 Artifact link parser
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/artifactLink.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/artifactLink.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode/packages/shared exec vitest run src/artifactLink.test.ts

### T-04 Desktop open entry and document type
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopOpenFile.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopOpenFile.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/main.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/channels.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/ipc.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopClerk.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopLinuxUrlHandler.ts, repositories/anton-abyzov/specwithcode/apps/desktop/resources/windows/installer.nsh, repositories/anton-abyzov/specwithcode/apps/desktop/resources/linux/excalidraw-mime.xml, repositories/anton-abyzov/specwithcode/scripts/build-desktop-artifact.ts, repositories/anton-abyzov/specwithcode/apps/desktop/scripts/electron-launcher.mjs | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/desktop exec vitest run src/app/DesktopOpenFile.test.ts

### T-05 Open in the owning project, Loose files and Add to project
- AC: AC-03, AC-04, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/lib/openHostFile.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/openHostFile.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/routes/loose-file.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectPaneThreads.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/office/whiteboard/quickWhiteboard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/office/whiteboard/WhiteboardFileView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/office/whiteboard/frame/WhiteboardCanvas.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/office/SheetFileView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/office/form/FormFileView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/LibraryFileViewer.tsx | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/web exec vp test run src/lib/openHostFile.test.ts

### T-06 Live reload of an open board
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/workspace/OpenFileWatch.ts, repositories/anton-abyzov/specwithcode/apps/server/src/workspace/OpenFileWatch.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/files/projectFilesQueryState.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/server exec vitest run src/workspace/OpenFileWatch.test.ts

### T-07 Docs, headless evidence and installed-build check
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/docs/user/opening-files-and-links.md, repositories/anton-abyzov/specwithcode/docs/README.md, repositories/anton-abyzov/specwithcode/apps/web/tests/open-host-file/shoot.mjs | Test: node repositories/anton-abyzov/specwithcode/apps/web/tests/open-host-file/shoot.mjs
