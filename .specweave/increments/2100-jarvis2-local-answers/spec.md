# Persi Jarvis on macOS answers window, version and font questions locally

## Problem

Since app #2168 (December 28, 2026) a fresh Mac uses the new Persi Jarvis (Jarvis 2) by default. Increment 1964 gave classic Persi Jarvis and the in-app dialog local answers for "what is this window?", "how do I make the font bigger?" and "make it bigger": no screen capture, no planner request, exact speech. Jarvis 2 has none of this. Its instant parser (`parseInstantMacCommand`) does not know these words, so `Jarvis2TurnEngine` captures the screen and asks the planner, which costs a paid request and can answer wrongly about Persi's own settings.

Found by the independent review of 1964 on December 28 (`.specweave/increments/1964-jarvis-unified-entry/reports/post-verify-review.md`, finding 1). Three facts in the code at app `32524f0cb` make this more than a port:

- `packages/shared/src/jarvis2/safetyAndCommands.ts` already gives "zoom in" and "zoom out" to the app in front and blocks them when Persi is in front. The shared parser of 1964 (`packages/shared/src/liveAgent/jarvisAssistant.ts`) gives the same words to Persi's own window.
- Jarvis 2 may only open Persi pages (`navigatePersi`). It has no route to change a Persi setting.
- A typed turn with no session running goes through cloud consent, the control lease and the macOS helper in `Jarvis2DesktopService.ts` before the engine sees the words, and the engine is dropped after the turn. A local answer placed only in the engine would still start all that, and would forget a font question between two typed turns.

## Scope

In:
- Local, read-only answers in Jarvis 2 for window and version questions and for font and zoom how-to questions, from the same shared parser and formatters as 1964, spoken or typed.
- A local route for explicit font-size commands ("make the font bigger", "set font size to 18", "reset font size") that persists `fontSizeInterface` the way the classic path does, with a confirmed value or the 12 to 20 px bound.
- Bare "make it bigger" and "make it smaller" as Persi's font only when a Persi window is in front or a font question came in the 2 minutes before, also across two typed turns.
- These turns need no cloud consent, no screen capture and no planner request, and do not start the macOS helper when no session is running.
- A check on a Mac with a fresh profile.

Out:
- Classic Persi Jarvis and the in-app dialog (1964).
- Windows and Linux, where Jarvis 2 does not run.
- Any other Persi setting. Project work, which keeps its own route.
- Changing what "zoom in" means when another app is in front.

## Acceptance Criteria

- [ ] AC-01: On the default Persi Jarvis of a fresh macOS profile, "what is this window?" and "what version is this?" are answered with the real Persi version, the window in front and the current interface font size, typed and spoken, with no screen capture and no planner request.
- [ ] AC-02: "How do I make the font bigger?" and its smaller and general forms answer with `Settings > App > Appearance > Typography`, the current size, the 12 to 20 px range and the zoom menu item with its shortcut. Nothing is changed.
- [ ] AC-03: "Make the font bigger", "make the font smaller", "reset font size" and "set font size to N" change Persi's saved interface font size, confirm the new value or the bound, and report a failed write as failed. A question, a quoted command or a multi-line message never changes it.
- [ ] AC-04: A bare "make it bigger" changes Persi's font only with a Persi window in front or within 2 minutes of a font question, and this holds across two separate typed turns. With another app in front and no font question, Jarvis 2 behaves as it does today.
- [ ] AC-05: "Zoom in" and "zoom out" keep today's meaning when another app is in front. With Persi in front they zoom Persi's window and say the new percentage, instead of being blocked.
- [ ] AC-06: None of these turns asks for cloud consent, takes a screenshot, starts the macOS helper when no session is running, or sends a planner request. Unit tests count zero calls to each; the Mac check confirms it by the absence of the consent prompt and of the capture indicator.
- [ ] AC-07: Stop, takeover and the control lock still end or refuse a local turn as they do any other turn.

## Approach

1. Put the local decision before session start. In `Jarvis2DesktopService.ts`, the typed-turn channel asks the shared parser first; a local intent is answered there, with no consent check, lease or helper. A running session routes the same decision through `Jarvis2TurnEngine` ahead of `parseInstantMacCommand`'s planner fallback.
2. Reuse `parseJarvisAssistantIntent` and the formatters from `packages/shared/src/liveAgent/jarvisAssistant.ts`. No second grammar.
3. Give Jarvis 2 one narrow new capability, `setPersiFontSize`, beside `navigatePersi`: it writes `fontSizeInterface` through `DesktopClientSettings` and broadcasts the change, as `liveAgentIpc.ts` does for the classic path. It is classified `harmless_immediate` in `classifyJarvis2Action` because it is reversible, local and bounded. Nothing else inside Persi becomes writable.
4. Keep the font-topic time in the service, not the engine, so it survives the engine being dropped between typed turns.
5. Zoom: the instant parser keeps "zoom in" for the app in front; only the Persi-in-front case, blocked today, goes to Persi's window zoom.
6. Tests beside the existing Jarvis 2 suites, then the Mac check, then an independent review.

Rejected: porting the parser into the engine only (still starts consent and the helper for typed turns, forgets the font topic); letting the planner answer with Persi knowledge (still a paid request and a screenshot); a general "change any Persi setting" route (widens Jarvis 2's authority far past this need).

Risks: two open pull requests, #2123 and #2143, change `apps/desktop/src/jarvis2/`; start from `main` after they land or rebase on them. Jarvis 2 keeps itself separate from `liveAgent`; importing the shared parser from `packages/shared` does not break that, importing from `apps/desktop/src/liveAgent/` would.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Jarvis 2 may change one Persi setting, the interface font size, without a confirmation click (reversible, bounded 12 to 20 px). Alternative: ask for a click each time.
- D-02 "Zoom in" with Persi in front zooms Persi's window instead of being blocked. With any other app in front nothing changes.
- D-03 A local turn needs no cloud consent, because nothing leaves the Mac.
- D-04 Bare "make it bigger" follows 1964's rule: Persi in front, or a font question in the last 2 minutes.

### Open
- none

## Review
- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Local decision before a typed Jarvis 2 turn starts a session
- AC: AC-01, AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/jarvis2/Jarvis2DesktopService.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/jarvis2/Jarvis2DesktopService.start.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/jarvis2/Jarvis2DesktopService.start.test.ts

### T-02 Local answers inside a running Jarvis 2 session
- AC: AC-01, AC-02, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/jarvis2/Jarvis2TurnEngine.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/jarvis2/Jarvis2TurnEngine.instant.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/jarvis2/Jarvis2TurnEngine.instant.test.ts
**Dependencies**: T-01

### T-03 Font-size write route and its safety class
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/jarvis2/safetyAndCommands.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/jarvis2/protocol.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/jarvis2/Jarvis2DesktopService.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/jarvis2/jarvis2.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/jarvis2/jarvis2.test.ts
**Dependencies**: T-01

### T-04 Zoom with Persi in front
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/jarvis2/safetyAndCommands.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/jarvis2/Jarvis2TurnEngine.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/jarvis2/Jarvis2TurnEngine.instant.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/jarvis2/Jarvis2TurnEngine.instant.test.ts
**Dependencies**: T-02

### T-05 Check on a Mac with a fresh profile
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: .specweave/increments/2100-jarvis2-local-answers/reports/ | Test: ls .specweave/increments/2100-jarvis2-local-answers/reports/mac-check.md
**Dependencies**: T-01, T-02, T-03, T-04
