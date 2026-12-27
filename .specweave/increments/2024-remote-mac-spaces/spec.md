# Swipe between desktops on a remote Mac

## Problem

macOS handles the four-finger Spaces gesture on the viewing Mac. In the screenshot the picture lacks focus. The current Desktop button shows the desktop with F11. Neither it nor Next window moves to a neighbouring Space. A person controlling a Mac needs a quick way to move one Space in either direction.

## Scope

Add two named Mac actions, a two-finger swipe on the viewer's shortcut bar, directional buttons and Keys menu items. Keep ordinary scrolling, pinch, the physical keyboard path, lock policy, consent and local system gestures intact. Support windowed and full-screen views. Exclude global input interception, preference changes, new permissions, Linux workspace management and live input on the owner's machines.

## Acceptance Criteria

- [ ] AC-01: A capable Mac advertises `space_keys`. Each direction requests one fixed Control and arrow chord, releases only the keys the helper pressed and refuses stale or locked actions.
- [ ] AC-02: An unlocked controlling viewer shows and sends these actions only when the host advertises both actions and Space switching. Older, locked, view-only and ended sessions send neither.
- [ ] AC-03: A deliberate sideways two-finger scroll over the shortcut buttons sends one adjacent Space action at threshold. Momentum in the same burst, vertical or diagonal scrolling, jitter, modified scroll and inactive windows send none.
- [ ] AC-04: Both directions are reachable by labelled arrows and the Keys menu without shortcut capture. Using them returns focus to the picture. Desktop, Next window, app icon scrolling and in-picture input retain their existing functions.
- [ ] AC-05: When Mac shortcuts are armed, physical Control with either horizontal arrow still passes through in order. Unfocused and stale captures cannot send these keys.
- [ ] AC-06: The viewer and guide explain where to swipe, how to switch without capture and what to do if the remote shortcut is disabled. Both directions work in the headless viewer at windowed and full-screen sizes.

## Approach

Use the existing authenticated action record and the helper's checked chord planner from increments 1519 and 1975. Advertise a separate Mac feature. Filter both UI and send paths. A viewer-local, non-passive wheel listener on the shortcut bar uses signed horizontal distance and a quiet gap between bursts. It has no timer that can later send a command. Keep the icon scroller and picture out of its scope. Verify the Mac key and release plans without posting events. Feed the real viewer synthetic wheel streams, clicks and menu choices in the headless fixture. See the investigation in `reports/options.md`.

## Decisions

### Defaulted

- D-01 Keep the macOS Spaces gesture local in both display modes. The public Electron swipe event is for a configurable three-finger page gesture. No change to system preferences or Accessibility.
- D-02 Reserve a broad target on the shortcut row. Reassigning unmodified horizontal wheel input on the picture would break spreadsheets and editors. A modifier plus scrolling there would interact with held remote keys, app shortcuts and pinch.
- D-03 Send a discrete default shortcut at threshold. Let the controlled Mac draw its own transition. A remapped or unavailable shortcut requires Mission Control. No speculative local animation or queued repeats.

### Open

- none

## Tasks

### T-01 Advertise and replay the Mac shortcuts safely

- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/native/screen-control/Actions.swift, repositories/anton-abyzov/specwithcode/native/screen-control/GateTests.swift, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenControl.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenControl.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareTyping.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareControl.session.test.ts | Test: cd repositories/anton-abyzov/specwithcode && bash native/screen-control/test.sh && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/screenControl.logic.test.ts apps/desktop/src/screenShare/screenShareControl.session.test.ts

### T-02 Switch once per swipe or explicit action while controlling

- AC: AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerActions.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerSpaces.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewerSpaces.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/useScreenControlInput.test.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/screenShare

### T-03 Exercise the viewer headlessly and document the controls

- AC: AC-02, AC-03, AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/screen-viewer-keys/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/screen-viewer-keys/verify.mjs, repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md, repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/AGENTS.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp build --config apps/web/tests/screen-viewer-keys/vite.config.ts && node apps/web/tests/screen-viewer-keys/verify.mjs "$R/screens"

### T-04 Keep open apps reachable in a narrow viewer

The first 740 px fixture left less than one icon visible with Spaces on the bar. Allow the app strip to wrap as a unit and check the two launchers remain accessible.

- AC: AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerActions.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp build --config apps/web/tests/screen-viewer-keys/vite.config.ts && node apps/web/tests/screen-viewer-keys/verify.mjs "$R/screens"
