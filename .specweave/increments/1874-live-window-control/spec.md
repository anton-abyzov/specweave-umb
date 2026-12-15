# 1874 Live control for a Mac window

## Problem

A person who can see an app has to describe the screen to a coding agent, wait for a turn and take over if a click lands in the wrong place. The app already has desktop control for agents. A person needs a separate, visible session to point out a control by voice or text, change direction and choose whether to press it. Screen contents and microphone input should stay on the machine by default.

## Scope

Start on macOS with a native panel launched from Persi. Use a local Accessibility outline, stable target identity, in-place highlighting, on-device speech and model-assisted selection. A person can request a second opinion from any of their existing models through a reviewed text exchange. Keep remote input, global keystrokes, opaque pixel clicks, unrestricted agents, subscription credentials, background streaming, recording, automatic paid inference and unattended actions outside this implementation. Preserve non-Mac paths. Windows UI Automation and Linux AT-SPI can supply the same outline later.

## Acceptance Criteria

- [ ] AC-01 The Mac app offers Live Control with a shortcut and prevents overlapping sessions. Closing, losing the parent or locking stops it. Other platforms keep their existing menus and builds.
- [ ] AC-02 A user chooses a running app window. Only named visible controls in that window can be proposed. A click-through outline points to the target. Missing permissions, blocked apps and absent or ambiguous targets have a recovery path.
- [ ] AC-03 A typed or locally spoken instruction can find a control. The user can correct the instruction or stop at any point. Microphone input requires an explicit start and has a visible off state. No network speech fallback.
- [ ] AC-04 Simple names resolve locally. When available an on-device language model can select one offered target by intent. A user can review and exchange a minimal text question and single-use answer with another model. Unknown, stale, malformed and ambiguous answers never act. Local use requires no external model.
- [ ] AC-05 A press requires a distinct physical confirmation on the Mac, a still-current target, the same control, and no other active controller. No remote, spoken, synthesized, stale, repeated or automatic approval. A successful press refreshes state, an uncertain one never retries.
- [ ] AC-06 Stop and Escape cancel outstanding recognition, selection, highlighting and uncommitted work. No automatic resumption. No raw frames, field values or transcripts are logged, saved by the session or silently shared. A user-directed copy is clearly identified.

## Approach

Clean-room behavior from the public demo and documented UX. Use a separate Swift AppKit helper packaged alongside voice and launched only by trusted Mac app menu code. Never reuse the human screen-share sockets or expose a tool to agents. Run a single local panel with an app/window target, a short input, microphone and Stop. Enumerate bounded safe AX roles, avoid sensitive contexts, prefer named controls. Use the Accessibility element itself rather than a global pointer. For non-interactive or unsupported targets show why. Drop stale results on navigation, changed layout, focus, interruption or disconnect. Give each visible control an opaque reference scoped to this observation. Share only an explicit preview of the person's question and control names on request. Check external model answers locally. Never execute model text.

### Shared interface for parallel tasks

Build a separate executable with all production Swift files in `native/live-control` using Swift 5 language mode with the macOS 26+ SDK, deployment target 12.0, no external dependencies. Tests go in `native/live-control/tests`. Use globals with these internal Swift declarations. All UI calls are on main. No main-actor annotation needed on value types.

- T-01 owns `struct LiveWindow: Equatable { let pid: pid_t; let id: CGWindowID; let app: String; let title: String; let frame: CGRect }`, `struct LiveTarget: Equatable { let id: String; let name: String; let role: String; let frame: CGRect; let canPress: Bool }` (AX global coordinates, top left), `final class LiveAccess { init(); static func windows() -> [LiveWindow]; func scan(_ window: LiveWindow) throws -> [LiveTarget]; func valid(_ target: LiveTarget) -> Bool; func press(_ target: LiveTarget) throws; func clear() }`. Methods synchronous, bounded. Keep old AX identities private, generate fresh random opaque alphanumeric IDs for each new scan. Exclude Persi and this helper. Never auto-activate a target in scan or validation. T-02 explicitly brings the chosen app forward before initial scan. Throw LocalizedError for user-facing refusals.
- T-02 owns entry `main.swift`, native panel, interaction, overlay, expiry, shutdown. Use T-01 and T-03. Observe stdin EOF for immediate parent loss and exit. Do not write to stdout. Use only user-driven buttons for activation and confirmation. Local physical confirmation requires event validation, no default keyboard equivalent. Refresh after a single press. Expose the explicit clipboard question in a preview before copying. Paste the model code into the same typed input, resolve only against the pending challenge and current scan. No automatic clipboard reading.
- T-03 owns `final class LiveSpeech { init(); func start(partial: @escaping (String) -> Void, final: @escaping (String) -> Void, failure: @escaping (String) -> Void); func stop() }` with callbacks on main. `enum LiveResolver { static var modelAvailable: Bool { get }; static func choose(_ text: String, from targets: [LiveTarget], useModel: Bool) async throws -> LiveTarget; static func question(_ text: String, targets: [LiveTarget]) -> String; static func answer(_ text: String, targets: [LiveTarget]) -> LiveTarget? }`. Return exact target ids in the question with an unambiguous answer format, no values. T-02 expires and consumes the answer once. Speech completion proposes only, never confirms.
- T-04 owns desktop integration. Launch `voice/persi-live-control` with an open stdin pipe that closes to signal exit. Protect other agents and remote screen control from interacting with the session. Keep the existing voice binary unchanged. Build and test an isolated release-like helper and the launch path.

## Decisions

### Asked

- D-01 Implement now, starting on Mac. Use REA for permitted artifact observations and public evidence for behavior. No vendor code, internal prompts or assets.

### Defaulted

- D-02 Local match and Apple on-device inference where available. An explicit limited text exchange lets a person use other models without billing credentials, invisible inference or delegation of desktop control.
- D-03 Confirmation before every press. No global mouse injection, arbitrary typing or voice confirmation. Restrict press to known low-risk actions and leave other controls as guidance. Stop cannot retract an AX call already issued.

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Pin and validate named accessibility controls
- AC: AC-02, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveAccess.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/AccessTests.swift | Test: bash native/live-control/tests/check.sh access

### T-02 Present the panel, outline and Stop
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/native/live-control/main.swift, repositories/anton-abyzov/specwithcode/native/live-control/LivePanel.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveOverlay.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/PanelTests.swift | Test: bash native/live-control/tests/check.sh panel

### T-03 Resolve speech, local intent and model answers
- AC: AC-03, AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveSpeech.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveResolver.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/ResolverTests.swift | Test: bash native/live-control/tests/check.sh resolver

### T-04 Integrate the Mac launch, lifecycle and package
- AC: AC-01, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopApplicationMenu.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/LiveControl.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/LiveControl.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/computerUse.ts, repositories/anton-abyzov/specwithcode/scripts/build-desktop-artifact.ts, repositories/anton-abyzov/specwithcode/scripts/lib/mac-live-control.ts, repositories/anton-abyzov/specwithcode/native/live-control/tests/check.sh | Test: bash native/live-control/tests/check.sh all

### T-05 Document the usage and verify integrated behavior
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/docs/user/computer-use.md, repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/AGENTS.md, .specweave/increments/1874-live-window-control/reports/ | Test: bash native/live-control/tests/check.sh all


### T-06 Cover late remote-control requests and microphone disclosure
- AC: AC-01, AC-03, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenControlDeps.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenControlDeps.test.ts, repositories/anton-abyzov/specwithcode/scripts/desktop-naming.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/liveControlGate.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/ScreenControlDeps.test.ts

A controller can connect after the panel starts. Check the same synchronous exclusion at remote helper start and at agent admission. Existing microphone permission descriptions mention calls alone. Keep the permission scopes unchanged and describe on-device voice commands too.

### T-07 Decline compound requests before model selection
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveResolver.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/ResolverTests.swift | Test: bash native/live-control/tests/check.sh resolver

On-device testing found that “Rotate left then print” returned a single suggestion. Decline common multi-action and negated requests before submitting a question. Cover the counterexample and check the on-device path again.

### T-08 Find real Calculator buttons behind transparent system surfaces
- AC: AC-02, AC-05 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveAccess.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/AccessTests.swift | Test: bash native/live-control/tests/check.sh access

An authorized read-only Calculator probe found zero controls. The menu bar and Dock use display-sized transparent surfaces. Only exclude those two exact system surfaces, strictly check system-wide hit identity and keep real occluders. Calculator also returned an illegal argument for visible children while its ordinary children were available. Recheck with the live read-only probe.

### T-09 Check the time of both hardware events and disarm after a move
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveOverlay.swift, repositories/anton-abyzov/specwithcode/native/live-control/LivePanel.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/PanelTests.swift | Test: bash native/live-control/tests/check.sh panel

The main queue may receive a legitimate down after release. Compare each event to the corresponding HID transition. Re-arm the confirmation after panel moves. Test missing transitions with synthetic events that never leave the test process.

### T-10 Repair click handling and handle speech permission dialogs
- AC: AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LivePanel.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveOverlay.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveSpeech.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveResolver.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/PanelTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/ResolverTests.swift | Test: bash native/live-control/tests/check.sh panel

Review 1 found short trackpad taps and drag cancellations could erase permission and question state. Preserve state on refusal, require a local gesture for sensitive starts and let the user always stop listening. Recheck focus after speech permission. Handle mixed locales with a local-only fallback.

### T-11 Validate the selected window, modal sheets and click timing
- AC: AC-02, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveAccess.swift, repositories/anton-abyzov/specwithcode/native/live-control/LivePanel.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/AccessTests.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/PanelTests.swift | Test: bash native/live-control/tests/check.sh access

Verify the selected window after a user requests focus and before consuming a reply. Refuse sheets and incomplete direct-child reads on scan and confirmation. Keep expensive AX revalidation off the periodic main-loop timer.

### T-12 Bound shutdown of local helpers and release completed remote reservations
- AC: AC-01, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/window/LiveControl.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/LiveControl.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenControlDeps.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenControlDeps.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/window/LiveControl.test.ts apps/desktop/src/screenShare/ScreenControlDeps.test.ts

Abort development compilation on Stop. Terminate a hung helper with a bounded escalation, retaining exclusion through actual exit. Protect the remote gate against rejected termination promises.

### T-13 Keep the native shutdown timer independent of an Effect fiber
- AC: AC-01, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/window/LiveControl.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/window/LiveControl.test.ts

Full project verification reported TS377072 on the helper shutdown timer. Match the existing native screen-control timer policy. The main process must be able to terminate a hung child during app shutdown even after the Effect runtime stops.

### T-14 Refuse popovers and explain an uncertain press
- AC: AC-02, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveAccess.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/AccessTests.swift | Test: bash native/live-control/tests/check.sh access

Refuse a window with a direct popover as well as a sheet. Stop the scan if either is encountered during traversal. Explain that a timed-out press can arrive late and never retry automatically. Use only local test windows for additional permission-free checks.

### T-15 Leave the panel message intact on disabled clicks
- AC: AC-01, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveOverlay.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/PanelTests.swift | Test: bash native/live-control/tests/check.sh panel

Review 2 identified that disabled controls could replace valid instructions with a warning about remapped input. Ignore those clicks before evaluating the gesture. Keep cancellation available during active listening and exercise disabled and enabled buttons without delivering input to the desktop.
