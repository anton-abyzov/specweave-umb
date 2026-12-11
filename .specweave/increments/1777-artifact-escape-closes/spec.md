# Escape closes every artifact viewer

## Problem

Anton reported on M5 on December 10, 2026: "When I open the Excalidraw diagram, the Escape button is not working in artifacts. It must be working well. Check for all types of artifacts."

The viewer overlay closes on Escape through one window capture listener (`apps/web/src/components/ViewerOverlayHost.tsx`, `useEscapeCloses`). A viewer that runs in an iframe keeps every key pressed inside it, so that listener never runs:

- Whiteboard: Excalidraw runs in its own same-origin frame (`whiteboard.html`) and autofocuses, so focus starts in the frame.
- HTML file pages (reports, `html_render` pages saved to the project): the locked frame runs only the link script, which never reports Escape.
- PDF: Chromium's built-in viewer.

Viewers that are not frames (sheet, form, doc) also own Escape for their own state (a cell being edited), and the capture listener may close the viewer before they see it.

## Scope

In: Escape in the project Artifacts viewer (`LibraryFileViewer` in the viewer overlay) for every file kind it renders: image, video, PDF, HTML page, HTML source view, sheet, form, whiteboard, deck, workbook, Word document, Markdown, text or source, and the no-preview card. A per-type before/after table from real headless key presses. Design (opens its editor route), installed app (opens a desktop window) and web links (open the browser) are recorded as they are.

Out: a new Escape behaviour for the design editor route or installed app windows.

## Acceptance Criteria

- [x] AC-01: With focus inside the whiteboard editor and nothing to cancel, Escape closes the viewer. With a selection, an open Excalidraw dialog or menu, or text being edited, the first Escape lets Excalidraw cancel it and the viewer stays open; the next Escape closes it.
- [x] AC-02: With focus inside an HTML page frame (a project HTML file, an `html_render` page), Escape closes the viewer unless the browser uses it for the page (a modal dialog or an open auto popover); a locked page runs no scripts of its own (changed after review round 1).
- [x] AC-03: One shared receiver in the viewer overlay handles an Escape reported by a focused frame inside it; it is ignored from a frame that is not focused or not inside the overlay, and from a frame whose own host already handles it.
- [x] AC-04: Every other file kind closes on Escape, and an editor's own state (a sheet cell being edited, a find field) is cancelled first.
- [x] AC-05: A table of every artifact type with Escape before and after the fix, from real headless key presses, is saved in `reports/`, with screenshots or a recording. Any type that cannot be fixed is named as a proof limit.

## Approach

1. Shared frame Escape receiver: a `frameEscape` helper (method name `ui/notifications/report-escape`, the one `html_render` pages already post) used by `ViewerOverlayHost` and `RightPanelTabs`. It accepts a message only from the focused iframe inside its container.
2. Whiteboard sender: `frame/WhiteboardCanvas.tsx` reads Excalidraw's cancelable state before and after an Escape; if Escape changed nothing, it reports the Escape to its parent.
3. HTML file sender: the locked link script and the relay wrapper in `apps/server/src/assets/HtmlFilePreview.ts` report an unused Escape and forward it out.
4. Non-frame editors: reproduce; mark editors that own Escape while they hold state.
5. PDF: test whether a fix is possible (`before-input-event` in the desktop window); otherwise a proof limit.

Rejected: re-dispatching keys from frames as synthetic DOM events (bypasses `isTrusted` and duplicates the overlay rules).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: "Nothing left to cancel" in Excalidraw means the Escape changed none of its cancelable state (selection, editing, open dialog, menu, popup, sidebar, tool). Reversible.
### Open
- none

## Tasks

### T-01 Reproduce Escape per artifact type
- AC: AC-05 | Files: [.specweave/increments/1777-artifact-escape-closes/reports/escape-per-type.md] | Test: headless run on origin/main, table saved

### T-02 Shared frame Escape receiver and whiteboard sender
- AC: AC-01, AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/ViewerOverlayHost.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/frameEscape.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/RightPanelTabs.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/office/whiteboard/frame/WhiteboardCanvas.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/files/BrowserDocumentFrame.tsx] | Test: `node node_modules/vite-plus/bin/vp test run apps/web/src/components/frameEscape.test.tsx`

### T-03 HTML file pages report Escape
- AC: AC-02 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/assets/HtmlFilePreview.ts] | Test: `node node_modules/vite-plus/bin/vp test run apps/server/src/assets/HtmlFilePreview.test.ts`

### T-04 Other viewers and the after table
- AC: AC-04, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/office/*, .specweave/increments/1777-artifact-escape-closes/reports/escape-per-type.md] | Test: headless run on the branch, table saved
