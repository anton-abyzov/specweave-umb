# Render Mermaid, reports and artifacts cleanly on iPhone

## Problem

On the iPhone app (owner's iPhone Duo), what agents hand over reads badly:

- Mermaid diagrams never render. The native renderer (`apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownText.swift`) has no Mermaid support, so a ```` ```mermaid ```` fence in a reply or a `.md` file shows as a raw code block.
- A saved report opened from its link shows one giant heading at the top and little else that looks like a document. Reports from `studio_report_save` start with YAML frontmatter (`---`, `title:`, `thread:`, `savedAt:` ... `---`). `MarkdownParser` reads the opening `---` as a rule, joins the key lines into a paragraph, and the closing `---` turns that paragraph into a setext H2. Every frontmatter key ends up in one bold heading. The web app already handles this with `markdownDocument` (`packages/shared/src/reportDocument.ts`): title, property table, then the body.
- File views have no document typography. Tables use fixed 154 pt columns, and CSV/TSV sheets show as monospaced text. Whiteboards (`.excalidraw`), workbooks (`.xlsx`) and source files are not links at all on the phone. `HostFileLink.kind` returns nil for them, and the server's host text allowlist (`HOST_TEXT_PREVIEW_EXTENSIONS`) refuses them.

## Scope

In:
- Mermaid in replies and in `.md` files: rendered offline from a bundled Mermaid build, in the app's light or dark scheme, fit to the phone's width, with a full-screen pinch-zoom view. The source code stays one tap away.
- Markdown files laid out as documents: a title, frontmatter as a property card with chips, comfortable type, and better tables and code blocks.
- CSV/TSV as a native table. `.excalidraw` whiteboards drawn natively.
- A fixture scenario that shows these replies and files on the simulator without a live server.
- iOS TestFlight build, staged on App Store Connect.
- Added by the owner: a `.md` file linked from a report must open, rendered, with a way back, on desktop and iPhone. On desktop, clicking a file card under a report closed the report.
- Added by the owner: desktop report viewer at the level of Claude desktop's document viewer. Frontmatter labels in words, the thread as a link named by its title, dates in words, tables inside the text column.

Out:
- `.docx` preview.
- Editing anything on the phone.
- Running scripts inside HTML pages beyond what the server's sandbox already allows.

## Acceptance Criteria

- [ ] AC-01: A closed ```` ```mermaid ```` fence in a reply or a `.md` file renders as a diagram on the iPhone. It works with no network, follows the app's light/dark appearance and fits the screen width. A tap opens a full-screen view that zooms with a pinch. A syntax error shows the source with a short note, never a blank box; a fence that is not closed yet stays code (a closed fence draws even while the rest of the reply streams, since its source no longer changes). A timeout or a crashed renderer is not remembered: the diagram tries again when it reappears.
- [ ] AC-02: Mermaid source is treated as untrusted. The renderer uses `securityLevel: "strict"`, `htmlLabels: false`, `maxTextSize`/`maxEdges` limits and the same `secure` key list as the web app. The source reaches the page only as a `callAsyncJavaScript` argument. The page has a no-network CSP and cancels every navigation. The page returns an SVG (scripts, `on*` attributes and non-anchor links stripped) and its size; the SVG is shown in web views with JavaScript off. A layout that hangs fails after 12 seconds and the page is replaced.
- [ ] AC-03: A Markdown file with flat frontmatter opens as a document: its title (frontmatter `title` or the opening `# heading`), a property card with one row per key (list values as chips), then the body. Frontmatter too rich for a card shows as a YAML code block. A file that opens with a `---` rule around prose renders as written. Replies with leading frontmatter get the same treatment.
- [ ] AC-04: Tables size their columns to content, between a minimum and a maximum width, and scroll sideways only when wider than the screen. A CSV/TSV file opens as a table with a sticky header row.
- [ ] AC-05: A linked `.excalidraw` file opens as a drawing (rectangles, ellipses, diamonds, lines, arrows, free draw and text), fit to the screen and pinch-zoomable. The server serves `.excalidraw` as host text so the phone can fetch it.
- [ ] AC-06: Unit tests cover frontmatter and document parsing (ported from the TS vectors), Mermaid fence detection, CSV parsing, the Excalidraw scene decoding and the new server extension. Existing Markdown and HostFileLink tests still pass.
- [ ] AC-07: iPhone Duo simulator screenshots, before and after, of a Mermaid reply, a saved report and one other artifact, in light and dark.
- [ ] AC-09: On desktop, clicking a file card under a report in the viewer opens that file in the report's place with Back to the report, instead of closing the report. Links in the report text keep working (absolute, sibling and `../` paths).
- [ ] AC-10: On iPhone, a link in a report to another file (absolute or relative to the report's folder) opens it on top of the report; closing it returns to the report. A thread link in a report opens the thread.
- [ ] AC-11: Frontmatter reads like a document on desktop and iPhone: camelCase and snake_case keys as words (`threadTitle` reads "Thread title"), `thread` (an ID this app mints: `thread:…` or one holding a UUID) plus `threadTitle` as one link named by the title, ISO dates and timestamps in words. Report tables on desktop stay inside the text column and scroll inside their frame.
- [ ] AC-08: A new iOS build is on TestFlight and staged as an App Store version with What's New text. Review submission waits for a real-device launch and the owner's yes (asc guard).

## Approach

1. Fixture harness, its own first commit (`FixtureEngine.swift`, `HostFileViewer.swift`). An `artifacts` scenario adds a thread whose replies hold Mermaid fences and links to a report `.md`, an HTML page, a CSV, an SVG and an `.excalidraw`. The scenario writes those files to a temporary folder and `hostFileURL` returns their `file://` URLs. The viewer reads `file://` URLs directly; only the fixture engine ever returns one. Before screenshots come from main plus this commit alone.
2. Markdown document model (`Weave/Markdown/MarkdownDocument.swift`, new). A Swift port of `reportFrontmatter`, `markdownDocument` and `headingText`, including the rule that the first line after `---` must be a key. `MarkdownParser.parse` drops a leading frontmatter block from replies. `HostFileViewer` renders a document page: serif title, property card, body.
3. Mermaid (`Weave/Markdown/MermaidDiagram.swift`, new; `Weave/Resources/mermaid.min.js`). `MarkdownBlockView` routes `.code(language: "mermaid")` to `MermaidDiagramView`. One shared off-screen `WKWebView` loads the bundled UMD build once and renders one diagram at a time with the web app's config, then returns the SVG and its size. Results are cached by source and scheme. Each diagram shows in a small non-interactive `WKWebView` holding the static SVG, with its height reserved from the cached aspect ratio so the bottom-anchored transcript does not jump. Tapping opens a full-screen sheet with a zoomable `WKWebView` (maximum scale 6). The theme is `base`, with theme variables from the Weave tokens for light and dark. The parser only emits `.code` for closed fences in finished text; streaming replies parse uncached, and a fence that is not closed stays code.
4. Tables (`MarkdownText.swift`): content-sized columns (min 72 pt, max 240 pt). `CSVTable.swift` (new) parses CSV/TSV with quotes and shows a `Grid` with a sticky header row.
5. Whiteboard (`packages/shared/src/filePreview.ts`, `HostFileLink.swift`, `ExcalidrawView.swift`, new): `.excalidraw` joins the host text allowlist. The phone decodes the scene's elements and draws them with SwiftUI `Canvas`, using the element's stroke and background colors, inverted for dark mode the way Excalidraw does.
6. Notices: Mermaid (MIT) goes in `THIRD_PARTY_NOTICES.md` and the iOS acknowledgements. `node scripts/studio-brand-audit.mjs` must pass.
7. Release: PR, CI, merge. The server-side `.excalidraw` change ships with `request-release.sh`. iOS goes out with `make testflight`, then `asc release stage` and What's New.

Rejected:
- One live `WKWebView` per diagram that loads the 3 MB Mermaid build each time: too slow and too heavy on memory in long transcripts.
- Snapshotting diagrams to images: WebKit does not reliably paint off-screen views, and a bitmap loses crispness when zoomed.
- Server-side Mermaid rendering: needs a DOM on the host, and older machines would not have it.

Risks:
- Bundle size grows by about 3 MB.
- Mermaid's lazy-loaded diagram types: the UMD build bundles them all. Verify with the simulator offline.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01: Mermaid is bundled in the app rather than loaded from a CDN, so diagrams render offline and no third party sees the phone. Reversible.
- D-02: Source-code files (`.ts`, `.swift` and so on) stay off the host text allowlist. That widens what a paired phone can read anywhere on the host, so it stays out until the owner asks. Code in replies already renders as code blocks.
- D-03: `.xlsx` and the app's own `.sheet.json` sheets are out of this increment (`.sheet.json` still opens as pretty-printed JSON). The phone's scope for `filesystem:read` varies; CSV/TSV cover the sheets agents export as text. Corrected after the plan review pointed out agent sheets are `.sheet.json`.
- D-05: Desktop report tables stay in the text column (as Claude desktop sets them), replacing the earlier rule that a table spreads across the reader up to 72rem. The owner named the breakout as a defect. `apps/web/tests/report-readability/verify.mjs` now checks the in-column rule.
- D-04: App Store review submission waits for the owner's real-device launch and explicit yes. TestFlight upload and staging go ahead.

### Open
- none

## Tasks

### T-01 Fixture artifacts scenario
- AC: AC-07 | Files: apps/ios/SWCKit/Sources/SWCSync/FixtureEngine.swift, apps/ios/SWCKit/Sources/SWCSync/FixtureArtifacts.swift, apps/ios/SWCKit/Sources/SWCFeatures/Chat/HostFileViewer.swift | Test: cd apps/ios && SIM_NAME="SWC 1498" Tools/sim.sh run artifacts

### T-02 Markdown documents and frontmatter
- AC: AC-03, AC-06 | Files: apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownDocument.swift, apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownParser.swift, apps/ios/SWCKit/Sources/SWCFeatures/Chat/HostFileViewer.swift, apps/ios/SWCKit/Tests/SWCFeaturesTests/MarkdownDocumentTests.swift | Test: cd apps/ios/SWCKit && swift test --filter 'MarkdownDocument|Markdown'

### T-03 Mermaid diagrams
- AC: AC-01, AC-02, AC-06 | Files: apps/ios/SWCKit/Sources/Weave/Markdown/MermaidDiagram.swift, apps/ios/SWCKit/Sources/Weave/Resources/mermaid.min.js, apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownText.swift, apps/ios/SWCKit/Package.swift, THIRD_PARTY_NOTICES.md | Test: cd apps/ios/SWCKit && swift test --filter Mermaid

### T-04 Tables and CSV
- AC: AC-04, AC-06 | Files: apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownText.swift, apps/ios/SWCKit/Sources/SWCFeatures/Chat/CSVTable.swift | Test: cd apps/ios/SWCKit && swift test --filter CSV

### T-05 Whiteboards
- AC: AC-05, AC-06 | Files: packages/shared/src/filePreview.ts, packages/shared/src/filePreview.test.ts, apps/ios/SWCKit/Sources/Weave/Markdown/HostFileLink.swift, apps/ios/SWCKit/Sources/SWCFeatures/Chat/ExcalidrawView.swift | Test: cd apps/ios/SWCKit && swift test --filter Excalidraw

### T-06 Simulator evidence
- AC: AC-07 | Files: .specweave/increments/1595-render-mermaid-reports-and-artifacts-cleanly-on-iphone/reports/ | Test: ls reports/*.png

### T-08 Desktop: report file cards open in place
- AC: AC-09 | Files: apps/web/src/components/chat/ThreadArtifacts.tsx, apps/web/src/components/chat/ReportMarkdownLinks.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/chat/ReportMarkdownLinks.test.tsx

### T-09 Frontmatter and tables like a document (desktop and iPhone)
- AC: AC-11 | Files: packages/shared/src/threadReport.ts, packages/shared/src/reportDocument.ts, packages/shared/src/reportDocument.test.ts, apps/web/src/index.css, apps/web/tests/report-experience/report-doc.tsx, apps/web/tests/report-readability/verify.mjs, apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownDocument.swift, apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownProperties.swift | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/reportDocument.test.ts

### T-10 iPhone: linked files and threads from a report
- AC: AC-10 | Files: apps/ios/SWCKit/Sources/Weave/Markdown/HostFileLink.swift, apps/ios/SWCKit/Sources/SWCFeatures/Chat/HostFileViewer.swift, apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift, apps/ios/UITests/ArtifactRenderingUITests.swift | Test: cd apps/ios/SWCKit && swift test --filter MarkdownDocument

### T-07 TestFlight build and App Store staging
- AC: AC-08 | Files: apps/ios/project.yml | Test: asc builds info --app 6824245458 --latest --platform IOS --output json

## Plan review responses

Muse Wonder Full 1.0 at xhigh, `reports/reviews/review-muse-wonder-full-1.0-1.md`. Verdict: proceed with changes.

- Streaming gate: only a closed, non-empty fence becomes a diagram; an open fence stays code (tested).
- SVG sanitizing and script injection: the source goes in as a `callAsyncJavaScript` argument; the page strips scripts, `on*` and non-anchor links; display views run no JavaScript, load nothing and cancel navigation.
- AC-02 wording fixed (SVG plus size).
- Collapsed replies: a diagram counts 700 toward the collapse budget and is never cut; it shows whole or after Show more.
- Wedged renderer: 12-second timeout, page recycled on timeout or process death, `maxTextSize` 50000 and `maxEdges` 500, sources over 50000 characters stay code.
- Aspect cache: rendered results (with size) are cached by source and scheme, 80 entries.
- Whiteboards fetch up to 16 MB (the desktop's cap); deleted and image elements are skipped; dark mode inverts ink like Excalidraw.
- `.sheet.json`: D-03 corrected.
- Title lift for files without frontmatter: ported (`MarkdownDocument.page`).
- Fixture `file://` reads: limited to the fixture's own temporary folder.
- Not taken: theme `base` stays (Weave palette in both schemes); D-02 stays until the owner asks; HTML pages are served as written (agent pages already set a viewport, fixture checked).

## PR review responses (round 1)

Muse Wonder Full 1.0 at xhigh, `reports/reviews/review-muse-wonder-full-1.0-pr-1.md`, verdict fix first. Fixed in the commit after `c1714a1d2`:

- High, renderer wedge: `recycle()` now resumes every load waiter with failure, so a page that dies while loading cannot stall the queue.
- High, thread link shown as raw Markdown: a value holding a Markdown link is never treated as an identifier.
- Medium: timeouts, crashed and unstartable pages are not cached (the diagram retries when it reappears); the SVG scrub drops `a`, `image`, `img`, `foreignObject`, SMIL, `iframe`/`object`/`embed`, `src`, every non-fragment `href` (no `data:` exception) and outside `url()` in style text and attributes; thread IDs must look like `thread:…` or hold a UUID on both platforms; whiteboards keep at most 100,000 points and compute bounds once; the UI walk asserts the fixture's flowchart renders and no diagram fails.
- Low, taken: sizes must be finite and are clamped to 100,000 pt; CSV drops a byte-order mark; the fixture file read honours the size cap and resolves symlinks; AC-01 reworded to the closed-fence rule.
- Low, left: Swift date parity for timestamps without seconds or with colonless offsets (shown as written), semicolon CSV, four-line cell clip, reference-style links, frontmatter cards in the sender's own bubble, table width memoization.
