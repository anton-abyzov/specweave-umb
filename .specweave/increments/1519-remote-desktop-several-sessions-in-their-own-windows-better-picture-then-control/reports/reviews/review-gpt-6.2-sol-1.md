<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=unknown depth=standard repo=repositories/anton-abyzov/specwithcode base=139fb2d11dce99ea5e8efff680ee2d174a6bd7e5 head=a7566377af4fa475550c3b819f8f8702affa29ad at=2026-11-29T19:03:09.075Z -->
# Review: 1519 · SpecWithCode PR #1085
Verdict: fix first
Reviewer context: fresh cross-family review by GPT-6.2 Sol of Claude Opus 5.5’s changes. Reviewed head `a7566377af4fa475550c3b819f8f8702affa29ad` against `origin/main`.
Risk: high. 28 changed files. Five findings (three high, two medium).

## [high · must-fix] apps/desktop/src/screenShare/screenShareSession.logic.ts:719 Classic bypasses the 330 ms capture cadence

Classic viewers send a viewport. A confirmation after a changed frame passes the non-null viewport check and advances the next look to 0 ms. A controlling Classic viewer’s input also advances it to 16 ms at `apps/desktop/src/screenShare/screenShareSession.logic.ts:1259`. Both paths bypass the Classic cadence enforced by `apps/desktop/src/screenShare/screenSharePicture.logic.ts:108` and required by AC-26. Share the Classic and slice-1 eligibility check between the timer and its two acceleration paths. Add fake-clock session cases for Classic confirmation and input. The existing slice-1 test at `apps/desktop/src/screenShare/screenShareSpeed.session.test.ts:51` covers a missing viewport only.

## [high · must-fix] native/screen-control/main.swift:119 Each secure-input lookup leaks an owned IOKit handle

`IORegistryGetRootEntry` returns a handle that the caller must release, as documented in the macOS SDK’s `IOKitLib.h`. This function returns on every path without releasing it, even if the property read fails. The helper repeats the lookup while secure input is active (`native/screen-control/main.swift:144`), including on its one-second poll and on fresh input gates (`native/screen-control/main.swift:423`, `native/screen-control/main.swift:537`). Check for a null handle and defer `IOObjectRelease` before reading the property. The fresh typing gate should stay independent of any caching of the display name.

## [high · must-fix] apps/web/src/components/screenShare/ScreenViewerRun.tsx:74 Receipt delivery depends on React unmount

Clicking End or receiving the remote close changes the model to `ended` (`apps/web/src/components/screenShare/screenViewer.logic.ts:612`), but the viewer stays mounted and offers Close or View again (`apps/web/src/components/screenShare/ScreenViewer.tsx:387`). The receipt stays unwritten and the duration keeps running. In a dedicated viewer, Close calls `window.close()` (`apps/web/src/routes/screen.$environmentId.tsx:19`), which tears down the document without a React unmount. The main process releases the window’s claim without writing a receipt (`apps/desktop/src/screenShare/ScreenViewerWindows.ts:204`). A normal End → Close flow can therefore lose the only receipt, violating AC-29. Finalize once on session end and arrange for normal native window closure to deliver the final snapshot before the renderer is destroyed. Cover both paths and retry with an integration test.

## [medium · should-fix] apps/web/src/components/screenShare/ScreenViewerRun.tsx:197 Input latency starts before the record is sent

The timestamp is saved before the client enqueues the record (`apps/web/src/components/screenShare/screenShareClient.ts:176`). The same queue awaits existing work, including frame drawing, and seals records before sending (`apps/web/src/components/screenShare/screenShareClient.ts:200`, `apps/web/src/components/screenShare/screenShareClient.ts:219`, `apps/web/src/components/screenShare/screenShareClient.ts:230`). A press during a slow paint includes the time spent waiting to send in AC-28’s send-to-draw p50/p95. Keep numbering and counting presses at the hook, and set the latency start when the socket actually accepts the numbered record.

## [medium · should-fix] apps/web/src/components/screenShare/ScreenViewerRun.tsx:130 A skipped canvas paint counts as a drawn frame

`paintScreenFrame` resolves without painting when there is no canvas or when Chromium cannot provide a 2D context (`apps/web/src/components/screenShare/ScreenViewer.tsx:45`, `apps/web/src/components/screenShare/ScreenViewer.tsx:52`). The caller still increments the frame count and may consume a pending AC-28 input sample. Count the draw only after the frame is painted, and leave pending inputs available for the next draw. Verified the early returns in source. The rendering failure case was not reproduced in Chromium.

## Verification

- Desktop screen-share unit suite: 212 passed across 17 files. Web screen-share unit suite: 72 passed across six files. `git diff --check origin/main...HEAD` passed.
- Re-read the cited paths. The fast paths still require a live session, preserve the pre/post-capture locked-state checks, and exclude viewers without a viewport. The banner still precedes the first capture. The native key-down gate still checks secure input and the foreground browser. No agent screen or control entry point was added.
- The receipt decoder persists schema fields only, and the end-view IPC checks the sender’s registered token. The optional frame stats and control holder fields leave the existing wire records intact, and old hosts ignore the input number.
- The headless fixture uses the production input hook and checks focus on start, after re-renders, outside the picture, and after one click back inside. Inspected the fixture source. Did not rerun the headless fixture or open an owner screen-sharing session.
