# Android host file viewer and reports

Planned as 1563 (commits and PRs #1126 and #1149 say 1563); renumbered to 1593 because 1563 was already taken.

## Problem

Agents hand over their work as files on the machine: saved reports (`.md` with frontmatter), HTML dashboards, CSV sheets, SVG and PNG pictures, Excalidraw whiteboards and PDFs, linked from replies as `[name](/abs/path)` or a backticked absolute path. On the iPhone a tap opens them in `HostFileViewer`. On the native Android app (`apps/android`) those links render as plain text (`MarkdownLinks.onOpenFile` is never passed; `apps/android/README.md` "Not done yet" lists it), so an Android user cannot read any report or file an agent produced. This blocks parity for the joint 1.0.0.

## Scope

In:

- A full-screen host file viewer on Android ported from `apps/ios/SWCKit/Sources/SWCFeatures/Chat/HostFileViewer.swift`: header with name and folder, copy path, share, close; loading, error and Try again; a file linked from inside a report opens on top and closing returns to the report; content reaches the bottom edge.
- Markdown files as documents (`MarkdownDocument.swift`, `MarkdownProperties.swift`, rules from `packages/shared/src/reportDocument.ts`): frontmatter as title and properties, readable dates, `thread:`/`handoff:`/UUID thread IDs as thread links, empty prefix stays text, rich frontmatter as a YAML block, relative links resolved against the file's folder.
- HTML pages in a locked-down WebView; SVG in a WebView with JavaScript off; raster pictures zoomable; CSV/TSV as a table (`CSVTable.swift`); Excalidraw whiteboards drawn natively (`ExcalidrawView.swift`); PDF rendered with the platform `PdfRenderer`; other text monospaced, JSON pretty-printed.
- Host file links (Markdown links and backticked paths) tappable in chat replies; thread links in a report close the viewer and open the thread.
- Sample data: the `artifacts` scenario gains a report, notes, page, sheet, SVG, whiteboard and PDF, as `apps/ios/SWCKit/Sources/SWCSync/FixtureArtifacts.swift`; unit tests and an emulator UI test that opens each file type.

Out:

- Editing files, saving to the phone, or opening files in other apps (the share action shares the path text, not the file).
- Office documents (`.docx`, `.xlsx`), which the iPhone viewer does not show either.
- The other two wave-two lanes (home/search/wide layout, live engine and Play readiness).

## Acceptance Criteria

- [x] AC-01: Tapping a host file link (`[x](/abs/file.ext)`, `file://` URL or backticked absolute path) of a viewable kind in a chat reply opens the viewer; non-viewable kinds, relative paths and `..` stay plain text and are never handed to the system.
- [x] AC-02: The viewer header shows the file name and its folder, with Copy path, Share and Close (`hostFile.close`); a missing file or offline machine shows the iPhone's sentence with Try again (`hostFile.error`); content runs to the bottom edge.
- [x] AC-03: A Markdown file opens as a document: frontmatter `title` (or the opening `# heading`) becomes the title, flat keys become properties (lists as chips, ISO dates in words, `thread:`/`handoff:`/UUID IDs plus `threadTitle` as one thread link, `thread:` alone stays text), rich frontmatter shows as YAML, a file without frontmatter keeps its body; Kotlin tests mirror `reportDocument.test.ts` and `MarkdownDocumentTests.swift`.
- [x] AC-04: A file linked from inside a report (relative or absolute) opens on top; closing it returns to the report; a thread link in a report closes the viewer and opens the thread.
- [x] AC-05: HTML loads in a WebView with no JavaScript bridge, no file or content access, no DOM storage, no new windows; navigation off the page is blocked, and web links open in the system browser only on tap. SVG loads with JavaScript off.
- [x] AC-06: CSV/TSV renders as a table with a pinned header, numeric columns right-aligned, quoted fields per RFC 4180, capped at 2,000 rows with a note; parser tests match `CSVTable.swift`.
- [x] AC-07: An `.excalidraw` file draws rectangles, ellipses, diamonds, lines, arrows, freedraw and text, fits the screen, pinch-zooms 1-8x and pans, inverts colours in dark mode; decode limits (5,000 elements, 100,000 points) and a parse test match the iPhone.
- [x] AC-08: A PDF renders page by page with `PdfRenderer` from a size-capped download; pictures (PNG, JPEG, GIF, WebP) show zoomable.
- [x] AC-09: `--es fixture artifacts` links every sample file type; `./gradlew test :app:assembleDebug` passes and an emulator UI test opens each type, then a linked file from the report, and closes back.
- [x] AC-10: `apps/android/README.md` drops the file viewer from "Not done yet" and documents the viewer.

## Approach

New package `apps/android/app/src/main/kotlin/com/specwithcode/android/ui/files/`:

- `HostFileViewer.kt`: full-screen `Dialog` (`decorFitsSystemWindows = false`), header, `LoadState`, loading per kind; a nested viewer for linked files; tags `hostFile.viewer`, `hostFile.content`, `hostFile.error`, `hostFile.close`.
- `HostFileFetch.kt`: OkHttp with no cookie jar or cache, `Range: bytes=0-<limit>`, 416 is empty, 200/206 only; text limit 2 MB (whiteboard 16 MB), PDF 32 MB to a cache file deleted on close. A `file:` URL is read only inside the sample data's own temporary folder.
- `HostFileWebView.kt`: the locked-down WebView.
- `CsvTable.kt`, `ExcalidrawScene.kt` (pure, JVM-tested), `ExcalidrawView.kt` (Compose `Canvas`), `PdfPages.kt`.
- `ui/components/markdown/MarkdownDocument.kt` (pure port) and `MarkdownDocumentView.kt` (title, properties card with chips, body through `MarkdownBlocks`).
- `HostFileLink.kt` gains `resolvingRelativeLinks`; `MarkdownText.kt` makes backticked host paths tappable when `onOpenFile` is set.

Shared files, additive only: `ChatScreen.kt` (viewer state, `onOpenFile`), `TranscriptRows.kt` (`RowActions.onOpenFile`), `FixtureArtifacts.kt` (sample files), README.

Rejected: an `Intent.ACTION_VIEW` hand-off to other apps (hands host files to the system, the iPhone never does), PDF.js in a WebView (JavaScript and a 2 MB asset for what `PdfRenderer` does natively), Coil SVG (new dependency; WebView already renders SVG).

Risks: `PdfRenderer` needs a seekable file, so a PDF is downloaded to the app cache; capped and deleted on close. WebView cookies are app-wide on Android; the app keeps no session in WebView cookies, and DOM storage is off.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 HTML pages run their own JavaScript (as on the iPhone's WKWebView) with no bridge; SVG runs with JavaScript off. After review round 2: a page loads subresources only from its own host (scheme, host, port) or inline data, the main frame takes only a GET of itself, and a tapped outside link asks before it opens (Android cannot tell a link tap from a script run by a tap). Pictures from other hosts in a page therefore do not load, unlike the iPhone. After review round 3: the app fetches the page itself and serves it to the web view with a Content-Security-Policy (header and a leading meta tag) limited to the page's own origin for loads and connections, plus `sandbox allow-scripts`; this also covers redirects and WebSockets, which the request hook never sees. `HostPagePolicyTest` (emulator) proves a second host gets nothing and fails without the policy. After review round 4: the app's file fetch follows no redirects (a signed URL that redirects is refused for pages, text, sheets, whiteboards and PDFs; raster pictures load through Coil, which follows redirects, as on the iPhone), and the served header carries the full policy.
- D-02 Share sends the file's path as text, matching the iPhone's copy-path action; the file itself is not exported.
- D-03 PDF download cap 32 MB; larger files show an error rather than a partial document.
### Open
- none

## Tasks

### T-01 Markdown documents and relative links
- AC: AC-03 | Files: `ui/components/markdown/MarkdownDocument.kt`, `ui/components/markdown/MarkdownDocumentView.kt`, `ui/components/markdown/HostFileLink.kt`, `app/src/test/.../MarkdownDocumentTest.kt`, `HostFileLinkTest.kt` | Test: `./gradlew :app:testDebugUnitTest`

### T-02 Sheets and whiteboards
- AC: AC-06, AC-07 | Files: `ui/files/CsvTable.kt`, `ui/files/ExcalidrawScene.kt`, `ui/files/ExcalidrawView.kt`, `app/src/test/.../CsvTableTest.kt`, `ExcalidrawSceneTest.kt` | Test: `./gradlew :app:testDebugUnitTest`

### T-03 Viewer, fetch, web view and PDF
- AC: AC-02, AC-04, AC-05, AC-08 | Files: `ui/files/HostFileViewer.kt`, `HostFileFetch.kt`, `HostFileWebView.kt`, `PdfPages.kt`, `app/build.gradle.kts`, `app/src/test/.../HostFileFetchTest.kt` | Test: `./gradlew :app:testDebugUnitTest`

### T-04 Chat wiring
- AC: AC-01, AC-04 | Files: `ui/components/MarkdownText.kt`, `ui/chat/ChatScreen.kt`, `ui/chat/TranscriptRows.kt` | Test: `./gradlew :app:testDebugUnitTest`

### T-05 Sample files, UI test and docs
- AC: AC-09, AC-10 | Files: `sync/.../FixtureArtifacts.kt`, `sync/src/test/.../ThreadLinkAndArtifactsTest.kt`, `app/src/androidTest/.../FixtureSmokeTest.kt`, `apps/android/README.md` | Test: `./gradlew test :app:assembleDebug` and `:app:connectedDebugAndroidTest` on an emulator
