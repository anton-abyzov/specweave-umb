# Persi Jarvis text output window

## Problem

Persi Jarvis shows its replies and the request it heard only in the small pill next to the microphone. Anton asked on December 17, 2026 for a separate text window that he can place anywhere, make very large and read from a distance, with his own font and size, and that comes back where he left it after a restart. Today the reply bubble is capped at 30 pt, follows the pill and hides after a few seconds.

## Scope

In: a new non-activating text window drawn by the Swift helper (`native/live-control/LiveTextWindow.swift`), its show/hide from Settings and from the pill, font family and size settings applied live, frame persistence with recovery across displays, a reset control, protocol and config plumbing, user docs, unit tests and offscreen renders.

Out: voice commands for the window, text selection or copying from it, history beyond the last reply and request, Windows and Linux.

## Acceptance Criteria

- [x] AC-01: A setting **Text window** (off by default) shows a separate window that displays Persi Jarvis's latest reply and the current request text (partial speech, final transcript, typed request). It does not depend on the pill's bubble, which keeps working as before.
- [x] AC-02: The pill's right-click menu has **Show text window**, checked when it is shown; the window has its own close button. Either change is saved as the same setting, without ending a running session or revoking grants.
- [x] AC-03: The window can be dragged anywhere on any display and resized from a corner grip between a minimum of 240 × 120 pt and the full visible area of its display.
- [x] AC-04: Font family is one of System, Serif, Rounded, Monospaced or any installed family typed by name (an unknown name falls back to System); font size is 12 to 160 pt, default 22. Both apply live to a shown window.
- [x] AC-05: Frame and display persist across helper restarts. If the saved frame's drag strip is not on any visible display area (display unplugged, resolution changed), the window comes back fully onto the main display, clamped to its visible area and to its size. This also runs when the display configuration changes while shown.
- [x] AC-06: Settings has **Reset text window**, which restores the default font, size and frame (frame through a reset counter the helper compares with the one stored next to the frame, so it works when no session is running).
- [x] AC-07: The window never becomes key or main, never activates Persi, ignores clicks while an act is posting input, and its drag or resize is never a guide-click hit; like a click on the pill, touching it counts as the person's input and pauses work in flight. It is in the helper process, so captures (`AgentCaptureRule`, own pid), hit tests and element reads leave it out; a unit test pins this.
- [x] AC-08: It follows the overlay screen-recording rule (`OverlaySharing.register`).
- [x] AC-09: Readable in light and dark (system label colour on an opaque-enough background; solid under Reduce Transparency), VoiceOver reads its text, and with Reduce Motion it shows and hides without animation.
- [x] AC-10: Pure parts (frame recovery, clamping, font resolution, saved-value validation, config validation) have unit tests in `native/live-control/tests` and the shared protocol tests; offscreen PNG renders at a small and a very large size with two fonts exist outside the repository.

## Approach

- `native/live-control/LiveTextWindow.swift` (new): `TextWindowFrame` (pure recovery and clamping), `TextWindowFont` (pure family resolution), `TextWindowSaved` (UserDefaults values, clamped on read, same suite as the pill), `TextWindowPanel` (borderless non-activating `NSPanel`, `.statusBar` level, `canBecomeKey` false, manual drag and corner resize, close button, scrolling text) and `LiveTextWindow` (controller owned by `AgentController`, not `LiveCompanion`, so the voice-check companion never drives it).
- `LiveAgent.swift`: a `textWindow` op (`{visible, font, size, reset}`) gated by a `textWindow` capability with no version bump; a `textWindow {visible}` event for the pill and close button; small additive hooks where `say`, `state`, speech partials and typed requests are already handled; pass-through while an act posts input; the window's rect joins the takeover panel exclusion.
- `LiveCompanion.swift`: one menu item and a callback. `LiveTakeover.swift`: `excludePanel` takes extra rects.
- `protocol.ts`: optional display-only config fields `textWindow`, `textFont`, `textSize`, `textReset` in the display-only group from pull request 1749, the op, event and capability. `LiveAgentConfig.ts`, `LiveAgentSession.ts`: send the op on start and on display-only change; save the event as a display-only patch (no echo: the helper ignores an op equal to its state).
- `LiveAgentSettings.tsx`: rows after **Show in screen recordings**.
- Frame lives only in the helper (a config save per drag would be wrong). Visible, font and size live in the config, so Settings can edit them with no session.
- Risk: the window sits above apps at `.statusBar`; it goes click-through during posted input so clicks never land on it. It is not added to `companion.clickable`, which would refuse gestures under a large window.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Off by default; Anton has not decided otherwise.
- D-02 Shows the last reply and the current request, no scrollback history.
- D-03 Builds on pull request 1749 (display-only config, `OverlaySharing`); it merged on December 17, 2026 before the config work.
- D-04 Dragging the window while Persi Jarvis works pauses it, as a click on the pill does; the window is never a guide target.
- D-05 Only a session sends the window settings to the helper; a settings probe or voice check never does, so it cannot reset the saved frame.
### Open
- none

## Tasks

### T-01 Native window and pure logic
- AC: AC-01, AC-03, AC-04, AC-05, AC-07, AC-08, AC-09, AC-10 | Files: native/live-control/LiveTextWindow.swift, native/live-control/tests/TextWindowTests.swift, native/live-control/tests/check.sh, scripts/lib/mac-live-control.ts | Test: bash native/live-control/tests/check.sh textwindow

### T-02 Helper wiring, op and event
- AC: AC-01, AC-02, AC-06, AC-07 | Files: native/live-control/LiveAgent.swift, native/live-control/LiveCompanion.swift, native/live-control/LiveTakeover.swift, native/live-control/tests/AgentTests.swift | Test: bash native/live-control/tests/check.sh agent

### T-03 Protocol, config and session
- AC: AC-02, AC-04, AC-06, AC-10 | Files: packages/shared/src/liveAgent/protocol.ts, packages/shared/src/liveAgent/fixtures.json, packages/shared/src/liveAgent/liveAgent.test.ts, apps/desktop/src/liveAgent/LiveAgentSession.ts, apps/desktop/src/liveAgent/LiveAgentPipe.ts, apps/desktop/src/liveAgent/liveAgentIpc.ts, apps/desktop/src/liveAgent/liveAgent.test.ts, apps/desktop/src/liveAgent/liveAgentGestures.test.ts, apps/desktop/src/liveAgent/liveAgent.e2e.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent apps/desktop/src/liveAgent apps/server/src/liveAgent

### T-04 Settings rows, docs and screenshot
- AC: AC-01, AC-04, AC-06 | Files: apps/web/src/components/settings/LiveAgentTextWindowRows.tsx, apps/web/src/components/settings/LiveAgentSettings.tsx, apps/web/src/components/settings/LiveAgentSettings.test.tsx, apps/web/src/components/settings/settingsSearchItems.ts, apps/web/src/components/settings/settingsSearch.test.ts, apps/web/tests/text-window/, docs/operations/checks.md, docs/user/computer-use.md | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/LiveAgentSettings.test.tsx
