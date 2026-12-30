# 1964 Unify Ask Persi into Persi Jarvis

## Problem

Clicking the Persi glyph in a project composer or choosing **File > Ask Persi in Project…** opens a separate "Ask Persi" modal (`ProjectAgent.tsx`) that unconditionally creates or posts into an "Ask Persi" project thread for every prompt. Simple questions about the current window, Persi version, or how to adjust settings open unnecessary coding threads, ignore the visible Persi window and real settings, and cannot apply local UI changes like font size. Meanwhile, desktop Persi Jarvis (`jarvisPreferences.ts` + `liveAgentLoop.ts`) lacks grounded window/version/appearance help and persisted font-size controls, and does not yet share a unified local-help contract with the in-app entry.

## Scope

In:
- Shared pure grounded assistant router (`packages/shared/src/liveAgent/jarvisAssistant.ts`) classifying local window/version Q&A, manual how-to steps, explicit appearance/font-size commands, settings navigation, and explicit project work without calling external models.
- Unified typed and voice Persi Jarvis entry in `apps/web/src/components/studio/ProjectAgent.tsx` (retaining `ask-project-persi` menu hook, project scope, `approval-required` + `default` mode, separate history from coordinator/private chats, opt-in voice calls, manual unmute, and 3-second voice confirmation).
- Grounded local replies in `ProjectAgent.tsx` backed by real `APP_VERSION`, visible project/machine/view context, persisted `fontSizeInterface` via `updateStoredClientSetting` (confirming effective state and reporting write failures honestly), and Persi Jarvis's actual configured model from `desktopBridge.liveAgent.getConfig()`.
- Desktop `apps/desktop/src/liveAgent/jarvisPreferences.ts`, `liveAgentLoop.ts`, `liveAgentIpc.ts`, and `DesktopWindow.ts` wired to the shared grounded router (gating speculative planning, using `"exact"` local speech so GPT-Live is never charged, enforcing `Act` + fresh grant for writes and `Guide` for navigation only, persisting `fontSizeInterface` through `DesktopClientSettings` with `CLIENT_SETTINGS_CHANGED_CHANNEL` broadcast, and verifying `zoomMain` window presence + effective zoom).
- Focused unit, rendered-modal, and desktop loop tests covering `"what is this window?"`, `"how do I make the font bigger?"`, `"make it bigger"`, explicit project work, bounds (`12–20px`), failed writes, questions/quoted/multiline non-mutation, and Guide/Act/Dry gates; plus headless browser verification with saved screenshot evidence.

Out:
- The new Persi Jarvis on macOS (Jarvis 2), which became the Mac default with app #2168 on December 28, 2026, after this increment shipped. Its local answers are increment 2100 (owner's go-ahead, December 28, 2026). "Desktop Persi Jarvis" in the criteria below means classic Persi Jarvis.
- Replacing the project coordinator, removing project-scoped coding threads, changing billing/provider routes, or enabling live voice flags (`LIVE_AGENT_LIVE_VOICE` / `LIVE_AGENT_PLAN_VOICE`).

## Acceptance Criteria

- [x] AC-01: Unified Persi Jarvis entry replaces the separate "Ask Persi" modal experience while preserving `ask-project-persi`, accessible controls, opt-in voice calls, manual unmute, and project-thread isolation from coordinator and private chats.
- [x] AC-02: Asking `"what is this window?"` (or equivalent window/version questions) answers locally with the actual Persi version, visible project/machine/view context, real current typography/Jarvis settings, and supported actions without creating or posting to a project thread.
- [x] AC-03: Asking `"how do I make the font bigger?"` (or equivalent how-to questions) explains exact manual steps (`Settings > App > Appearance > Typography` with current interface font size in the `12–20px` range, plus `View > Zoom In` / `Cmd+=`), never mutates settings, and never opens a project thread.
- [x] AC-04: Explicit imperative commands (`"make it bigger"`, `"make the font bigger"`, `"make it smaller"`, `"reset font size"`, `"set font size to N"`) persist `fontSizeInterface` (via `updateStoredClientSetting` in web and `DesktopClientSettings` + renderer broadcast in desktop), confirm the effective value or `12–20px` bound, report write failures honestly, and never mutate on questions, quoted commands, multiline input, or unauthorized desktop modes (`Guide`/`Dry`/expired grant).
- [x] AC-05: Explicit project work (such as inspecting files, fixing bugs, or running tasks) routes intentionally into the project thread with `runtimeMode: "approval-required"` and `interactionMode: "default"`, preserving all approval checks, worktree rules, and voice consent.
- [x] AC-06: Desktop Persi Jarvis speculative planning skips all local grounded intents and speaks local answers via `"exact"` so local help/settings never trigger paid planner or GPT-Live calls.

## Approach

1. Build pure shared contract `packages/shared/src/liveAgent/jarvisAssistant.ts` (+ unit tests) exported from `packages/shared/package.json`: parses local intents (`window_info`, `font_how_to`, `font_bigger`, `font_smaller`, `font_reset`, `font_set`, `open_appearance`, `open_jarvis_settings`), keeps questions/multiline/quoted text strictly read-only, formats grounded answers from actual context (`appVersion`, `projectTitle`, `machine`, `viewLabel`, `fontSizeInterface`, `jarvisModel`, `platform`), and computes clamped `12–20px` font-size transitions (`16px` default).
2. Wire `apps/web/src/components/studio/ProjectAgent.tsx` + `ProjectAgent.logic.ts` + `ProjectWorkspaceSurface.tsx`: unify title/copy around Persi Jarvis (keeping `aria-label` compatibility and composer trigger), keep local ephemeral Q&A/setting replies completely independent of project model/thread blockers and persisted thread history (cleared on reset), apply font changes through `updateStoredClientSetting("fontSizeInterface", ...)` with verified readback, read Jarvis's real model from `window.desktopBridge?.liveAgent?.getConfig()`, and route explicit project work to the existing `approval-required` project thread.
3. Wire `apps/desktop/src/liveAgent/jarvisPreferences.ts`, `liveAgentLoop.ts`, `liveAgentIpc.ts`, `LiveAgentSession.ts`, and `DesktopWindow.ts`: share the grounded intents, park speculative planning for all local intents, speak local replies with `"exact"`, enforce `Act` + fresh grant before any font/zoom write (`Guide` may answer/navigate only; `Dry` does neither), persist font size via `DesktopClientSettings` + `CLIENT_SETTINGS_CHANGED_CHANNEL` broadcast, and return verified zoom factor from `DesktopWindow.zoomMain`.
4. Verify with focused Vitest suites (`packages/shared`, `apps/web`, `apps/desktop`), web/server typechecks + builds, headless browser verification of the unified modal saved outside the repo, and independent Gemini 4 Neon review before merge.

## Decisions

### Asked
- None (requirements settled by coordinator follow-up and pre-implementation advisor review).

### Defaulted (change any before sw-do)
- D-01 `"make it bigger"` adjusts persisted `fontSizeInterface` (+1px, clamped `12–20px`, default `16px`) so the change persists across reloads and works identically in Electron and browser; explicit `"zoom in"` / `"zoom out"` / `"reset zoom"` on desktop uses `DesktopWindow.zoomMain` with verified window readback (reversible).
- D-02 Local Persi Jarvis replies in `ProjectAgent.tsx` live in dialog-local ephemeral state (never written to the project thread and cleared on reset), and remain available even if the project has no model selected or a project thread is busy (reversible).
- D-03 Bare `"make it bigger"` / `"make it smaller"` applies to Persi's interface font size in the in-app Persi Jarvis modal (explicit Persi context) and on desktop when Persi is the focused/shared app or following a font-size question (reversible).

### Open
- none

## Review
- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Shared grounded Persi Jarvis assistant router and font-size contract
- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/jarvisAssistant.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/jarvisAssistant.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent/jarvisAssistant.test.ts

### T-02 Unified typed and voice Persi Jarvis entry in web ProjectAgent
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/ProjectAgent.test.tsx

### T-03 Desktop Persi Jarvis grounded help, persisted font size, and verified zoom
- AC: AC-02, AC-03, AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/jarvisPreferences.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentLoop.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/LiveAgentSession.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentIpc.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgent.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/liveAgent.test.ts

### T-04 Keep questions with mixed trailing punctuation read-only in the router and modal
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/jarvisAssistant.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/jarvisAssistant.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAgent.test.tsx | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent/jarvisAssistant.test.ts apps/web/src/components/studio/ProjectAgent.test.tsx

### T-05 Keep desktop identity, model and settings replies local and route settings through the shared parser
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentLoop.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/jarvisPreferences.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgent.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/liveAgent.test.ts packages/shared/src/liveAgent/jarvisAssistant.test.ts
