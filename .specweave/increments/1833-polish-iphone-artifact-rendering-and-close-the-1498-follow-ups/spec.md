# Polish iPhone artifact rendering and close the 1498 follow-ups

## Problem

Increment 1498 made Mermaid, reports and files render on iPhone and shipped as build 56. Its reviews and two live checks left six follow-ups, and the screens still have rough edges at iPhone Duo width:

- A pie chart's second and third slices are near-white in light mode (near-black in dark), so slices and legend swatches vanish into the panel.
- A gantt chart is laid out 1,008 points wide and shrunk to the reply, leaving its text about 4 points tall; its axis dates overlap.
- If WebKit ends the renderer's process mid-draw, the diagram can stay "Couldn't draw this diagram" until relaunch.
- A report saved from a thread continued on another machine (`handoff:` ID) shows the raw ID instead of a link.
- On desktop, a file tile in the viewer's Artifacts strip replaces the open report with no Back.
- The 1498 review claimed removing `foreignObject` blanks KaTeX and architecture-diagram labels.
- Polish: flowchart boxes are sharp-cornered against rounded cards; the file viewer's header repeats the file name on both lines and cuts it in the middle; an HTML page stops above the home bar.

## Scope

In: the Mermaid theme, layout and crash recovery on iPhone; `handoff:` thread links (shared and iPhone); the desktop Artifacts-strip Back; the iPhone file viewer header and page edge; tests, simulator evidence, a TestFlight build.

Out: rendering KaTeX math inside diagrams (needs HTML labels, which stay off on both apps); a new App Store submission (0.1.9 with build 56 is in review); the report body typography, tables, sheets and whiteboards, which were reviewed for this increment and left as they are.

## Acceptance Criteria

- [ ] AC-01: In light and dark, every pie slice (first 12) has its own colour, none close to the panel's; the legend swatches match.
- [ ] AC-02: A diagram that fits the reply at 0.5 of its size or more is fitted; a wider one is drawn at 0.7 of its size and scrolls sideways in the reply. A drawing taller than 520 points is scaled down to that height, which may take either case below these factors; a gantt chart is laid out 640 points wide with short axis dates that do not overlap. Diagrams that fit keep today's size.
- [ ] AC-03: A diagram whose renderer process ends mid-draw is tried once more on a fresh page; if that fails too, the failure is not kept, so it draws when shown again.
- [ ] AC-04: A report whose `thread` is a `handoff:` ID shows one Thread row linking to the thread by its title, on desktop and iPhone.
- [ ] AC-05: On desktop, opening a file from the Artifacts strip beside an open report shows the file in the report's place with Back to the report.
- [ ] AC-06: Architecture diagrams draw with their labels and the scrub still removes `foreignObject`; the `foreignObject` claim is tested and recorded.
- [ ] AC-07: Plain diagram boxes have the app's corner radius; the file viewer header shows the name and then its folder; an HTML page reaches the bottom edge.
- [ ] AC-08: Before and after iPhone Duo simulator screenshots, light and dark, for the Mermaid card (flowchart, gantt, pie), report, sheet, whiteboard and HTML page.
- [ ] AC-09: TestFlight build 59 is uploaded and valid (57 and 58 were taken by other work on November 28). App Store 0.1.9 (build 56, in review) is untouched.

## Approach

- `apps/ios/SWCKit/Sources/Weave/Markdown/MermaidDiagram.swift`: pie palette and stroke variables per scheme; render into a 640-point host element; gantt font, bar and axis settings; round plain boxes after the scrub; `perform` retries a lost page once (`Attempt`), with the page's death taken from the script error or WebKit's notice, whichever comes first; the card measures its width and draws wide diagrams at `minScale` in a sideways scroll.
- `packages/shared/src/reportDocument.ts`, `apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownDocument.swift`: `handoff:` joins `thread:` as a thread ID shape.
- `apps/web/src/components/ViewerOverlayHost.tsx`: a strip tile with a file path, while no strip-opened viewer shows, opens through `openFileInFront`.
- `apps/ios/SWCKit/Sources/SWCFeatures/Chat/HostFileViewer.swift`: folder on the second header line; the page ignores the bottom safe area.
- `foreignObject`: tested with the bundled Mermaid 11.17.2 in a WKWebView harness. With `htmlLabels: false`, architecture, block, mindmap, requirement, kanban and 12 more types emit SVG `<text>`; only `journey` emits `foreignObject`, and it repeats that text as `<text>`. KaTeX is not rendered at all with HTML labels off (the `$$…$$` source shows as text), on desktop too. So the scrub stays strict; no change.
- Risk: the crash path cannot be driven from a unit test (the renderer is UIKit-only and the package tests run on macOS). It is covered by reading the code and by the review.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01: The scrub keeps removing `foreignObject`. The claim that it blanks labels did not reproduce, and allowing HTML islands into the display view widens what untrusted diagram text can put on screen. Reversible.
- D-02: KaTeX in diagrams stays unrendered, as on desktop. Rendering it needs `htmlLabels: true`, which both apps turn off for safety.
- D-03: The build goes to TestFlight only. A new App Store version is staged only after 0.1.9 clears review, and nothing is submitted without the owner's yes after a device launch.

### Open
- none

## Tasks

### T-01 Mermaid theme, layout and wide-diagram scroll
- AC: AC-01, AC-02, AC-06, AC-07 | Files: apps/ios/SWCKit/Sources/Weave/Markdown/MermaidDiagram.swift, apps/ios/SWCKit/Tests/SWCFeaturesTests/ArtifactParsingTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter ArtifactParsingTests

### T-02 Renderer crash retry
- AC: AC-03 | Files: apps/ios/SWCKit/Sources/Weave/Markdown/MermaidDiagram.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios && SIM_NAME="SWC 1498 Duo" make sim-test ONLY=SpecWithCodeUITests/ArtifactRenderingUITests

### T-03 Handoff thread links
- AC: AC-04 | Files: packages/shared/src/reportDocument.ts, packages/shared/src/reportDocument.test.ts, apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownDocument.swift, apps/ios/SWCKit/Tests/SWCFeaturesTests/MarkdownDocumentTests.swift | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/reportDocument.test.ts

### T-04 Desktop: Artifacts strip opens in place with Back
- AC: AC-05 | Files: apps/web/src/components/ViewerOverlayHost.tsx, apps/web/src/components/chat/ReportMarkdownLinks.test.tsx | Test: cd apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/chat/ReportMarkdownLinks.test.tsx

### T-05 File viewer header and page edge
- AC: AC-07 | Files: apps/ios/SWCKit/Sources/SWCFeatures/Chat/HostFileViewer.swift, apps/ios/SWCKit/Tests/SWCFeaturesTests/ArtifactParsingTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter ArtifactParsingTests

### T-06 Simulator evidence
- AC: AC-08 | Files: apps/ios/SWCKit/Sources/SWCSync/FixtureArtifacts.swift, apps/ios/UITests/ArtifactRenderingUITests.swift | Test: ls reports/evidence/iphone

### T-07 TestFlight build
- AC: AC-09 | Files: apps/ios/project.yml | Test: asc builds info --app 6824245458 --latest --platform IOS --output json

## PR review responses

Round 1, Muse Wonder Full 1.0 at xhigh, PR #1033 (`reports/reviews/review-muse-wonder-full-1.0-1.md`), verdict fix first.

- M1 fixed: every layout failure except a script exception or an unusable result counts as a lost page, is retried once and is never cached.
- M2 fixed: a page that does not finish loading in 10 seconds is recycled, so the queue moves on.
- M3 fixed: AC-02 now states the implemented rule (fit down to 0.5, else 0.7 and scroll, 520 point height cap); the test asserts the numbers.
- M4 fixed: until the reply's width is known the card holds empty space, so no drawing is built twice.
- L1 fixed: a retry page that fails to start gets the second round. L2 fixed: the render deadline is cancelled when the render ends.
- Not changed: strip tiles without file metadata (rendered pages, links) keep the overlay, since they have no file to open in the linked pane. Fixed bottom bars in an HTML page sit under the home indicator; the page owns its safe-area padding, as in Safari.
- L3 fixed: `thread:` or `handoff:` with nothing after it stays text, on the phone and the desktop.
