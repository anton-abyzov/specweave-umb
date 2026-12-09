# Files opened from Finder or a link land as artifacts in the right project

Status: design only. Nothing is built until the owner answers D-01 to D-05.

## Problem

The owner, December 8, 2026, looking at a Finder folder of four diagrams on M5: "does it really make sense to set up a Persi program as the default to open those Excalidraw diagrams? On a local machine, it might make sense, but it should open it properly as an artifact. Usually, an artifact is tied to a project, so rethink the concept ... If there is no such project, or how to manage artifacts correctly, think about this stuff and sharing permissions and all this."

Facts (app code at `origin/main` `9f31e20ae`, installed app 1.1.63 on M5):

1. **The folder.** `/Users/anton/.specwithcode/project-workspaces/e0935e6d-c5b9-4fac-939f-3731924c1b84/course/extras/transistor-binary/diagrams/`. It belongs to the `cyber-security` project, which has no folder attached (`workspace_root` is null), so its files live in the hidden app-managed workspace. The thread "Transistor and binary visual explainer" in that project generated the files with a script and regenerated them at 11:10 PM after a review.
2. **Nothing opens `.excalidraw` today.** The app declares no document types (`scripts/build-desktop-artifact.ts:3104-3117` has only the `studio` link scheme), has no `open-file` handler, and macOS reports no default app for the type. Finder shows a blank "Document". Nobody built or proposed a default opener before; the question is whether to add one.
3. **These boards are not artifacts of their project either.** The Artifacts shelf lists whiteboards only from `.specweave/artifacts/` (`apps/server/src/project/ProjectLibrary.ts:186-193`), from the SpecWeave hub (which needs `.specweave/config.json`; this project has none), or from files a thread named, kept in one device's browser storage (`useArtifactShelfState.ts:45-55`). A board at `course/extras/.../diagrams/` is on no durable list.
4. **No path-to-project lookup.** The server finds a project only by an exact folder match (`ProjectService.ts:664-675`). The CLI has a containment match that ignores extra folders (`cli/toolCommand.ts:194-245`).
5. **Editing in place already works inside a project.** A board at any path under the project root opens in the Excalidraw editor and saves back with a revision check (`WhiteboardFileView.tsx:41-88`, `WorkspaceFileSystem.ts:801-853`). A path outside the root opens view-only (`SheetFileView.tsx:33-53`).
6. **No sharing model for files.** There are no artifact share links, no member roles and no cloud artifact store. Only designs carry access levels (`members` and `agents`, each `edit|comment|view`, `packages/contracts/src/design.ts:320-333`). Another machine reads a file through the owning machine's connection, read-only (1583 D-03). A project with no folder has no file sync at all: its artifacts exist on the machine that made them.

Persi is both the app and the assistant (`decision_persy_brand`, December 7, 2026). In this spec "the app" opens files. The assistant's personal project is only one possible home for a file.

## Recommendation

Yes to the app as the opener for `.excalidraw`, because no other app claims the type and the alternative is a dead file. But the opener is only the door. What happens behind it is the design:

```mermaid
flowchart TD
  A[Double-click in Finder, or a studio:// artifact link] --> B{Which project owns the path?}
  B -->|exactly one| C[Open that project, Artifacts viewer, editable in place]
  B -->|several: nested or shared folder| D[Innermost wins. Same folder in two projects: last used, with a switcher]
  B -->|none| E[Open view-only in Loose files, with Add to project]
  D --> C
  E -->|Add to project: copy| C
  C --> F[Listed on the project's Artifacts shelf from the file index]
```

1. **A file is an artifact because of where it is, not because it was imported.** A board anywhere inside a project's folders is that project's artifact. The file stays where it is and stays a plain `.excalidraw` (`decision_office_editors`: no second format, no import store). The shelf reads a server-side index of office files in the project, so it works without SpecWeave and on every device.
2. **Owning project, in this order:** the app-managed workspace (`project-workspaces/<projectId>/`, exact), then a thread worktree of a project, then `workspaceRoot`, then `additionalFolders`. Nested projects: the innermost folder wins. One folder used by two projects (allowed since 1721): the project used most recently, with a "Also in <project>" switcher in the viewer header. The Scratch and personal projects take part like any other.
3. **No owning project:** the file opens at once, view-only, in a "Loose files" view of the app with one action, "Add to project…", which copies it into the chosen project's artifacts folder and reopens it there, editable. The original is left untouched. Nothing is asked before the file is on screen. Editing in place outside any project is D-03.
4. **The project view opens it, not a Persi chat.** The main window switches to the owning project and opens the Artifacts viewer with origin "Finder". Asking Persi about the board is an action inside the viewer, later.
5. **Edits save to the same file.** The existing revision check stays. New: the open viewer follows changes made on disk by an agent or another editor (today it refreshes only on conflict). The `.png` and `.svg` beside a board are separate files; the viewer offers "Update exports" when siblings with the same stem are older than the board.
6. **Other machines.** The file association is per machine and opens local files only. A link to an artifact is `studio://app/artifact?project=<shared project id>&path=<relative path>`: never an absolute path. On a machine without the file, it opens read-only from the machine that has it (1583), or says that machine is offline. Copying a folderless project's artifacts to the owner's other machines is D-05.
7. **Sharing.** Artifact access follows project access. Today that means the owner, on the owner's approved machines, read-only across machines. Artifacts of the personal project stay private to the Connect account and out of every work grant, as its memory does. When projects get members, artifacts take the design levels (`edit|comment|view` for members and for agents) rather than a new scheme. A public or guest link is a new outward surface (hosting, revocation, what leaves the machine) and is D-04.

Related, not re-decided here: 1721 D-06 (a visible `~/Persi` folder for app-managed workspaces) would have put these files where Finder shows them under a readable project name. This design works with either answer because it resolves by project id.

## Scope

In (first slice, after approval): the `.excalidraw` document type on macOS, Windows and Linux; the open-file entry in the desktop app; a server resolver from path to project; opening in the owning project's viewer; the no-project view with "Add to project"; a server file index that puts office files anywhere in a project on its shelf; the artifact link; live reload of an open board; docs.

Out (own increments, after the owner's answers): which thread made a file (a path-to-thread record); syncing a folderless project's artifacts between machines; public or guest links; member roles; editing a file that sits on another machine; iPhone and Android as openers; opening `.xlsx` and `.docx` by default.

## Acceptance Criteria

- [ ] AC-01: After install on macOS, Finder shows `.excalidraw` files with the app's whiteboard icon and kind "Excalidraw whiteboard"; double-click opens the app, running or not. The app declares the type as imported (it does not own the format) and the rank from D-01. Windows and Linux register the same extension. `.xlsx`, `.docx` and `.json` defaults are not changed.
- [ ] AC-02: `projects.resolvePath` returns the owning project for an absolute path across the managed workspace, thread worktrees, `workspaceRoot` and `additionalFolders`, by real path; the innermost folder wins; a folder shared by two projects returns both with the most recently used first; symlinks that leave a project folder do not match; sensitive paths are refused.
- [ ] AC-03: Opening `byte-letter-chip.excalidraw` from the folder in Problem brings up the `cyber-security` project with the board in the editor; an edit saves to the same file and survives a restart; the viewer breadcrumb says "Finder".
- [ ] AC-04: Opening a board from `~/Downloads` shows it within one second of the app being ready, view-only, under "Loose files", with "Add to project…". Choosing a project copies the file into that project's artifacts folder (a numeric suffix on a name clash), opens the copy editable, and leaves the original byte-identical. No dialog appears before the board is visible.
- [ ] AC-05: Every `.excalidraw`, `.sheet.json` and `.form.json` inside a project's folders appears on its Artifacts shelf and in Library > Artifacts on every device, in projects with and without SpecWeave and with and without a folder. The scan skips hidden folders, `node_modules`, symlinks and worktrees, and is bounded (depth, folder and file budgets) with a "showing first N" note when a budget is hit. The four diagrams in Problem are listed.
- [ ] AC-06: A board open in the viewer shows a change written to its file by another process within two seconds when there are no local edits, and the existing conflict state when there are.
- [ ] AC-07: "Copy link" in the viewer gives a `studio://app/artifact` link with the shared project id and a relative path. Opening it on the machine that has the file opens the board; on another of the owner's machines it opens read-only from that machine or names it as offline. A link with an absolute path, `..`, or an unknown project opens nothing and says why. A link never causes a write.
- [ ] AC-08: A file-open event grants nothing by itself: the path is resolved and read by the server under the existing file scopes, a loose file is read-only, and no client-supplied folder is used to write outside a project.
- [ ] AC-09: `docs/user/opening-files-and-links.md` explains opening from Finder, the owning project, loose files, links and other machines.
- [ ] AC-10: Each case is checked headless on a scratch data folder with screenshots in `reports/`; Finder registration is checked on an installed build with `mdls` and the Launch Services default for the type.

## Approach

1. **Document type** (`scripts/build-desktop-artifact.ts`): electron-builder `fileAssociations` for `excalidraw` with a document icon, and on macOS an imported type declaration conforming to `public.json`. Bundle and install identifiers do not change.
2. **Open entry** (`apps/desktop`): one module queues paths from `open-file` (macOS, including before the window exists), from `second-instance` and first-launch arguments (Windows, Linux), and from `studio://app/artifact` links, then hands them to the web app once it is ready. It sits beside the existing `open-url` listeners in `DesktopClerk.ts` without changing them.
3. **Resolver** (`apps/server/src/project/ProjectPathResolver.ts`, new; RPC `projects.resolvePath`): builds candidate roots from every project on this machine (`projectRuntimeRoot`, `additionalFolders`, known worktrees), compares real paths, and returns matches ordered innermost first, then by last use. Read scope only. The CLI's `matchProject` moves onto it.
4. **Open in project** (`apps/web`): an `openHostFile` intent calls the resolver and navigates with the existing `?open=<relative path>` board request (1514), passing origin "Finder" (1567 AC-06). No match: a Loose files route that renders `WhiteboardFileView` view-only with the "Add to project…" action, which writes through `projects.writeFile` into the chosen project.
5. **File index** (`apps/server/src/project/ProjectLibrary.ts`): `readProjectOutputs` gains a bounded scan of the project root for office files outside `.specweave/artifacts/`, with its own budget so boards never compete with reports. `collectProjectArtifacts` already merges outputs by `file:<relative path>`, so pins and thread attributions keep working.
6. **Live reload** (`apps/server/src/workspace`): a watch on the files open in a viewer, pushed as an invalidation of the `readFile` query.
7. **Link** (`packages/shared`): one parser for `studio://app/artifact`, used by desktop and web, that accepts only a known project id and a normalised relative path.

Rejected:
- An import store (copy every opened file into app storage): two copies drift, and it breaks "plain `.excalidraw` files" from 1451.
- Sending unowned files to the personal project by default: loose files would inherit its privacy and cross-machine link rules without the owner choosing that.
- Asking "which project?" before showing the file: the answer is usually obvious from the path, and a question in front of a double-click is the friction the owner is objecting to.
- Hub registration as the listing: it needs SpecWeave, and 1567 already found it lists a subset.
- A separate small viewer app: a second bundle to sign, update and explain.

Risks: a root scan on a very large folder (bounded, and skipped folders listed in AC-05); Launch Services caching the old "Document" kind until the app is moved or re-registered; a project folder on a network or iCloud drive where real paths and watches behave differently (the resolver falls back to the written path, the viewer to its 30 second refresh).

## Decisions

### Asked
- D-01 Make the app the opener for `.excalidraw`, and how strongly? A: default opener on every install (rank Default; another app the person installs and picks still wins). B: listed under "Open With" only, never the default. C: not at all, open boards only from inside the app → recommended A, for `.excalidraw` only; owner: pending
- D-02 Where does a file with no owning project go? A: Loose files, view-only, with "Add to project…". B: the Scratch ("No project") project, copied in on open. C: the personal project (Persi), copied in on open. D: always ask → recommended A; owner: pending
- D-03 May a loose file be edited in place, outside every project? It needs a new write path bound to that one file (1583 D-03 treated a new file path as the owner's call). A: no, view-only until added to a project. B: yes, for files the person opened from Finder in this session → recommended A now, B later if view-only proves annoying; owner: pending
- D-04 Share links for an artifact to people outside the owner's machines. A: none for now. B: a revocable, read-only snapshot link through Connect (new hosting and a public surface; its own increment and design) → recommended A now, B as the next increment if wanted; owner: pending
- D-05 Copy a folderless project's artifacts to the owner's other machines automatically (files move between machines; today nothing does) → recommended yes, as its own increment after 1721 D-06 is answered; until then other machines read through the owning machine; owner: pending

### Defaulted (change any before sw-do)
- D-06 "Add to project" copies and leaves the original; it never moves or links (reversible).
- D-07 The project view opens the file in the main window; no separate document window (reversible).
- D-08 Nested folders: innermost project wins. Same folder in two projects: most recently used, with a switcher (reversible).
- D-09 `.xlsx` and `.docx` are not claimed; `.sheet.json` and `.form.json` cannot be claimed by extension without taking all `.json` (reversible).
- D-10 Review of this design and of the code: Gemini 4 Neon, no GPT reviewer (owner's rule).

### Open
- none

## Tasks

Gated: no task starts before the owner answers D-01 to D-03.

### T-01 Path-to-project resolver and RPC
- AC: AC-02, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectPathResolver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectPathResolver.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/project.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/toolCommand.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/server exec vitest run src/project/ProjectPathResolver.test.ts

### T-02 Office files anywhere in a project on the shelf
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectLibrary.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectLibrary.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/projectLibrary.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectArtifacts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectArtifacts.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/server exec vitest run src/project/ProjectLibrary.test.ts

### T-03 Artifact link parser
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/artifactLink.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/artifactLink.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode/packages/shared exec vitest run src/artifactLink.test.ts

### T-04 Desktop open entry and document type
- AC: AC-01, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopOpenFile.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopOpenFile.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/main.ts, repositories/anton-abyzov/specwithcode/scripts/build-desktop-artifact.ts, repositories/anton-abyzov/specwithcode/apps/desktop/scripts/electron-launcher.mjs | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/desktop exec vitest run src/app/DesktopOpenFile.test.ts

### T-05 Open in the owning project, Loose files and Add to project
- AC: AC-03, AC-04, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/lib/openHostFile.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/openHostFile.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/routes/loose-file.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/office/whiteboard/quickWhiteboard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/office/whiteboard/WhiteboardFileView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/LibraryFileViewer.tsx | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/web exec vp test run src/lib/openHostFile.test.ts

### T-06 Live reload of an open board
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/workspace/OpenFileWatch.ts, repositories/anton-abyzov/specwithcode/apps/server/src/workspace/OpenFileWatch.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/files/projectFilesQueryState.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/server exec vitest run src/workspace/OpenFileWatch.test.ts

### T-07 Docs, headless evidence and installed-build check
- AC: AC-09, AC-10 | Files: repositories/anton-abyzov/specwithcode/docs/user/opening-files-and-links.md, repositories/anton-abyzov/specwithcode/apps/web/tests/open-host-file/shoot.mjs | Test: node repositories/anton-abyzov/specwithcode/apps/web/tests/open-host-file/shoot.mjs
