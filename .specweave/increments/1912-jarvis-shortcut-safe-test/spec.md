# Talk shortcut on the Persi Jarvis setup page is a safe test

## Problem

In Persi 1.3.0 on macOS the welcome flow enables the global shortcut before setup is finished. Testing it can open a real session. A rapid second press can hit the session before the helper connects and show a blocking alert. A permission refresh can then report a second error.

## Scope

Cover the macOS setup dialog, the talk shortcut outside setup, shortcut registration and how the app explains screen access conflicts. Keep explicit voice checks, the final start button, other shortcuts, native input and existing safety prompts separate. No release or live machine checks.

## Acceptance Criteria

- [ ] AC-01: A shortcut press throughout setup, including repeated presses, cannot focus or start a session, listen, send a request or open an alert. Closing the last setup window restores normal use.
- [ ] AC-02: On the Talk step the chosen keys light while held, release cleanly and confirm “Shortcut works”. Changing the shortcut clears the old result. A wrong combination or a recording cannot pass the test.
- [ ] AC-03: Outside setup simultaneous presses share one start and one outcome. A later press reuses the running session.
- [ ] AC-04: Live Control, a project call and a computer action each give a specific nonblocking explanation and a way to wait without ending that work.
- [ ] AC-05: A shortcut held elsewhere is never taken over. The app explains the conflict and offers Change, including when the saved shortcut cannot register.

## Approach

Reproduce the overlap with a deferred start and permission read on the existing fake helper. Guard the actual global callback in the main process by the lifetime of each setup window, including focus changes. Give the Talk step physical key feedback in the compact named keycaps. The earlier full keyboard showed key positions, but packed a fixed layout into the voice page and could omit custom keys. Verify availability against the desktop registry. Share the start promise and carry the gate owner through the bridge to inline feedback or a toast.

## Decisions

### Asked

- None.

### Defaulted

- Absorb presses during startup. Only the explicit final action starts a session in setup. The shortcut remains a test until the dialog closes.
- Keep the compact keys and restore the old keyboard’s live feedback. Keep voice and speech independent from the test.

### Open

- None.

## Tasks

### T-01 Protect setup and share starts on the Mac

- AC: AC-01, AC-03, AC-04, AC-05 | Files: apps/desktop/src/liveAgent/liveAgentIpc.ts, apps/desktop/src/liveAgent/LiveAgentSession.ts, apps/desktop/src/liveAgent/liveAgentShortcut.ts, apps/desktop/src/liveAgent/liveAgentSettingsBridge.ts, apps/desktop/src/liveAgent/liveAgent.test.ts, apps/desktop/src/window/liveControlGate.ts, apps/desktop/src/window/LiveControl.ts, apps/desktop/src/preload.ts, apps/desktop/src/ipc/channels.ts, packages/contracts/src/ipc.ts, packages/shared/src/liveAgent/protocol.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/liveAgent.test.ts

### T-02 Show key and registration feedback and explain who is using the screen

- AC: AC-01, AC-02, AC-04, AC-05 | Files: apps/web/src/components/settings/HandsWelcome.tsx, apps/web/src/components/settings/AskPersiReadinessNote.tsx, apps/web/src/components/settings/TalkShortcut.tsx, apps/web/src/components/settings/HandsKeyboard.tsx, apps/web/src/components/settings/liveAgentBridge.ts, apps/web/src/components/settings/LiveAgentSettings.tsx, apps/web/src/components/settings/HandsWelcome.test.tsx, apps/web/src/components/settings/LiveAgentSettings.test.tsx, apps/web/src/components/AppSidebarLayout.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/HandsWelcome.test.tsx apps/web/src/components/settings/LiveAgentSettings.test.tsx

### T-03 Exercise the setup page headlessly and document the shortcut

- AC: AC-01, AC-02, AC-04, AC-05 | Files: apps/desktop/scripts/verify-preload-bundle.mjs, apps/desktop/scripts/verify-preload-bundle.test.mjs, apps/web/tests/hands-welcome/main.tsx, apps/web/tests/hands-welcome/verify.mjs, docs/user/computer-use.md, README.md, AGENTS.md, CHANGELOG.md | Test: node apps/web/tests/hands-welcome/verify.mjs "$E/site" "$E/screens"
