# Take over a browser tab: keep control when the view grows, a full-size view, controls above notifications

## Problem

On December 24, 2026 the owner, viewing an M5 thread from m4, pressed Take over on an agent-owned server browser tab stopped on a human check and could not click the page. He then asked for a full-screen or separate-window view, and said the controls are hard to find.

Read from the code at `b768e7777` (paths relative to `repositories/anton-abyzov/specwithcode`) and from two screenshots:

- Control belongs to one socket. Each stream socket is a new viewer id (`apps/server/src/preview/ServerBrowser.ts:2085`), a closed socket releases control (`:2121-2127`, `SessionControl.ts:124-126`), and only a tab with no agent is taken on attach (`:2129-2131`). The web surface reconnects whenever it outgrows its frame cap (`apps/web/src/browser/ServerBrowserSurface.tsx:342-349`, `:455-466`). So enlarging or maximizing the panel, docking the floating player, or any socket drop hands the tab back to the agent without a word, and every click is dropped (`:503`).
- The second, larger copy of the page in the screenshot is native picture-in-picture. It is a view-only video (`apps/web/src/browser/serverPictureInPicture.ts:139`), its button reads "Pop into separate window", and Dock leaves it open (`apps/web/src/components/preview/ThreadPreviewMiniPlayer.tsx:174-177`). Clicks on it do nothing.
- The Take over button sits in a bar under the address row (`ServerBrowserSurface.tsx:723-745`). "Input needed" notifications (z-100, 360px wide, `apps/web/src/components/ui/toast.tsx:586-604`) cover all but its last 24px in a 440px panel.
- In sheet mode (pane 980px or less) the panel is at most 448px wide and has no Maximize control (`apps/web/src/components/ChatView.tsx:3080`, `:16303`, `RightPanelSheet.tsx:25`). A 1280x800 page is drawn 440px wide there, so a 24px checkbox is 8px.
- After Take over the keyboard goes nowhere until the page is clicked, and Space or Enter on the still-focused button hands control back (`ServerBrowserSurface.tsx:738-742`, `:605`).
- Under the empty or load-failed state the bar is visible but cannot be clicked (`apps/web/src/components/preview/PreviewView.tsx:989-992`).

Ruled out with a headless run (`~/.specwithcode/m4/evidence/preview-takeover-20261224/repro-result.json`): the server's input calls tick a checkbox in a cross-origin iframe and in a closed shadow root (40 of 40, trusted events), and the click mapping is right under letterboxing.

## Scope

In: the web app's streamed server tab (panel and floating player). Keep control across reconnects, Take over and Full size in the address row, a full-size panel in sheet mode, picture-in-picture named as view-only and closed on Dock, keyboard focus after Take over, a clickable bar under the empty state.

Out, each a follow-up: a separate interactive window; a time limit on agent actions that hold the human's input queue (`SessionControl.ts`, `ServerBrowser.ts:1722-1735`); the missing viewport message for tabs rendered by the owning machine's desktop app (`ServerBrowser.ts:695-697`); a hint that a human check may refuse the headless browser, with a hand-off to the owner's Chrome; moving notifications off an open panel; the mobile viewer.

## Acceptance Criteria

- [ ] AC-01: After Take over on an agent-owned tab, a stream reconnect (the surface outgrowing its frame cap, or the socket dropping) ends with the status "You're driving. The agent waits." and clicks reaching the page, with no second press of Take over.
- [ ] AC-02: After Hand back, a reconnect leaves the tab with the agent.
- [ ] AC-03: Docking a floating tab the user is driving into the panel, or floating it from the panel, keeps the user driving.
- [ ] AC-04: For a streamed server tab the address row shows a labelled Take over button (Hand back while driving) and a Full size button; the bar under it shows only the status. The floating player keeps its own button.
- [ ] AC-05: Full size makes the right panel fill the thread area in inline mode and in sheet mode, and the button then restores the earlier size. Hand back restores the size only when Full size enlarged it.
- [ ] AC-06: Right after Take over with a mouse or key, typing goes to the page without a click on it, and Space or Enter does not hand control back.
- [ ] AC-07: The floating player's picture-in-picture button and tooltip say the window is view only, and Dock closes that window.
- [ ] AC-08: With the empty or load-failed state showing, the Take over button can be clicked.

## Approach

1. `ServerBrowserSurface.tsx`. Track "the user is driving" in a ref set when control becomes "you" and cleared by Hand back. On a later control message that is not "you" for a fresh socket, send `takeControl` once per socket; when it reports "another-viewer", wait for the next message (the old socket's release). A module-level marker keyed by environment, thread and tab, valid for 5 seconds after an unmount while driving, lets the next surface of the same tab take control (Dock, float, sheet to inline). Expose `takeControl`, `releaseControl` on `ServerBrowserHandle`; a `controlButton` prop (default true) hides the bar's button when the address row has it. Focus the page input when control arrives after a non-touch Take over. Add `pointer-events-auto` to the bar.
2. `rightPanelMaximizeStore.ts`: the maximized thread key moves from ChatView's `useState` into a small store so the browser view can toggle it. `ChatView.tsx` reads it; `canMaximizeRightPanel` also holds in sheet mode; the chat-column classes stay tied to inline mode. `RightPanelSheet.tsx` takes `maximized` and fills the width.
3. `PreviewChromeRow.tsx` gets a `controlActions` slot before `trailingActions`. `PreviewView.tsx` renders Take over or Hand back (text button) and Full size (icon, `Maximize2`/`Minimize2`) there for streamed server tabs, and restores the size on Hand back when its own button enlarged it.
4. `ThreadPreviewMiniPlayer.tsx`: `closeServerPictureInPicture()` in `openInPanel`; server-tab labels "Watch in a floating window (view only)" and "Close floating window".
5. `docs/user/remote-access.md`, "Browser on a remote environment", the page that already describes taking control: Take over, Full size, view-only floating window.

Rejected: sizing the frame cap from the screen so growth never reconnects (doubles the pixels sent to every passive viewer, and does not cover socket drops or Dock); `requestFullscreen()` on the panel (menus and notifications render in portals outside it, and Escape leaves it); a stable viewer id with a server grace period (right long-term answer, needs a protocol change, follow-up).

Risk: between the old socket's release and the re-take the agent could act. Agent actions are refused only while a human owns the tab; the gap is one round trip.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Full size is the right panel filling the thread area, not a new window (reversible; a window is a follow-up).
- D-02 Control is re-taken by the client after a reconnect, not held by the server (reversible).
- D-03 Hand back restores the panel size only when the browser's Full size button enlarged it.
### Open
- none

## Tasks

### T-01 Keep control across reconnects and remounts; handle, focus, clickable bar
- AC: AC-01, AC-02, AC-03, AC-06, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/browser/ServerBrowserSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/browser/ServerBrowserSurface.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/browser/ServerBrowserSurface.test.tsx

### T-02 Full size in inline and sheet mode
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/rightPanelMaximizeStore.ts, repositories/anton-abyzov/specwithcode/apps/web/src/rightPanelMaximizeStore.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/RightPanelSheet.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/rightPanelMaximizeStore.test.ts

### T-03 Take over and Full size in the address row
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/preview/PreviewChromeRow.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/preview/PreviewView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/preview/PreviewView.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/preview/PreviewView.test.tsx

### T-04 Picture-in-picture is named view only and closes on Dock
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/preview/ThreadPreviewMiniPlayer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/browser/serverPictureInPicture.ts, repositories/anton-abyzov/specwithcode/apps/web/src/browser/serverPictureInPicture.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/browser/serverPictureInPicture.test.ts

### T-05 User guide
- AC: AC-04, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/docs/user/remote-access.md | Test: node scripts/studio-brand-audit.mjs
