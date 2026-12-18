# Open files and links from chat, artifacts and other machines

## Problem

On November 30, 2026 the owner opened `.specweave/increments/1581-video-factory/reports/gallery/index.html` in the artifact viewer on M5 and reported: "nothing is visible. Links are not clickable. Media is not playable." Every `<video>` sat at 0:00, the contact-sheet `<img>` was broken, and the `edl.json`, `narration.md` and `posts.md` links did nothing. Screenshot: `/Users/anton/.specwithcode/userdata/attachments/project-coordinator-aed6d625-728f-47fa-a2be-fca0b276b965-2dddac6d-81a3-4158-bd43-f32247e3fff3.png`.

Cause, from `apps/server/src/assets/AssetAccess.ts` and `apps/server/src/http.ts` on `origin/main` (`cc3da280a`):

- A file HTML page is served from a signed per-file URL, `/api/assets/<token>/index.html`. A relative `../out/b1a/b1a_9x16.mp4` resolves to `/api/assets/out/...`, outside the token, so it 404s.
- The server swaps local media references for signed URLs (`issueLocalReferenceUrls`), but only for files inside the page's own folder. Everything under `../out/` is left as written, so videos and the contact sheet fail. Posters in `gallery/posters/` work, which is why one picture shows.
- `href`s are never rewritten, and the injected link script only handles `http(s)` links to another host. A relative file link navigates the sandboxed frame to a dead asset path.

The owner widened the scope the same day: every place the app shows a link or path must open it, or say exactly why it cannot.

## Scope

In:

1. HTML artifacts: media from the page's folder and, for a page inside an increment's `reports/` tree, that whole `reports/` tree; relative file links open in the app's viewer; `http(s)` links open in the browser.
2. Local paths in chat and thread messages (absolute, `~/`, inside backticks) are clickable and open in the viewer, with Reveal in Finder and Open with default app actions.
3. A path from another machine says which machine it is on and offers "Open from <machine>", which fetches it read-only over the existing file transfer; an offline machine is named in plain words.
4. A missing file shows "File not found on <machine>" with the path.
5. A user docs page, "Opening files and links".

Out: editing remote files in place, links to files outside the owner's machines, and changing the HTML sandbox (scripts in the page still do not run).

## Acceptance Criteria

- [x] AC-01: In an HTML file preview, `img`, `video`, `audio` and `poster` references to media inside the page's folder, or inside the increment `reports/` tree that contains the page, load and play; a reference outside that scope, or a non-media file, stays unsigned.
- [x] AC-02: In an HTML or Markdown artifact, a trusted click on a relative or absolute local file link inside the same scope opens that file in the app's viewer; an `http(s)` link opens in the system browser; an in-page `#anchor` still scrolls; a link outside the scope does nothing and says why.
- [x] AC-03: In chat and thread messages, absolute paths, `~/` paths and paths inside backticks render as links; clicking opens the file in the viewer (HTML, Markdown, image, video, PDF, JSON), and the link offers Reveal in Finder and Open with default app.
- [x] AC-04: A path in a message from a thread on another machine shows that machine's name and an "Open from <machine>" action that fetches the file read-only and opens it; when that machine is offline it says "<machine> is offline" and never fails silently.
- [x] AC-05: A path that does not exist shows "File not found on <machine>" with the path, never a dead link.
- [x] AC-06: `docs/user/opening-files-and-links.md` explains this machine, another machine, the phone, and offline, and is listed in `docs/README.md`.
- [x] AC-07: Each case is checked headless with screenshots saved in this increment's `reports/`, including the 1581 gallery.

## Approach

Two pull requests, so the owner's gallery is unblocked first.

**PR A, HTML artifacts (T-01, T-02).**

- `packages/shared/src/htmlFileLinks.ts` holds one rule, `htmlFileLinkScope`, read by the server when it signs media and by the app when a reader clicks a link: the page's folder, widened to `.specweave/increments/<id>/reports/` when the page sits under one. `resolveHtmlFileLink` resolves an `href` as written against the page's path and says `file`, `outside` or `invalid`.
- Server: `issueLocalReferenceUrls` (`apps/server/src/assets/AssetAccess.ts`) uses that scope. `readHtmlFilePreview` (`apps/server/src/http.ts`) now rewrites media references for workspace pages too, not only host pages: the 1581 gallery opens from the Coordinator as a `workspace-file`, and its `../out/...` media could never resolve against a signed URL.
- The hashed link script (`apps/server/src/assets/HtmlFilePreview.ts`) posts `specwithcode/open-file-link` with the raw `href` for a trusted click on a relative, absolute or `file:` link; `#` links keep their default and other schemes are left alone. The relay forwards only that shape (href string, at most 4,096 characters, the script's id).
- App: `BrowserDocumentFrame`'s `HtmlFileFrame` takes `fileLinks` (machine, thread, folder and the page's own absolute path) from its four callers (`FilePreviewPanel`, `ThreadArtifacts`, `LinkedFileBody`, `LibraryFileViewer`). On a trusted, focused, paced request it resolves the link and calls `openFileInFront`; outside the scope it shows a notice naming the path.
- Markdown artifacts already anchor relative links and images on the document's folder (`MarkdownDocumentReader` `baseDir`); T-02 checks it headless.

**PR B, paths everywhere (T-03 to T-06).**

- Chat already turns backtick paths and Markdown links into file chips, checks existence on the thread's machine, and offers Reveal and Open with default app in the context menu (`useFileContextMenu`, `ViewerFileActions`). New: prose absolute and `~/` paths become the same chips (`apps/web/src/proseFilePaths.ts`, a remark plugin before the inline-code tagger; prefix `/`, `~/` or a drive letter only, same existence check). The chip menu gains Open with default app.
- Another machine: a path is attributed to the machine of the thread that wrote it. When that is not the machine being viewed from, the chip names it ("on m4") and opens through that machine's own connection (`assets.createUrl` and file reads on its `environmentId`), read-only, under the grant the viewer already has. When that machine is unreachable (`useUnreachableEnvironmentIds`) the chip and the viewer say "<machine> is offline". Reveal and Open with default app run on the server's machine, so they are offered only for files on the machine being viewed from.
- Dead links: two distinct messages in the chip and the viewer: "File not found on <machine>" with the path (and "Open from <machine>" when another reachable machine has it), and "<machine> is offline". A read the server refuses keeps the server's own words.
- Docs: `docs/user/opening-files-and-links.md`, listed in `docs/README.md`, with neutral machine names.

Rejected: a new web RPC that pulls a file by path over `studio_file_transfer`. That tool is agent-only by design (`handlers.ts` refuses non-thread callers), and a client-facing pull is a new file-read path that changes access rules; reading through the owning machine's connection gives the same read-only result under existing grants (D-03).

Risks: the link script now intercepts same-host relative links that used to navigate inside the frame; every caller passes `fileLinks`, and a caller without it shows a notice rather than failing silently. The rewrite is skipped for pages over 5 MB or with more than 200 references (unchanged limits).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Media scope for an HTML page: its own folder, widened to the enclosing `.specweave/increments/<id>/reports/` folder when the page lives under one. Nothing else (reversible).
- D-02 Local file links are opened by the app, not by the framed page: the hashed link script posts the raw `href`, the app resolves it against the page's path and checks the same scope (reversible).
- D-03 "Open from <machine>" reads through that machine's own connection under existing grants, not a new client RPC over `studio_file_transfer` (reversible; a client pull RPC would be an access change for the owner).
- D-04 Ship in two PRs: A (HTML artifacts) first, then B (chat paths, other machines, dead links, docs) (reversible).
### Open
- none

## Tasks

### T-01 HTML artifacts load media from their scope and open file links
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/htmlFileLinks.ts, repositories/anton-abyzov/specwithcode/apps/server/src/assets/AssetAccess.ts, repositories/anton-abyzov/specwithcode/apps/server/src/assets/HtmlFilePreview.ts, repositories/anton-abyzov/specwithcode/apps/server/src/http.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/files/BrowserDocumentFrame.tsx | Test: vp test run packages/shared/src/htmlFileLinks.test.ts apps/server/src/assets apps/web/src/components/files

### T-02 Headless check of the 1581 gallery and a Markdown artifact
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/file-links/ | Test: node apps/web/tests/file-links/check.mjs

### T-03 Prose paths in chat become file chips
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatMarkdown.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/proseFilePaths.ts | Test: vp test run apps/web/src/proseFilePaths.test.ts

### T-04 Paths on another machine name it and open from it, or say it is offline
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatMarkdown.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/fileMachines.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/paths-everywhere/ | Test: vp test run apps/web/src/components/ChatMarkdown.outside.test.tsx && node apps/web/tests/paths-everywhere/check.mjs

### T-05 Missing files say "File not found on <machine>"
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatMarkdown.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MissingFileNotice.tsx | Test: vp test run apps/web/src/components/chat/MissingFileNotice.test.tsx

### T-06 Opening files and links docs page
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/docs/user/opening-files-and-links.md, repositories/anton-abyzov/specwithcode/docs/README.md | Test: grep -q opening-files-and-links repositories/anton-abyzov/specwithcode/docs/README.md
