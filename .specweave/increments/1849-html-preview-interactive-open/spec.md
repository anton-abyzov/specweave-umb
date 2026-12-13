# Restricted HTML preview notice and user-opened interactive pages

## Problem

A local HTML page that builds its UI with JavaScript (a video review page with a selector, a queue and a player) opens in the app's file viewer as an empty shell: blank selector, empty queue, a 0:00 video. The viewer runs the page under a locked policy that blocks the page's own scripts (`apps/server/src/assets/HtmlFilePreview.ts`), on purpose. The reader gets no hint why, and no way from the viewer to run the page as written. The same file works when opened in Chrome from disk. Reported December 12, 2026 on m1 with a FELAFU touch review page.

## Scope

In: a notice in the HTML file viewer when the page has scripts that the preview blocked, and a button beside it that opens the file in the machine's default browser, only when the reader clicks it. Out: running page scripts inside the app, any change to the locked or wrapper policies beyond the hashed scripts, a new RPC, desktop IPC changes.

## Acceptance Criteria

- [ ] AC-01: The locked page's hashed link script reports, once and with no payload, when the page holds script elements or inline event handlers that the preview blocks; the wrapper relay forwards that report to the app and nothing else new. The locked and wrapper policies keep their directives (script-src stays the two hashes).
- [ ] AC-02: The file viewer shows a notice "Preview only: this page's scripts don't run here" for such a page, and no notice for a script-free page.
- [ ] AC-03: The notice carries an "Open in browser" button that, only on a click, opens the file's own path (from the app, never from the page) with the host machine's default app through the existing `shell.openInEditor` `file-manager` route; the button is hidden when that route is unavailable, and names the machine when the file lives on another one.
- [ ] AC-04: Focused server and web tests pass headless, and web and server typechecks are clean.

## Approach

1. `HtmlFilePreview.ts`: append a DOM check to `HTML_FILE_LINK_SCRIPT` (after DOMContentLoaded: any `script` other than the link script, or any element with an `on*` attribute) that posts `{jsonrpc:"2.0",method:"specwithcode/notifications/page-scripts"}` once; the relay forwards that exact bare notification. Hashes follow the script constants, so CSP updates itself.
2. `BrowserDocumentFrame.tsx` `HtmlFileFrame`: accept that notification from the trusted frame (no user-activation gate, since it opens nothing) and render the notice strip above the frame; the button calls `useFileContextMenu(environmentId).activate("open", { environmentId, hostPath: filePath })`.
3. Tests: `HtmlFilePreview.test.ts` (vm-run script tests), `BrowserDocumentFrame.test.tsx` (notice and button).

Rejected: a response header (the parent cannot read iframe headers); a banner inside the wrapper (second file read, off-theme); widening desktop `openExternal` to `file:` (opens on the viewer's device, not the file's host, and opens a general renderer-to-OS route).

Risk: a page served raw (not UTF-8 or over the rewrite limit) has no link script, so no notice; same as today.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Open with the default app (`open <path>` on macOS), not a forced browser → reversible; `.html` opens in the default browser on a normal setup.
- D-02 The notice says "Preview only", the button "Open in browser" (or "Open in browser on <machine>").
### Open
- none

## Tasks

### T-01 Report blocked page scripts from the locked page
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/assets/HtmlFilePreview.ts, repositories/anton-abyzov/specwithcode/apps/server/src/assets/HtmlFilePreview.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/assets/HtmlFilePreview.test.ts

### T-02 Notice and Open in browser button in the file viewer
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/files/BrowserDocumentFrame.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/files/BrowserDocumentFrame.test.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/files/BrowserDocumentFrame.test.tsx

### T-03 Checks, PR, review and merge
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/files/BrowserDocumentFrame.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/typescript/bin/tsc --noEmit --project apps/web/tsconfig.json && node node_modules/typescript/bin/tsc --noEmit --project apps/server/tsconfig.json
