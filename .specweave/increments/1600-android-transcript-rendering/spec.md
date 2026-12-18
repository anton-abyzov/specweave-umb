# Android chat transcript rendering parity with iPhone

## Problem

The native Android app (`apps/android`) renders replies with a small Markdown reader that knows headings, paragraphs, flat lists, quotes and code. Agents routinely answer with tables, screenshots (`![caption](/absolute/path)`), Mermaid diagrams and `studio://thread/...` links to other threads; on Android these show as raw pipes, raw image syntax, a code block and dead text. Long transcripts lay out every row. The iPhone app (`apps/ios`) already handles all of these and is the specification for a joint 1.0.0.

## Scope

In:

- Parser parity with `apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownParser.swift`: tables, images lifted out of paragraphs, closed ```` ```mermaid ```` fences as diagrams, nested lists with task markers, setext headings, nested quotes (bounded depth).
- Tables that fit phone width (per-column width from visible text, 72 to 240 dp, sideways scroll).
- Inline and block images from the web and from the conversation's machine (`assets.createUrl` `media-file`), plus the one-picture fallback for replies that name a screenshot by path. Coil 3 as the image library.
- Mermaid diagrams drawn offline with the same bundled Mermaid 11.17.2, in a locked-down off-screen WebView; viewers run no JavaScript. Theme from the Android Weave tokens, security scrub, one retry on a lost page, 12 s timeout, scale rule (fit down to 0.5, else 0.7 with sideways scroll), 520 dp height cap, tap to open full screen with zoom, view source, copy.
- Thread links (`studio://thread/<id>` and `studio://thread/<environment>/<id>`) that open the named thread, resolved against each machine's whole live thread list (subagents included), with the iPhone resolver's rules.
- "Show earlier messages" transcript window (150 rows a step), as `TranscriptWindow.swift`.
- An `artifacts` sample scenario exercising all of the above, unit tests and an emulator smoke test.

Out:

- Server cursor paging of bounded thread snapshots (the iPhone does not page either; the README gap stays).
- Archived-thread lookup for thread links (`orchestration.getArchivedShellSnapshot`); a link to an archived thread reads as missing.
- The file viewer for host files (`.md`, `.html`, `.csv`, PDF). Host file links stay inert text until the viewer lane lands; the callback is exposed for it.
- Frontmatter property cards (`MarkdownProperties.swift`), left to the report viewer lane.

## Acceptance Criteria

- [x] AC-01: `MarkdownParser.parse` returns table, image, diagram, nested list (with task markers) and nested quote blocks for the same inputs the iPhone parser does; an unclosed mermaid fence stays code.
- [x] AC-02: A Markdown table renders as a grid whose columns are sized from their longest visible cell between 72 and 240 dp and scrolls sideways when wider than the screen.
- [x] AC-03: `![alt](https://...)` and `![alt](/abs/path.png)` render as pictures with a caption; host pictures load through a URL the machine signs; an unavailable picture reads "Image unavailable"; a finished reply that names a picture only by path shows it as a thumbnail. Unsafe schemes and relative paths never load.
- [x] AC-04: A closed mermaid fence draws as a diagram offline with no network and no JavaScript bridge; the scale rule, 520 dp cap, full-screen zoom, source toggle and copy match the iPhone; a broken diagram shows Mermaid's error and its source.
- [x] AC-05: Tapping a `studio://thread/...` link opens that thread (by ID on its machine, then a unique title), or shows the iPhone's error sentence; other `studio://`, `studio-dev://` and `specwithcode://` links stay plain text.
- [x] AC-06: A transcript longer than 150 rows shows the newest 150 and a "Show earlier messages" button (`chat.showEarlier`) that reveals 150 more without moving the reader.
- [x] AC-07: `--es fixture artifacts` opens chats with diagrams, a table, a drawable host picture, a web-free picture fallback and a thread link; unit tests and the emulator smoke test cover it.
- [x] AC-08: The README documents the reusable composables; `THIRD_PARTY_NOTICES.md` and Settings > Open-source licenses list Coil and Mermaid on Android.

## Approach

New files under `apps/android/app/src/main/kotlin/com/specwithcode/android/ui/components/markdown/`: `MarkdownMedia.kt`, `HostFileLink.kt`, `MarkdownThreadLink.kt`, `MarkdownTable.kt`, `MarkdownImage.kt`, `MermaidConfig.kt`, `MermaidRenderer.kt`, `MermaidDiagram.kt`, `TranscriptWindow.kt`. `MarkdownParser.kt` and `MarkdownText.kt` keep their public signatures with defaulted parameters. The engine gains `hostFileURL` and `threadLinkMachines` with no-op defaults (`AppEngine.kt`), filled in `LiveEngine` and `FixtureEngine`. Shared files (`ChatScreen.kt`, `TranscriptRows.kt`, `FixtureEngine.kt`) get small additive edits.

Mermaid: a Gradle task copies `mermaid.min.js` and its license from `apps/ios/SWCKit/Sources/Weave/Resources/Mermaid` into generated assets, so both apps ship one file and one version; the build fails if it is missing. Android has no content worlds, so the library runs in the off-screen page with JavaScript on, network blocked (`blockNetworkLoads`, CSP `default-src 'none'`, `shouldInterceptRequest` empty), file and content access off, and no `addJavascriptInterface`. The source goes in as a JSON string literal; results are polled with `evaluateJavascript`. Viewers are WebViews with JavaScript off.

Rejected: rasterizing SVG natively (no maintained Compose SVG renderer with Mermaid's CSS), a JavaScript bridge (lets a page message the app), committing a second copy of the 3.5 MB library.

Risks: WebView memory with many diagrams on screen (viewers are created only for visible rows in a `LazyColumn`).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Image library → Coil 3 (`coil-compose`, `coil-network-okhttp`), keeps OkHttp 4.12.
- D-02 Host file links (non-image) → inert until the viewer lane; never handed to a browser or intent.
- D-03 Mermaid theme → derived from Android Weave tokens, not the iPhone hexes.
### Open
- none

## Tasks

### T-01 Parser parity and tables
- AC: AC-01, AC-02 | Files: `ui/components/MarkdownParser.kt`, `ui/components/MarkdownText.kt`, `ui/components/markdown/MarkdownTable.kt`, `app/src/test/.../MarkdownParserTest.kt` | Test: `./gradlew :app:testDebugUnitTest`

### T-02 Images and host pictures
- AC: AC-03 | Files: `ui/components/markdown/MarkdownMedia.kt`, `HostFileLink.kt`, `MarkdownImage.kt`, `sync/.../AppEngine.kt`, `LiveSessions.kt`, `gradle/libs.versions.toml`, `app/build.gradle.kts` | Test: `./gradlew :app:testDebugUnitTest`

### T-03 Mermaid diagrams
- AC: AC-04 | Files: `ui/components/markdown/Mermaid*.kt`, `app/build.gradle.kts` | Test: `./gradlew :app:testDebugUnitTest` plus `:app:connectedDebugAndroidTest`

### T-04 Thread links and transcript window
- AC: AC-05, AC-06 | Files: `ui/components/markdown/MarkdownThreadLink.kt`, `sync/.../ThreadLinkResolver.kt`, `ui/chat/ChatScreen.kt`, `ui/chat/TranscriptRows.kt`, `ui/chat/ChatViewModel.kt` | Test: `./gradlew test`

### T-05 Sample data, smoke test and docs
- AC: AC-07, AC-08 | Files: `sync/.../FixtureArtifacts.kt`, `FixtureEngine.kt`, `app/src/androidTest/...`, `apps/android/README.md`, `THIRD_PARTY_NOTICES.md`, `ui/settings/LicensesScreen.kt` | Test: `./gradlew test :app:assembleDebug` and the emulator smoke test
