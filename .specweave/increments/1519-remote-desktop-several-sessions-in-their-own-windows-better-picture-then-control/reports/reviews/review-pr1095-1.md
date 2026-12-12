# Review of SpecWithCode PR #1095 for increment 1519
Verdict: ship
Reviewer context: GPT-6.2 Sol on Codex, fresh cross-family review of Claude Opus 5.5 at standard depth.

Reviewed `fcb23b87c0bda19d917e3d3a78d4958a0b09d537` against `origin/main` at `f2d58879ff271b08d83d838e011ef217e93f9a07`. The diff covers 27 files. Three medium and two low findings remain.

## [medium] `apps/server/src/screenShare/ScreenShareRelay.ts:207` breaks the older viewer's setup reply decoder

The server correctly skips sending a setup notice to an unsupported host. It always returns the new `unsupported` literal, including to viewers built at the base. The old strict decoder in `apps/web/src/components/screenShare/screenShareBrowser.ts:283` and line 306 converts that HTTP 200 body to null. The old copy at `apps/web/src/components/screenShare/screenShareReadiness.logic.ts:164` then says “Could not reach {machine}.” The card hides Ask once it knows the host is unsupported, so the UI case requires stale readiness, for example a supported host replaced after the card's last poll. I ran the actual base and head schemas against the same reply and confirmed that only the base rejects it. Keep the legacy response compatible or negotiate the new literal. [Reproduction](local-evidence/review-checks.mjs)

## [medium] `apps/web/src/components/screenShare/ScreenViewerRun.tsx:242` discards input timing for presses the host read

The effect clears all pending samples on a mode, lock or display change. For example, a press can reach the host, then the viewer can stop control before the next frame. The host retains the input number on stop and includes it in subsequent frame stats (`apps/desktop/src/screenShare/screenShareSession.logic.ts:959`, line 1275 and line 1357). I ran the actual measurement class with an acknowledged press at 100 ms and a frame at 150 ms. It recorded 50 ms without the transition clear and no sample with it. Keep the original press timestamp for accepted sends, discard rejected numbers individually, and test a press acknowledged by the first frame after control stops. This preserves batching time and valid acknowledgments for AC-28. [Reproduction](local-evidence/review-checks.mjs)

## [medium] `apps/web/src/components/screenShare/screenViewer.logic.ts:808` overstates FPS when it samples near the newest frame

The span starts at the oldest frame, but the numerator includes that frame. I ran the exact stats function with frames at 1,000 and 1,200 ms and sampled at 1,200 ms. The viewer reports 10.0 fps for a 200 ms frame interval, or 5.0 fps. The new tests sample one interval after the last regular frame, which hides the bias. Count elapsed frame intervals for the observed span or keep a defined observation window independent of frame arrival times. The receipt already uses the interval approach at `apps/web/src/components/screenShare/screenViewerMeasure.logic.ts:152`. [Reproduction](local-evidence/review-checks.mjs)

## [low] `apps/web/src/components/screenShare/ScreenViewerRun.tsx:108` still reports a valid IPC failure result as a duplicate view

Promise rejection correctly shows “Could not open the screen” and lets the user retry. A resolved `invalid` falls into `elsewhere`, which claims another window is open and only offers Close. The desktop can resolve `invalid` through the handler at `apps/desktop/src/ipc/methods/screenShare.ts:187` or the registry at `apps/desktop/src/screenShare/screenViewing.logic.ts:85`. I ran the fulfilled handler's mapping against the actual contract literal. Reserve `elsewhere` for that result and route `invalid` to `failed`. [Reproduction](local-evidence/review-checks.mjs)

## [low] `apps/web/src/components/screenShare/ScreenViewer.tsx:219` hides the focus hint after the picture loses focus

After an unsendable key, “That key cannot be sent” takes precedence over the keyboard-focus hint even after the user clicks elsewhere or gives the keys back. The real viewer keeps the note up to three seconds at `apps/web/src/components/screenShare/ScreenViewerRun.tsx:247`. In the headless fixture I dispatched a cancelable ContextMenu key, confirmed `defaultPrevented`, moved focus away, and verified the note still replaced “Click the screen.” Clear the unsent-key note when focus leaves the picture or display it only while the picture holds focus. [Headless reproduction](local-evidence/review-keyboard.mjs)

![The unsent-key note remains after focus leaves the picture](local-evidence/unsent-key-after-blur.png)

## Verification

- Normal release uses the helper's own held set. Only `releaseWithFreshHelper` sends `rescue: true`. The native tests cover known and unknown names, and the desktop tests check the release lines and helper exit recovery.
- Compared `handleInput` with the base. Key-down and button-down gate freshness is unchanged. Held key and button releases and explicit scroll and zoom ends still run when stale without a block read. Stale presses, moves and gesture steps do no work. Freshly blocked scroll or zoom steps end the gesture. Plain moves may reuse a recent reading, and drags require a fresh read. Invalid records still fall through without posting. The macOS workflow pins checkout to a full SHA, scopes the token to `contents: read`, disables credential persistence and passed on the reviewed head. The production build includes both Swift sources and excludes the test file.
- Checked the local authentication at `apps/desktop/src/screenShare/screenShareSession.logic.ts:581`, the pre- and post-capture lock checks at `apps/desktop/src/screenShare/screenCapture.logic.ts:115` and line 122, the native secure-input and browser checks at `native/screen-control/main.swift:102`, and the separate control grant at `apps/desktop/src/screenShare/screenShareSession.logic.ts:1107`. The view and setup routes still require an approved person device. The view socket also requires proof of possession of the approved device key. The focused no-agent-path tests passed.
- The authenticated refusal test checks both named routes and excludes the query token. The readiness tracker coalesces the in-flight check and only the latest generation schedules another one. The headless keyboard fixture checks key-ups, Shift, synthetic window blur, the escape chord and the unsendable-key note. A separate headless probe asserted that ContextMenu's default action is canceled. [Fixture receipt](local-evidence/receipt.json)
- The native helper built and all 85 gate assertions passed. Desktop and server passed 269 tests across 22 files. Web passed 81 tests across seven files. The headless fixture passed 53 checks. `git diff --check` passed. The local macOS 12 ARM64 target linked. Both the base and head hit the same Intel link error on M5's Command Line Tools, which lack x86_64 in the Swift compatibility archives. The focused test run did not exercise signed native injection, physical lock transitions or a live two-machine session.
