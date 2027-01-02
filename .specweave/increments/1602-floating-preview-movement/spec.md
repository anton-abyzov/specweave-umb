# Floating preview: move, resize, dock and pop out without getting stuck

## Problem

The owner, December 2, 2026: "This panel on the right seems out of control. I cannot fully drag it." The floating preview (a 2-page PDF in his screenshot) sat at the bottom right above the chat and would not move sideways. Its small toolbar covered the PDF viewer's own toolbar.

What the code does today (`apps/web/src/components/chat/chatCanvasLayout.ts`, `apps/web/src/components/preview/ThreadPreviewMiniPlayer.tsx`):

- A drag stops at a "readable chat lane": the panel's left edge may not pass `padding + minChatWidth + 12` (672 px). In a chat area narrower than 684 px plus the panel's width that limit lies beyond the right edge, so the panel is pinned there and cannot move sideways at all, although chat is already under it. A test pins this (`keeps a dragged player above the composer when no readable lane fits beside it`), so it was written on purpose, but the result is a panel that looks broken.
- In a wide window the same stop leaves the left half of the canvas out of reach.
- The only drag handle is a 16 px grip inside a small toolbar. The toolbar's buttons swallow the press, so most of the toolbar does not drag.
- The toolbar floats inside the content's top-right corner and covers the page's own controls.
- A gesture can stick: there is no handling for a lost pointer capture or a release that never arrives, so the next hover over the toolbar moves the panel.
- Nothing shields the page during a drag or resize. If the guest page takes the pointer, the gesture stalls.
- There is no keyboard way to move or resize, and no way back to the default size and place.

## Scope

In: the floating preview's frame, gestures and controls in the web client for every source (browser tab, streamed tab, device); the layout rules that place it beside or over chat; the headless fixture and its checks.

Out: the right panel itself and its tabs; the separate-window (native picture-in-picture) implementation, only its button stays; "Jump to latest" placement; mobile clients.

## Acceptance Criteria

- [ ] AC-01: A drag can put the panel anywhere in the chat area, at every window width, inside a 12 px margin. Chat moves aside when a readable lane (640 px) still fits to the panel's left; otherwise chat keeps its place and the panel floats over the messages, never over the message box.
- [ ] AC-02: The panel has a title bar above its content. The whole bar drags, buttons included (a press that does not travel 6 px is still a click). The content is never covered by the panel's own controls, and the content keeps the source's aspect ratio without letterboxing.
- [ ] AC-03: A gesture always ends: on release, on lost pointer capture, and on a move that arrives with no button held. Escape during a drag or resize puts the panel back where the gesture started.
- [ ] AC-04: While a drag or resize runs, a transparent shield covers the content so the page cannot take the pointer.
- [ ] AC-05: Edges and corners resize with a 10 px edge zone and 20 px corner zone. The aspect ratio holds and the opposite edge stays put, as before.
- [ ] AC-06: With the bar's handle focused, arrow keys move the panel 16 px, Shift plus arrows resize it 16 px, and both stop at the same limits as the pointer. Double-click on the bar returns the default size and place.
- [ ] AC-07: Dock, pop out to a separate window and Close keep working from the bar, with their accessible names unchanged.
- [ ] AC-08: A headless check drives real drags, resizes and keys through the production layout and store at chat widths on both sides of the old limit, with landscape and portrait sources, in light and dark, and saves screenshots. Unit tests cover the layout rules.
- [ ] AC-09: "Jump to latest" does not sit under the panel: it moves into the wider free part of the chat lane, or just above the panel when neither side has room, and stays above every card attached to the message box while a preview floats.

## Approach

1. `chatCanvasLayout.ts`: a drag no longer has a minimum x beyond the edge gap. The existing branches then do the rest: chat moves aside while 640 px fit to the left of the panel, else `overlapsChat` and the panel keeps off the composer's columns.
2. `previewMiniPlayerLayout.ts`: a `chrome` height (default 0) enters the width-to-height fit, the default size and the resize math, so the frame is bar plus content at the source ratio.
3. `ThreadPreviewMiniPlayer.tsx`: title bar, deferred pointer capture, the gesture end cases, Escape, the shield, keyboard, double-click reset. `previewMiniPlayerStore.ts`: `reset`.
4. `tests/floating-preview`: the fixture runs the real `resolveChatCanvasLayout` and store; `verify.mjs` drags.

Rejected: keeping the chat-lane stop and only fixing the narrow case (the panel would still refuse half the window with no visible reason); a hover-only toolbar (an earlier version hid Dock that way and people lost the way back).

Proof limit: the full desktop app was not driven. A real Electron 44 `<webview>` with a PDF, placed by the production positioning function in a window never shown, proves alignment under the bar, the drag over the guest and Escape after guest focus (`reports/evidence-electron-guest/`). The production `HostedBrowserWebview` component itself, and whether a guest's own listeners see moves during a drag, are not proven.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: The panel may be dragged over chat anywhere; the old stop at the chat lane is removed. It still keeps off the message box. Reversible: one constant in `chatCanvasLayout.ts`.
- D-02: One design for every source: a 28 px title bar above the content. Device players get the bar too; the Android phone radius now rounds the content, not the whole frame.
- D-03: No snapping to corners. Double-click on the bar is the one "put it back" gesture.
- D-04: "Jump to latest" under the panel is left alone; the panel can now be moved off it.
- D-05: Chat reflows live during a drag. Holding the chat lane until release was tried and removed after review: it made the panel either jump on release or cover the message box mid-drag.
### Open
- none

## Tasks

### T-01 Drag anywhere: layout rule and tests
- AC: AC-01 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/chatCanvasLayout.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/chatCanvasLayout.test.ts] | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/chat/chatCanvasLayout.test.ts

### T-02 Title bar height in the frame math
- AC: AC-02, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/preview/previewMiniPlayerLayout.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/preview/previewMiniPlayerLayout.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/chatCanvasLayout.ts] | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/preview/previewMiniPlayerLayout.test.ts

### T-03 Title bar, gestures, shield, keyboard, reset
- AC: AC-02, AC-03, AC-04, AC-05, AC-06, AC-07 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/preview/ThreadPreviewMiniPlayer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/previewMiniPlayerStore.ts, repositories/anton-abyzov/specwithcode/apps/web/src/previewMiniPlayerStore.test.ts] | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/previewMiniPlayerStore.test.ts

### T-04 Headless fixture on the real layout and store
- AC: AC-08 | Files: [repositories/anton-abyzov/specwithcode/apps/web/tests/floating-preview/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/floating-preview/verify.mjs] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp build --config apps/web/tests/floating-preview/vite.config.ts && node apps/web/tests/floating-preview/verify.mjs

### T-05 Jump to latest moves clear of the panel
- AC: AC-09 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/jumpToLatestPlacement.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/jumpToLatestPlacement.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/JumpToLatestButton.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/composerFooterLayout.ts] | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/chat/jumpToLatestPlacement.test.ts src/components/composerFooterLayout.test.ts
