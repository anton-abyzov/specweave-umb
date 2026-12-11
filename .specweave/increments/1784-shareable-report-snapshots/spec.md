# Share a report with another person: frozen report snapshots, link and file from the Artifacts tab

## Problem

Anton, December 10, 2026: "think about the best implementation to make it shareable reports so that I could share it between accounts."

A report cannot leave his machines today. Evidence (app `origin/main` `51c0e5e23`, December 10, 2026):

- **Nothing shares an artifact with another person.** Only designs have access levels, and only for the owner's own devices and agents (`packages/contracts/src/design.ts:326`). An artifact row offers Open, Pin, Open thread, Copy link and Copy path (`apps/web/src/components/studio/shell/ProjectArtifactShelf.tsx:500-563`); the copied `studio://app/artifact` link names a local project and opens only on his machines (`packages/shared/src/artifactLink.ts`).
- **1747 does not cover reports.** It is approved, not built, and its first kinds are HTML pages and sheets; Markdown reports are out of its scope (1747 `spec.md:46`, D-06). Its links are open to anyone who holds them and name no recipient.
- **A report is not self-contained.** The only export is "Download as markdown", the raw file (`apps/web/src/components/chat/ReportReader.tsx:262-268`). Images load through signed, machine-bound asset URLs, and the Library viewer does not resolve relative images at all (`apps/web/src/components/ChatMarkdown.tsx:4059`). The server has no Markdown renderer; the full one (react-markdown, sanitizer, mermaid) lives in the web app (`ChatMarkdown.tsx:642,680`).
- **Reports carry things that should not travel.** Of 2,091 reports in this project, 847 (40%) contain `/Users/...` paths, 235 carry `thread` front matter, 46 embed images by local path, 32 hold `studio://` links, 44 hold email addresses, and one holds a full-length API key pasted from a failing test log (`.specweave/increments/1217-aide-uses-several-gmail-accounts/reports/verify.md:98`).
- **Both secret scanners exist and neither is used for reports.** `containsMemorySecret` (`apps/server/src/project/memorySecretScan.ts:33`) and `tokenKind` (`apps/server/src/fleet/folderTransfer/secretContent.ts:61`).

Design, options and diagram: `reports/shareable-reports-design.md`.

## Scope

In:
- A **report snapshot**: one Markdown report frozen into a script-free, self-contained page plus its cleaned Markdown, stored as a new kind in the 1747 snapshot store.
- **Share…** on a report row and in the report viewer: a review of exactly what the other person will see, then one of two ways out that need no new access model: a 1747 **link**, or a **file**.
- **Opening a shared report file** in the app on another account, as a received snapshot.
- **Add to project** for a received report: her own copy of the Markdown in a project she picks.
- A guide.

Out:
- Sharing with a named Connect account ("Share with a person"). That is increment 1785, an auth change.
- The snapshot store, contained viewer, link table and routes, guarded fetch and gallery. They are 1747's; this increment adds a kind and entry points and does not start before 1747's first two pull requests merge.
- Live or editable shared reports, comments from the recipient, onward sharing of a received report (1747 D-14).
- Hosted storage for snapshots (1747 D-02).
- Other kinds: whiteboards, forms, designs, Word documents, PDFs, video. HTML pages and sheets are already 1747's.
- Mobile apps (1747 D-17). Agents and command-line sessions sharing anything (1747 D-03).

## Acceptance Criteria

- [ ] AC-01: "Share…" appears on a Markdown report row in the Artifacts tab and in the report viewer, for reports in the project folder. It is absent for a personal assistant project and refused by the server there. Only a signed-in person can use it; an agent, a command-line session and another machine's key are refused, as 1747 AC-03 sets out.
- [ ] AC-02: The share review renders the report in the owner's window with the app's own Markdown renderer and produces static HTML: no script, no event handler, no form, no frame, no remote URL in any `src`, `href` to a resource, or CSS `url()`. Mermaid diagrams are drawn to inline SVG. The server accepts that HTML only after parsing it against an allowlist of elements and attributes and rejecting anything else; a test feeds it script tags, handlers, `javascript:` links, remote images, SVG `foreignObject` and `use` with external references, and each is refused.
- [ ] AC-03: Preparation, before rendering: a local image is inlined as a data URI only when it lies inside the project folder, passes the agent path guard and is at most 10 MiB; the page is at most 25 MiB. An image that cannot be inlined, and every video, becomes a visible placeholder naming the file. Front matter keeps `title`, `date`, `status` and `increment` and drops every other key. `studio://` links become plain text. The owner's home folder prefix is replaced by `~` everywhere in text.
- [ ] AC-04: The full text is checked with both scanners. A hit shows the line number and kind, never the value, and blocks the share; the owner edits the report or cancels. There is no "share anyway". The review also lists, without blocking, lines holding email addresses, private network addresses and names of his machines.
- [ ] AC-05: The review shows the finished page exactly as the other person will see it, its size, and the list from AC-03 and AC-04. Confirming it creates a snapshot of kind `report` in the 1747 store: `page.html`, `report.md` (the cleaned Markdown) and the manifest with the sha256 of each. The snapshot is always served and shown with scripts off; "Run scripts" is never offered for this kind.
- [ ] AC-06: **Link**: the confirmation then offers "Copy link", which is 1747's share for that snapshot, unchanged: one active link, revoke, served by this machine through its Connect address, working only while the machine is on. The dialog says that anyone who has the link can open it.
- [ ] AC-07: **File**: "Save as file" writes one `.html` file that opens in any browser with no network access and holds the cleaned Markdown and a manifest in an inert data block, with a sha256 over both. It needs no Connect link and works while either machine is off. The dialog says that a file cannot be taken back.
- [ ] AC-08: Opening such a file in the app on another account (file open, or drag onto the gallery) verifies the hash, re-parses the page against the AC-02 allowlist, re-runs AC-04 as a warning, refuses anything over 25 MiB, and stores it as a received snapshot of kind `report`. A file that fails any check is refused with the reason. Receiving a report by 1747 link applies the same allowlist to the fetched page.
- [ ] AC-09: A received report offers "Add to project": it writes the cleaned Markdown to `.specweave/reports/shared/<slug>.md` in a project she picks (create-only, never an overwrite), with front matter `source: shared` and the sender's label. Files under `reports/shared/` are marked as received in the knowledge index and in thread context. The dialog says the text was written by someone else.
- [ ] AC-10: After the report changes, "Share…" makes a new snapshot; the earlier snapshot, its link and its files stay as they were until he revokes or deletes them. The Artifacts row shows "Shared" with the date of the latest snapshot and opens 1747's list for it.
- [ ] AC-11: A guide, "Share a report", covers the review, link and file, what is removed, what cannot be taken back, and the other person's side. New strings are in every catalog, no file passes 1,500 lines, and the app's CI checks pass.

## Approach

**Model.** A shared report is a frozen snapshot, never a window into the owner's machine. Rendering happens where the full renderer already is, the owner's window; the server trusts none of it and re-parses against an allowlist. Because a report needs no scripts, it is the safest snapshot kind: it is shown with scripts off on both sides.

**Why the window renders.** A server renderer would be a second Markdown implementation to keep in step with the first (tables, front matter table, mermaid). Rendering in the window and verifying on the server keeps one renderer and puts the trust in a small allowlist parser.

**Files, in order** (under `repositories/anton-abyzov/specwithcode/`):

1. `packages/shared/src/reportSnapshot/`: `prepare.ts` (front matter, links, home prefix), `allowlist.ts` (the element and attribute allowlist and parser, used by window and server), `fileFormat.ts` (the single-file layout and hash).
2. `apps/server/src/artifactSnapshots/reportSnapshot.ts`: image inlining through the existing path guard (`apps/server/src/htmlRender/HtmlRender.ts:236-256,325`), both scanners, allowlist check, then 1747's `SnapshotStore` with kind `report`. `reportSnapshotFile.ts`: write and read of the single file.
3. `packages/contracts/src/artifactSnapshots.ts` and `artifactSnapshotsRpc.ts` (1747's): the `report` kind, `prepareReport`, `createReport`, `exportFile`, `receiveFile`, `addToProject`; each new method in `clientRpcPermissions.ts`, `RpcAuthorization.ts` and `observability/RpcInstrumentation.ts`.
4. `apps/web/src/components/artifactSnapshots/ReportShareDialog.tsx`, `renderReportStatic.tsx` (static render and mermaid to SVG), entry points in `ProjectArtifactShelf.tsx` and `ReportReader.tsx`, the received-report actions in 1747's gallery, file open in `apps/desktop/src/app/DesktopOpenFile.ts`.
5. `apps/server/src/project/knowledge/knowledgeSources.ts`: the received mark for `reports/shared/`.
6. `docs/user/share-a-report.md`.

**Rejected.**
- Live shared report (her app reads his machine): it needs a session for another account on his machine, which 1736 rules out, and a report rarely changes after it is written.
- Sending the raw Markdown and letting her app render it: local images break, and his paths, thread ids and machine names travel.
- Rendering on the server: see above.
- "Share anyway" on a secret hit: one real key is already sitting in a report in this project.

**Seams.**
- 1747 owns the store, viewer policy, link, receive by link and gallery. This increment adds one kind and two entry points. It cannot start before 1747's pull requests A and B merge, and 1747's review round 2 still has one critical and four high findings open.
- 1785 adds the third way out, "Share with a person", for any snapshot kind including this one.
- 1749 shares a whole project as a package. A report inside a shared project travels there as a project file; this increment is for one report on its own.

**Risks.**
- A secret in a form neither scanner knows travels. The review shows the whole page first.
- A link is a bearer link: forwarding it forwards the report. 1785 is the answer for a named recipient.
- A file or a fetched copy cannot be recalled.
- The allowlist parser is the trust boundary on both sides; it gets hostile-input tests and a review of its own.

## Decisions

### Asked
- none yet

### Defaulted (change any before sw-do)
- D-02 A shared report is a frozen snapshot; a changed report is shared again (reversible).
- D-03 The window renders, the server verifies against an allowlist (reversible).
- D-04 A secret hit blocks; there is no override (reversible only toward stricter).
- D-05 Front matter keeps `title`, `date`, `status`, `increment` only; the home prefix becomes `~` (reversible).
- D-06 Report snapshots never run scripts, on either side (reversible only toward stricter).
- D-07 A received report enters a project only through "Add to project", into `reports/shared/`, marked as received (reversible).
- D-08 Built after 1747's pull requests A and B (reversible).

### Open
- D-01 How reports are shared between accounts (decision card, December 10, 2026): A link and file now (this increment), then "Share with a person" bound to her Connect account (1785) (recommended); B person only, no open links for reports; C link and file only; D add hosted storage so delivery works while his machine is off. Nothing is implemented before this answer.

## Tasks

### T-01 Owner decision
- AC: AC-01 | Files: .specweave/increments/1784-shareable-report-snapshots/spec.md | Test: awk '/^### Asked/{f=1;next}/^### /{f=0} f && /^- D-01 .*\(user/{ok=1} END{exit !ok}' .specweave/increments/1784-shareable-report-snapshots/spec.md

### T-02 Prepare, allowlist and file format (shared)
- AC: AC-02, AC-03, AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/reportSnapshot/prepare.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/reportSnapshot/allowlist.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/reportSnapshot/fileFormat.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/reportSnapshot/prepare.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/reportSnapshot/allowlist.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/reportSnapshot/fileFormat.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/shared/src/reportSnapshot

### T-03 Server: inline, scan, verify, store, file write and read
- AC: AC-01, AC-03, AC-04, AC-05, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/reportSnapshot.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/reportSnapshotFile.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/reportSnapshot.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/reportSnapshotFile.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotReceive.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotRpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/artifactSnapshots.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/artifactSnapshotsRpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/artifactSnapshots/reportSnapshot.test.ts apps/server/src/artifactSnapshots/reportSnapshotFile.test.ts apps/server/src/auth

### T-04 Add to project and the received mark
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/reportAddToProject.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/reportAddToProject.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/knowledge/knowledgeSources.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/knowledge/knowledgeSources.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/artifactSnapshots/reportAddToProject.test.ts apps/server/src/project/knowledge/knowledgeSources.test.ts

### T-05 Web: static render, share dialog, entry points, received actions
- AC: AC-01, AC-02, AC-05, AC-06, AC-07, AC-08, AC-09, AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots/ReportShareDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots/renderReportStatic.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots/renderReportStatic.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots/SnapshotGallery.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactShelf.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ReportReader.tsx, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopOpenFile.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases, repositories/anton-abyzov/specwithcode/apps/web/tests/report-share | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/artifactSnapshots/renderReportStatic.test.tsx apps/web/src/i18n/i18n.test.ts && node node_modules/vite-plus/bin/vp build --config apps/web/tests/report-share/vite.config.ts && node apps/web/tests/report-share/verify.mjs "$PWD/.artifacts/report-share"

### T-06 Guide and acceptance
- AC: AC-11 | Files: repositories/anton-abyzov/specwithcode/docs/user/share-a-report.md, .specweave/increments/1784-shareable-report-snapshots/reports/acceptance.md | Test: cd repositories/anton-abyzov/specwithcode && test -f docs/user/share-a-report.md && ! grep -Eq "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}" docs/user/share-a-report.md
