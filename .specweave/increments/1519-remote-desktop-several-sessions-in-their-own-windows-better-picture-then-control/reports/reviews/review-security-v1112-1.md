# Security review of remote screen control in SpecWithCode v1.1.12
Verdict: fix first

Reviewed commit `bddf0d68fda223368d68ddfa879f2fb3b7e276c4`. Independent reviewer GPT-6.2 Sol (OpenAI), reviewing Claude Opus 5.5 work. Scope includes #1028 (`51d234aec`), #1100 (`55e1fc5e6`) and #1101 (`6a453ed0e`) as shipped. All line numbers refer to the tag. Findings total 0 blockers, 4 major, 3 minor and 0 nits.

## [major] apps/desktop/src/screenShare/screenShareSession.logic.ts:1395 The helper can lose a release the desktop already counted

The desktop applies both down and up edges to its recovery state before writing to the child at `apps/desktop/src/screenShare/screenShareSession.logic.ts:1205`. A normal up edge deletes the key or button from that state at `apps/desktop/src/screenShare/screenControl.logic.ts:278`. If the helper dies after posting the down and before posting the up, orphan recovery has already forgotten the key or button. The helper's exit path recovers only the targets from unanswered explicit release commands at `apps/desktop/src/screenShare/ScreenControlHelper.ts:210`, and the session's fallback at `apps/desktop/src/screenShare/screenShareSession.logic.ts:1357` and `:1401` uses the same optimistic held state. The risk covers both normal keys and mouse buttons. Numbered text commands and native shortcut actions also have transient key downs outside this recovery state at `apps/desktop/src/screenShare/screenShareSession.logic.ts:1249` and `native/screen-control/main.swift:635`.

Keep the recovery state until the helper acknowledges the relevant posts or releases. Cover helper exit after a down but before its up, including a mouse button and a transient chord.

## [major] apps/desktop/src/screenShare/screenShareSession.logic.ts:1399 Stop can hide the banner before queued input stops

Ending control writes a release and closes stdin without awaiting helper shutdown. The full session end immediately hides the banner at `apps/desktop/src/screenShare/screenShareSession.logic.ts:931`. The helper can still handle queued input before its reader reaches EOF and sets the stop flag at `native/screen-control/main.swift:891` and `:913`. It checks the flag during drain at `:835`, and the parent waits one second before sending SIGTERM at `apps/desktop/src/screenShare/ScreenControlHelper.ts:103`. The release command itself travels behind earlier input. An input already accepted before Stop can therefore act on the controlled desktop after the local indicator is gone.

Revoke native input independently of the FIFO data pipe. Keep the local indicator visible until the helper acknowledges revocation or exits, and verify that queued input is discarded during teardown.

## [major] apps/desktop/src/screenShare/ScreenShareWindows.ts:149 A visible window counts as a functioning banner before its page loads

The window is shown immediately after asynchronous `loadURL` starts at `apps/desktop/src/screenShare/ScreenShareWindows.ts:185`. The visibility check can pass while the transparent window has no rendered indicator or working Stop button. The session can then start its frame loop at `apps/desktop/src/screenShare/screenShareSession.logic.ts:695` and `:722`, or start the control helper after the same banner check at `:1126` and `:1148`. A later load failure ends the session, leaving a window of exposure while loading is pending. The display-added path uses the same unconfirmed window creation at `apps/desktop/src/screenShare/ScreenShareWindows.ts:125`.

Require a bounded readiness confirmation from the banner's own frame after the Stop handler is attached. Keep the existing banner during mode transitions until its replacement is ready and pause capture if the required indicator is unavailable.

## [major] apps/desktop/src/screenShare/screenShareSession.logic.ts:393 The desktop queues authenticated viewer records before any receive budget

Each binary receive adds a promise that retains its payload until earlier work finishes. Sealed records are opened serially at `apps/desktop/src/screenShare/screenShareSession.logic.ts:526`, and the input rate check runs after decryption and event parsing at `:1181`. The relay bounds each record and its own outstanding transport writes at `apps/server/src/screenShare/ScreenShareRelay.ts:417` and `:452`. Those limits do not cover the desktop queue once the socket has delivered a payload to JavaScript. An authenticated viewer that sends faster than the desktop opens records can grow that queue without ever receiving a control grant. This risks memory exhaustion in the Electron main process, which owns the banner and other desktop functions. Peak memory and throughput were not measured.

Limit queued bytes and records before retaining each payload. End the offending session when over budget, discard its backlog, and verify that a slow opener cannot hold an unbounded number of records.

## [minor] native/screen-control/main.swift:495 A held-button release can carry a new pointer position after lock

The native gate deliberately allows cleanup for an already-held button at `native/screen-control/Gate.swift:102`. The helper still takes the coordinates for that release from the viewer record, and `postButton` includes them in the HID event at `native/screen-control/main.swift:231`. This gives an allowed cleanup event a position selected by the remote viewer even if the lock arrived after the host's last check. The code also reuses a command's previous unlocked result for plain moves at `:139` and `:484`. The code paths to posting these events are present. Their effect at the macOS lock screen is plausible and unverified.

On a blocked transition, release held buttons at the helper's last posted position with a dedicated cleanup path. Read the lock fresh for each new pointer move. Verify a real lock transition with the signed helper and a held drag.

## [minor] apps/desktop/src/ipc/methods/screenShare.ts:308 Capture eligibility trusts the renderer's focus and control claims

Electron checks that the viewer window is focused and holds a local registry token, but `pictureFocused` is the caller's own `on` flag. A registry token starts before any remote control grant at `apps/desktop/src/ipc/methods/screenShare.ts:187` and `:213`, and the caller sets the shortcuts flag through another IPC at `:355`. The stock viewer only requests capture while the remote model reports control and the picture has DOM focus at `apps/web/src/components/screenShare/ScreenViewerRun.tsx:373` and `apps/web/src/components/screenShare/useScreenControlInput.ts:232`. A compromised viewer renderer can nevertheless renew the tap with its window focused while its picture lacks focus or the remote control session has ended. The native check at `native/screen-control/CaptureGate.swift:4` covers frontmost process, secure input and expiry. This is a renderer boundary gap. No path from an ordinary paired browser or agent to this renderer IPC was established.

Bind capture to control state owned by the main process, and validate the requesting main frame. Keep the short native lease as a fail-safe for loss of liveness. Document which DOM focus guarantees depend on a trusted renderer.

## [minor] apps/desktop/src/screenShare/screenShareWindows.logic.ts:156 The viewer's claimed name can push the verified ID and control status out of the banner

The banner puts approved name, optional self-claim, verified ID and session mode in one ellipsized line. An unlinked device with an approval stand-in may supply the self-claim at `apps/desktop/src/screenShare/screenShareSession.logic.ts:1013`. The rendered claim is quoted and escaped at `apps/desktop/src/screenShare/screenShareWindows.logic.ts:32`, but it comes before the verified ID and the viewing or controlling text at `:162`. A long claim can leave the owner with a banner that omits which device has access or whether it is driving the Mac. The linked machine name is resolved on the receiving server from its own records at `apps/server/src/screenShare/ScreenShareHttp.ts:234`.

Reserve visible space for the verified short ID and control status. Apply ellipsis only to the name and any claim.

## Boundary checks and limits

- The server's viewer gate requires a genuine Connect or phone-linked approved device plus a fresh nonce proof of its key (`apps/server/src/auth/personDevice.ts:80`, `apps/server/src/screenShare/ScreenShareHttp.ts:336)). The local host gate also demands the app's proof before attaching (`apps/server/src/screenShare/ScreenShareHttp.ts:280`). I found no authorization bypass for an ordinary pairing-code browser or agent credential and no route from an invalid viewer record into another viewer's session (`apps/server/src/screenShare/ScreenShareRelay.ts:368`).
- The host checks the separate thumbprint-bound control grant or local authentication before starting control, then requires the running helper link before forwarding input (`apps/desktop/src/screenShare/screenShareSession.logic.ts:1039`, `:1065`, `:1181`). The native posting helper reads commands from inherited stdin and exposes no socket listener (`native/screen-control/main.swift:884`). The desktop starts it with private pipes and an empty environment (`apps/desktop/src/screenShare/ScreenControlHelper.ts:50`). Standalone invocation under the shipped macOS Accessibility attribution was not tested.
- The viewer's tap has a native frontmost-process and short-lease check, plus a desktop watchdog, native blur handling and renderer cleanup (`native/screen-control/Capture.swift:13`, `apps/desktop/src/screenShare/ScreenCaptureKeys.ts:82`, `apps/desktop/src/ipc/methods/screenShare.ts:342`, `apps/web/src/components/screenShare/useScreenControlInput.ts:431`). The 200 ms target for real blur, crash, hang and End remains unmeasured on the shipped signed Mac app.
- Static source review only. I reread the cited paths at the tag. I used the increment's existing v1.1.12 audit for prior evidence and ran no build, tests or live input. This post-release review does not satisfy the original pre-merge timing in AC-16 and AC-54.

Verdict: fix first
