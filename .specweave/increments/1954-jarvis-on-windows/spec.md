# Persi Jarvis on Windows

## Problem

Persi Jarvis, the voice and screen agent, runs only on macOS. Every Windows path refuses it: `apps/desktop/src/window/LiveControl.ts:222` and `apps/desktop/src/liveAgent/LiveAgentSession.ts:502` and `:593` answer `not_macos`, `liveAgentIpc.ts:257` registers its IPC only on darwin, and `preload.ts:260-262` exposes the bridge only on darwin (origin/main `3bd3dbcdc7`). The helper that captures, reads, acts, draws and listens is Swift and macOS-only (`native/live-control`). On December 18, 2026 the owner asked for the same Jarvis on Windows, working as smoothly as on the Mac. Windows users of Persi get nothing today.

Design, with every source and what is demonstrated versus inferred: `~/.specwithcode/evidence/jarvis-windows/design.md`. Research notes it rests on: `~/.specwithcode/evidence/jarvis-windows/{announcement,artifact,reference,persi-map,windows-test}/`.

## Scope

In:

- A Windows helper `persi-live-control.exe`, in Rust with the `windows` crate, that speaks the existing protocol version 7 over the existing pipe contract, for x64 and arm64.
- Desktop, shared contract, server prompt and web changes that open Jarvis on Windows, all behind one build switch, `LIVE_AGENT_WINDOWS`, that stays `false` until the parity run passes.
- Windows permission states and setup rows, overlay and pointer, talk shortcut, on-device speech (local model) and Windows voice, one-app sharing, refusals for elevated windows, the secure desktop and the lock screen.
- A Windows CI workflow and a live parity run on the owner's `win` machine.

Out: Linux; MSIX or sparse package identity (O-1); `uiAccess` or elevation; elevated or system UI; computer audio capture; the GPT-Live voice layer of 1953 on Windows (a follow-up once 1953 merges); any change to macOS behaviour.

## Acceptance Criteria

- [ ] AC-01: With `LIVE_AGENT_WINDOWS` off, a Windows build behaves as today: Jarvis answers `not_macos`, no Jarvis IPC or bridge exists, and the installer ships no helper. On macOS nothing changes: every existing fixture row and Mac test passes unedited, the Swift helper is unchanged and the protocol version stays 7.
- [ ] AC-02: On Windows 10 build 19041 or later, the helper answers `hello` over stdio slot 3 (or the named-pipe fallback) with version 7 and only the capabilities it serves, gives the same accept or reject result as the Mac readers on every shared fixture line, and on stdin close or parent exit releases every key and button it pressed and exits within 2 s.
- [ ] AC-03: `observe` returns one display as JPEG with a long edge of at most 1280 px, never upscaled. Its frame pixels map to the intended physical pixel within 1 px on mixed-DPI monitors. Persi's windows, the helper's overlays, protected apps and password fields never appear in a frame or element list. It withholds the frame when the screen is locked, the secure desktop is up, an administrator window is in front, Persi is in front, or a password field has focus.
- [ ] AC-04: `act` moves, clicks, scrolls, types Unicode text, presses chords and uses UI Automation elements in an ordinary window. For posted input it answers `done` only when its own hook saw the step within 400 ms, otherwise `unknown_effect`; UI Automation steps answer `done` only when the element's pattern call succeeded and a later read shows the change. It never posts input to a window at higher integrity, on the secure desktop or into a focused password field, and says why.
- [ ] AC-05: The person stays in control on Windows as on the Mac: any physical mouse or key input pauses Jarvis and it resumes only after 1.5 s of quiet. Esc twice within 1.5 s, the Stop button, a spoken stop, lock, sleep, sign-out and user switch end the session and release every held key and button. When release cannot be proven, the existing release gate holds. A confirmation is approved only by a physical click.
- [ ] AC-06: Setup and Settings > Persi Jarvis on Windows show Windows access rows with no macOS-only grant, open `ms-settings:privacy-microphone` for the microphone, and keep consent naming every recipient and the share choice. Voice works on-device by default through the local model, cloud speech choices are unchanged, spoken replies use the Windows voice when turned on, and the talk shortcut warns when it would clash with AltGr on the active layout.
- [ ] AC-07: The Persi mark, ink, pill with Stop and microphone, text window and panels work as on the Mac and never appear in the model's frames or in the person's screen recordings. One-app sharing shows only the chosen app's windows on black and refuses launch, files, folders, visit, place, handoff and chords that leave the app.
- [ ] AC-08: Every row of `parity-checklist.md` in this increment has a recorded pass on its named verifier (the `jarvis-windows` CI workflow or the `win` machine), with measured timings against the Windows targets there, and only then is `LIVE_AGENT_WINDOWS` turned on.

## Approach

Order: prove the pipe (T-01), fix the shared contract (T-02), then the helper's vertical slice (T-03 to T-07), desktop wiring and packaging (T-08, T-09), then parity (T-10 to T-19), the live run (T-20) and the switch (T-21). Full design, op-by-op Windows API table, DPI rules and risks: `design.md`.

- **Helper.** New crate `native/live-control-windows/`. `protocol`, `dispatch` and the fixture replay build on every OS; the Windows layers are `#[cfg(windows)]`. Each module answers `unsupported` until its task lands, and `hello` lists only what modules serve. The helper embeds a manifest: `asInvoker`, `uiAccess="false"`, Per-Monitor V2.
- **Pipe.** libuv passes slot 3 as a HANDLE in `STARTUPINFO.lpReserved2`; the helper reads it itself. Fallback: a per-session named pipe restricted to the user and the child's pid, same framing. stdin stays the liveness pipe, plus `--parent-pid`. `terminate` gets a Windows branch that waits for exit after `cancel` and `stdin.end()`, because Node's SIGTERM is `TerminateProcess` on Windows.
- **Contract.** Additive and optional only: `platform: "windows"` in the hello reply, withheld `elevated_front` and `secure_desktop`, refusals `elevated_target` and `no_cmd_key`, Windows forms for app ids, share, folder paths and chords, a desktop gate that requires `capture`, `input` and `takeover` before `start`, and new fixture sections. Mac rows are never edited.
- **Capture and privacy.** Windows.Graphics.Capture per monitor, cursor off, WIC JPEG. No process filter exists, so the helper masks Persi, protected apps and its own windows from a before-and-after window list and drops a frame when they differ. Helper windows use `WDA_EXCLUDEFROMCAPTURE`. `recordable` is not offered on Windows, because that flag would also show the overlays to the model.
- **Input and control.** Tagged SendInput, low-level hooks with a per-step acknowledgement (hooks can be removed silently), Raw Input as a second Esc channel, integrity check before every act, input-desktop check, session and power notifications.
- **Speech.** WASAPI on its own STA thread; sherpa-onnx with Parakeet TDT 0.6B v3 int8 as the on-device default (Windows.Media.SpeechRecognition needs package identity). On macOS that engine is compiled only on request and `LIVE_AGENT_LOCAL_SPEECH` stays `false`; Windows offers it through `LIVE_AGENT_WINDOWS` and the helper's `localSpeech`, with the existing server download (671,607,391 bytes, hash-checked). `speechBackendOf` gains a platform argument with a Mac default (T-02). Until the model loads, Windows has no on-device recognizer: typed requests work, and voice only with the cloud choice. SAPI for spoken replies; cloud transcription unchanged.
- **Ordering with open increments.** 1953 (GPT-Live voice), 1946 (Jarvis speech settings) and 1884 (Mac Jarvis) are `active`. 1953 edits `protocol.ts`, `LiveAgentSession.ts`, `liveAgentLoop.ts`, `LiveAgentPipe.ts`, the speech settings files and `docs/user/computer-use.md`; 1946 edits `LiveAgentSession.ts`, `HandsWelcome.tsx`, the settings folder, `packages/shared/src/liveAgent` and the user doc. T-02, T-08, T-10, T-16 and T-19 rebase after the matching tasks of those increments merge.
- **Shared files, serial only.** `platform.ts` (T-02, then T-21 last); the helper's `Cargo.toml`, `Cargo.lock` and `src/main.rs` (T-01, then T-03, then frozen); module stubs (created by T-03, then each owned by one later task); `.github/workflows/jarvis-windows.yml` (T-01, then T-09). After T-03 the helper tasks own disjoint files and can run in parallel lanes.
- **Rejected.** C# with Native AOT (no built-in COM, and UI Automation is COM); C++ (a third native toolchain with no repo precedent); drawing the overlays in Electron (a physical click on the confirm pill could not be proven); hiding Persi's windows with content protection (it would also blank them in the person's own meetings); replacing the system cursor.
- **Risks.** Slot 3 may not reach a Rust child (T-01 decides); hosted runners run as administrator with UAC off on one 1024x768 display, so UIPI, UAC, lock, mixed DPI and the microphone need `win`; unsigned DLLs are blocked by Smart App Control; the default shortcut can clash with AltGr; the speech model must download before first voice use.

## Decisions

### Asked
- D-01 Persi Jarvis on Windows? → The owner asked for it on December 18, 2026, with behaviour equal to the Mac. This supersedes "Windows is not a priority, revisit Sunday" (quoted from the request brief; no written copy was found in 1884's spec or `2026-12-18-rust-helper-evaluation.md`), 1884's Out entry "Windows and Linux", and that evaluation's default "A now", which named owner demand as the trigger for option B, Windows first.

### Defaulted (change any before sw-do)
- D-02 Helper language → Rust with the `windows` crate (repo build and signing precedent; Win32, COM and WinRT in one crate).
- D-03 Transport → stdio slot 3 as on Mac, proven by T-01; named-pipe fallback with the same framing.
- D-04 Protocol → version stays 7; additions optional; Windows fixture rows in new sections only.
- D-05 Elevation → no `uiAccess`, no elevation; administrator windows, the secure desktop and the lock screen are refused with a plain reason.
- D-06 Capture privacy → mask from window lists for whole-screen; per-window capture on black for one-app sharing; no content protection on Persi's own windows.
- D-07 `recordable` → not offered on Windows; overlays always hidden from capture and recordings.
- D-08 System cursor → never replaced or hidden.
- D-09 Speech → local model (sherpa-onnx, Parakeet v3) is the on-device default on Windows; SAPI voice for spoken replies, off by default; cloud choices unchanged.
- D-10 Talk shortcut → keep `Control+Alt+H` (1884 D-07) and warn at setup when AltGr+H types a character on the active layout.
- D-11 Stop window → double Esc within 1.5 s, as the Mac code does.
- D-12 Typing field → the pill activates while its field is open and returns focus when it closes.
- D-13 arm64 → built and fixture-replayed on `windows-11-arm` CI; live arm64 behaviour is a proof limit.
- D-14 CI desktop tests → fail, not pass, when their flag, the interactive session or a frame is missing.
- D-15 Build switch → `LIVE_AGENT_WINDOWS` in `packages/shared/src/liveAgent/platform.ts`, `false` until T-20 passes.

### Open
- O-1 Package identity (a signed package with external location) for a per-app microphone prompt, WinRT speech and possibly no capture border? Default: no; the yellow border stays.
- O-2 Live runs on the `win` machine move the owner's real pointer and keys. Default: ask through `request_access` before each run and act only in the test's own window.
- O-3 The on-device default needs a one-time model download (size measured in T-16). Default: download it; cloud transcription at $0.017 a minute stays opt-in.

## Review
- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Prove the pipe on Windows CI
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/native/live-control-windows/Cargo.toml, repositories/anton-abyzov/specwithcode/native/live-control-windows/Cargo.lock, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/main.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/pipe.rs, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/windowsPipe.test.ts, repositories/anton-abyzov/specwithcode/.github/workflows/jarvis-windows.yml | Test: on windows-2025 CI, node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/windowsPipe.test.ts

### T-02 Windows additions to the shared contract
- AC: AC-01, AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/platform.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/protocol.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/fixtures.json, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/protectedApps.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/liveAgent.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent && bash native/live-control/tests/check.sh agent

### T-03 Strict protocol, dispatch and fixture replay in the helper
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/native/live-control-windows/Cargo.toml, repositories/anton-abyzov/specwithcode/native/live-control-windows/Cargo.lock, repositories/anton-abyzov/specwithcode/native/live-control-windows/build.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/app.manifest, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/main.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/protocol.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/dispatch.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src (stub files for every later module), repositories/anton-abyzov/specwithcode/native/live-control-windows/tests/fixtures.rs | Test: cargo test --locked --manifest-path native/live-control-windows/Cargo.toml --test fixtures

### T-04 Capture one display with the exclusion mask
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/native/live-control-windows/src/displays.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/capture.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/mask.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/tests/desktop_capture.rs | Test: on windows-2025 CI with PERSI_JARVIS_DESKTOP_E2E=1, cargo test --locked --manifest-path native/live-control-windows/Cargo.toml --test desktop_capture

### T-05 Move, click, type and stop in a scratch window
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/native/live-control-windows/src/input.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/hooks.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/keys.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/tests/desktop_input.rs | Test: on windows-2025 CI with PERSI_JARVIS_DESKTOP_E2E=1, cargo test --locked --manifest-path native/live-control-windows/Cargo.toml --test desktop_input

### T-06 Read and use one UI Automation element
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/native/live-control-windows/src/uia.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/tests/desktop_uia.rs | Test: on windows-2025 CI with PERSI_JARVIS_DESKTOP_E2E=1, cargo test --locked --manifest-path native/live-control-windows/Cargo.toml --test desktop_uia

### T-07 Show the mark, ink and pill, hidden from capture
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/native/live-control-windows/src/overlay/mod.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/overlay/mark.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/overlay/ink.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/overlay/pill.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/tests/desktop_overlay.rs | Test: on windows-2025 CI with PERSI_JARVIS_DESKTOP_E2E=1, cargo test --locked --manifest-path native/live-control-windows/Cargo.toml --test desktop_overlay

### T-08 Open the desktop paths on Windows behind the switch
- AC: AC-01, AC-02, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/window/LiveControl.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/LiveControl.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/LiveAgentSession.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentIpc.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgent.e2e.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/window/LiveControl.test.ts apps/desktop/src/liveAgent/liveAgent.e2e.test.ts

### T-09 Package the helper and self-test the built exe
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/scripts/build-desktop-artifact.ts, repositories/anton-abyzov/specwithcode/scripts/lib/windows-live-control.ts, repositories/anton-abyzov/specwithcode/scripts/desktop-e2e/jarvis-windows-selftest.mjs, repositories/anton-abyzov/specwithcode/.github/workflows/jarvis-windows.yml, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/runtime.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/dispatch.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/main.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/lib.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/tests/desktop_session.rs, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/windowsPipe.test.ts | Test: on windows-2025 CI, node scripts/desktop-e2e/jarvis-windows-selftest.mjs native/live-control-windows/target/x86_64-pc-windows-msvc/release/persi-live-control.exe

### T-10 Windows setup, access rows and settings copy
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LiveAgentSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LiveAgentSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/liveAgentBridge.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/sidebar/SidebarHands.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/settings.jarvis.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings apps/web/src/components/sidebar && node node_modules/typescript/bin/tsc --noEmit --project apps/web/tsconfig.json

### T-11 Refuse administrator windows, the secure desktop, lock and password fields
- AC: AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/native/live-control-windows/src/integrity.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/session.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/access.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/tests/desktop_safety.rs | Test: on windows-2025 CI with PERSI_JARVIS_DESKTOP_E2E=1, cargo test --locked --manifest-path native/live-control-windows/Cargo.toml --test desktop_safety

### T-12 Open apps, folders and files on Windows
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/native/live-control-windows/src/apps.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/tests/desktop_apps.rs, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentOpen.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentFiles.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentApps.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentOpen.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/liveAgentOpen.test.ts, and on windows-2025 CI cargo test --locked --manifest-path native/live-control-windows/Cargo.toml --test desktop_apps

### T-13 Arrange and pick windows
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/native/live-control-windows/src/winlist.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/layout.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/tests/desktop_layout.rs | Test: on windows-2025 CI with PERSI_JARVIS_DESKTOP_E2E=1, cargo test --locked --manifest-path native/live-control-windows/Cargo.toml --test desktop_layout

### T-14 Drag, draw, confirm, handoff, typing field and text window
- AC: AC-04, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/native/live-control-windows/src/gestures.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/overlay/panels.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/overlay/text_window.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/tests/desktop_gestures.rs | Test: on windows-2025 CI with PERSI_JARVIS_DESKTOP_E2E=1, cargo test --locked --manifest-path native/live-control-windows/Cargo.toml --test desktop_gestures

### T-15 Share one app
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/native/live-control-windows/src/share.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/tests/desktop_share.rs | Test: on windows-2025 CI with PERSI_JARVIS_DESKTOP_E2E=1, cargo test --locked --manifest-path native/live-control-windows/Cargo.toml --test desktop_share

### T-16 Listen and speak on Windows
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/native/live-control-windows/src/speech/mod.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/speech/mic.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/speech/local.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/speech/cloud.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/src/speech/voice.rs, repositories/anton-abyzov/specwithcode/native/live-control-windows/tests/speech.rs, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SpeechBackendChoice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SpeechBackendChoice.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/SpeechBackendChoice.test.tsx, and on windows-2025 CI cargo test --locked --manifest-path native/live-control-windows/Cargo.toml --test speech

### T-17 Plan for a PC
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentModels.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/liveAgent.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/liveAgent/liveAgent.test.ts && node apps/server/scripts/cli.ts build

### T-18 Talk shortcut on Windows
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentShortcut.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentShortcut.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/liveAgentShortcut.test.ts

### T-19 Windows user doc and notices
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/docs/user/computer-use.md, repositories/anton-abyzov/specwithcode/THIRD_PARTY_NOTICES.md | Test: node scripts/studio-brand-audit.mjs

### T-20 Parity run on the win machine
- AC: AC-08 | Files: .specweave/increments/1954-jarvis-on-windows/parity-checklist.md, .specweave/increments/1954-jarvis-on-windows/reports/win-parity.md | Test: test -s .specweave/increments/1954-jarvis-on-windows/reports/win-parity.md && ! grep -q "| pending |" .specweave/increments/1954-jarvis-on-windows/parity-checklist.md

### T-21 Turn Jarvis on for Windows
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/platform.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent apps/desktop/src/liveAgent

Shared files are serial only; see Approach.

Serial exception to the freeze (December 21, 2026): the proof slice left every module unrouted (`hello` lists no capability, `start` answers `internal`). T-09 therefore also owns the session runtime (`src/runtime.rs`) and one serial edit of `dispatch.rs`, `main.rs` and `lib.rs`. It lands together with T-11, so capture, input and takeover are never advertised before their safety checks work. `Cargo.toml` and `Cargo.lock` stay frozen.
