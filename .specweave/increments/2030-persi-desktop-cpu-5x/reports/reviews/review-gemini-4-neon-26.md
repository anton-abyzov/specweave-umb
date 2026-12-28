<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=d680c876d7ea981ec82e243ebaf360190d1c464b head=f33adf1aac573a1f3e888a561568295f432cf087 at=2026-12-25T22:43:32.449Z -->
# Review: PR #2083 Keep the working lights moving while the preview has the focus
Verdict: ship · risk: low · 2 files · 2 findings (0 critical, 0 high, 1 medium, 1 low)
Reviewer context: new session

Reviewed commit: `f33adf1aac573a1f3e888a561568295f432cf087` (base `4e4141c81c099294f641ea40dee24570112e452d`, PR #2083 `2030-lights-in-preview`).

## [medium] apps/web/src/lib/visibleAnimation.ts:53 hidden/inactive `<webview>` stays `document.activeElement`

`ElectronBrowserHost` (`apps/web/src/browser/ElectronBrowserHost.tsx:106-130`) keeps every open preview session's `<HostedBrowserWebview>` mounted when the preview panel is hidden, floated to the mini-player, switched to another right-panel tab, or switched to another thread. When `active` becomes `false`, `HostedBrowserWebview` (`apps/web/src/browser/HostedBrowserWebview.tsx:302-313,365`) sets `aria-hidden="true"` and moves the wrapper offscreen (`left: -100000`, `pointerEvents: "none"`, `visibility: "visible"` on macOS or while `renderingActive` is true, `visibility: "hidden"` otherwise), without calling `blur()` on the `<webview>`.

Verified on Electron 44.10.1 in a hidden window (after two animation frames): a focused `<webview>` remains `document.activeElement` (`tagName === "WEBVIEW"`, `aria-hidden="true"`) with `document.hasFocus() === false` under both the macOS offscreen style (`visibility: visible`) and the non-macOS style (`visibility: hidden`).

Concrete failing sequence:
1. Focus the desktop preview (`document.hasFocus()` is `false`, `document.activeElement` is `<webview>`).
2. Hide or switch away from the preview panel without a click on the host page, for example via a forwarded shortcut (`Mod+Shift+T` / `view.reopenClosed` forwarded from the `<webview>` in `apps/desktop/src/preview/Manager.ts:1566-1595`) or a programmatic/proactive right-panel switch (`apps/web/src/components/ChatView.tsx:7575` `openProactive`, or opening a second browser tab/PR/file).
3. Switch to another app (`Cmd+Tab`). Even though the preview panel is no longer visible, `document.activeElement` is still the hidden `<webview>`, so `checkFocus()` calls `wake()` every second and the lights never rest until the person clicks back into the Persi host document.

Fix: gate the `<webview>` branch in `apps/web/src/lib/visibleAnimation.ts:53` on `activeElement.isConnected && activeElement.getAttribute("aria-hidden") !== "true"` (and optionally blur the `<webview>` in `HostedBrowserWebview.tsx` when `active` flips to `false`).

## [low] apps/web/src/lib/visibleAnimation.ts:50-53 second Persi window leaves first window's lights moving

Persi supports multiple host windows (`apps/desktop/src/preview/Manager.ts:3666` `addHostWindow`, plus preview popup windows). Verified on Electron 44.10.1: blurring a `BrowserWindow` while its `<webview>` has focus leaves `document.hasFocus() === false` and `document.activeElement.tagName === "WEBVIEW"`.

Concrete failing sequence:
1. Open two Persi windows side by side; focus the preview `<webview>` in Window A.
2. Click into Window B. Window A's `checkFocus()` keeps seeing `document.activeElement?.tagName === "WEBVIEW"` and calls `wake()` indefinitely while Window A stays visible.

This is the same renderer-only limitation accepted for switching straight to another app (`desktopBridge` exposes no `BrowserWindow.isFocused()` state). Mentioning "another window or app" in the comment at `apps/web/src/lib/visibleAnimation.ts:50` would be slightly more accurate.

## Checks run

- `apps/web/src/lib/visibleAnimation.test.ts` at `f33adf1aac` (copied to scratch, run via `vp test run`): 7/7 passed.
- Same test file against base `4e4141c81c` `visibleAnimation.ts`: 1 failed (`keeps its lights moving while the person works in the preview` at line 211: expected `'none'` to be `''`), 6 passed.
- Electron 44.10.1 hidden-window probe (`show: false`, isolated `--user-data-dir`): verified focused `<webview>` (`hasFocus: false, tag: "WEBVIEW"`), macOS offscreen + `aria-hidden="true"` (`hasFocus: false, tag: "WEBVIEW"`), `visibility: hidden` (`hasFocus: false, tag: "WEBVIEW"`), `win.blur()` (`hasFocus: false, tag: "WEBVIEW"`), and DOM removal / closing preview (`hasFocus: true, tag: "BODY"`).
- Code inspection of `HostedBrowserWebview.tsx`, `hostedBrowserWebviewStyle.ts`, `ElectronBrowserHost.tsx`, `previewFocus.ts`, `preload.ts`, `packages/contracts/src/ipc.ts`, `Manager.ts`, `RightPanelTabs.tsx`, `ChatView.tsx`, and PR #2083 metadata.

## What was not checked

- Live interactive desktop UI click from another OS app directly into a visible Persi `<webview>` (no visible windows allowed; relied on Electron 44.10.1 hidden-window probe and Chromium/GuestView focus behavior documented in `HostedBrowserWebview.tsx:193-204`).
- Full web/desktop test suites, typecheck, or lint (single test file only per instructions).
- Non-macOS OS window managers (Linux/Windows) at runtime.
