# Jarvis starts while another machine's screen was viewed

## Problem

On December 24, 2026 at 10:49 PM ET, Persi Jarvis on M5 refused to start with "Close the window that shows another machine's screen first." Anton had to find that window and close it before Jarvis would work.

The refusal was real, not stale. M5 was showing another machine's screen (m1, as Anton found) in a view with control. It ran from 03:34:30 to 03:52:09 UTC, 1,059.7 s by `~/.specwithcode/userdata/logs/screen-share-sessions.ndjson`. The guard is `ScreenViewingRegistry.active()` (`apps/desktop/src/screenShare/screenViewing.logic.ts`), read by `agentUnavailable()` (`apps/desktop/src/window/LiveControl.ts`). It keeps the other machine's picture out of this Mac's screenshots and keeps Jarvis's clicks off the viewer.

Skydive plays no part, and opening a thread or orchestrator from another machine starts no view. Four code reads with checkers found no path that keeps an ended view counted (workflow `wf_2177e2db-53e`).

## Scope

In: when the person starts Jarvis on this Mac while this app shows another machine, the views close by themselves and Jarvis starts. The person is told this happened.

Out: Jarvis acting on the other machine through the view. Computer use by agents, which still pauses while a view is open, because an agent must not close a view the person is watching. Settings checks.

## Acceptance Criteria

- [x] AC-01: A person's Jarvis start while a view or a viewer window shows another machine closes them and starts. The person gets one notice that the view was closed.
- [x] AC-02: A settings check never closes a view. A view that has not closed within 1.5 s still refuses the start, so Jarvis never captures this screen while another machine's picture is on it.
- [x] AC-03: A view inside an app window ends as its own Close would: the session ends with the default End, which locks a Mac the view had unlocked again.

## Approach

`ScreenViewingRegistry.closeAll(within)` asks a closer, registered by `apps/desktop/src/ipc/methods/screenShare.ts`, to close the viewer windows and send `desktop:screen-share-end-views` to every page that holds a view. It then waits until `active()` is false or the time runs out. It then holds for 150 ms more, until the last picture has left the screen. In that time `onScreen` stays true, so computer use, Live Control and a second start wait or refuse too. `openOverlay` calls it only for `showing_remote` on a start that is not a probe, then checks again synchronously before it takes the gate. Pages listen through `screenShare.onEndViews` (`useEndViewsAsked`) and call their own close.

Rejected: dropping the guard (another machine's picture would reach Jarvis's model), and a better refusal text alone (still a dead end).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 The view closes without a question, because the person's start says they want Jarvis on this Mac. The notice says it closed. Reversible: reopen from the machine's card.
- D-02 Agents' computer use keeps pausing during a view (unchanged).
### Open
- none

## Tasks

### T-01 Jarvis closes views of other machines on a person's start
- AC: AC-01, AC-02, AC-03 | Files: [apps/desktop/src/screenShare/screenViewing.logic.ts, apps/desktop/src/screenShare/screenViewing.logic.test.ts, apps/desktop/src/window/LiveControl.ts, apps/desktop/src/window/LiveControl.test.ts, apps/desktop/src/ipc/methods/screenShare.ts, apps/desktop/src/ipc/channels.ts, apps/desktop/src/preload.ts, packages/contracts/src/screenShare.ts, apps/web/src/components/screenShare/ScreenViewerRun.tsx, apps/web/src/components/screenShare/useEndViewsAsked.ts, apps/web/src/components/screenShare/useEndViewsAsked.test.tsx, apps/web/src/components/screenShare/ScreenViewer.tsx, apps/web/src/components/screenShare/paintScreenFrame.test.ts, apps/desktop/src/ipc/methods/computerUse.ts, apps/desktop/src/liveAgent/LiveAgentSession.ts, apps/desktop/src/window/liveControlGate.ts, apps/desktop/src/screenShare/ScreenViewerWindows.ts] | Test: [node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/screenViewing.logic.test.ts apps/desktop/src/window/LiveControl.test.ts apps/web/src/components/screenShare/useEndViewsAsked.test.tsx]
