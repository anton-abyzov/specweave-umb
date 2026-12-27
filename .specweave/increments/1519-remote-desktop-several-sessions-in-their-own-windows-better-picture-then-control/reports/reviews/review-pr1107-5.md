# Review of SpecWithCode PR #1107, increment 1519, round 5
Verdict: fix first
Reviewer context: GPT-6.2-Sol on Codex, reviewing Claude Opus 5.5's merge resolution.

Reviewed `de89fc402855d641463abb34235ff1b82bf6237a` against `ebf9d14a0501d819549ff98920095f4b0c343e1a` and the incoming capture change `6a453ed0e8ee691f5478067db012007982f9bc16`. **Findings by severity:** 0 critical, 1 high. [PR #1107](https://github.com/anton-abyzov/specwithcode/pull/1107) · [PR #1101](https://github.com/anton-abyzov/specwithcode/pull/1101)

## [high] apps/web/src/components/screenShare/useScreenControlInput.ts:271 Armed Mac shortcut capture overrides Characters mode

The viewer can select “As characters, with this device's layout” while Mac shortcut capture is armed. The native tap consumes ordinary printable keys and sends a physical key code without its character. The capture callback at line 271 queues that code as a key, and the armed guard at line 300 stops any DOM key event before character conversion. Because capture defaults on, a viewer using the French layout can select Characters, press **a** at the physical Q position, and get **q** on a US-layout host. The setting still displays Characters. This interaction only exists after the two features are combined. [Viewer settings](local-evidence/ScreenViewerRun.tsx:289) · [Native capture](local-evidence/Capture.swift:62) · [Capture callback](local-evidence/useScreenControlInput.ts:271) · [DOM guard](local-evidence/useScreenControlInput.ts:300)

I reproduced this through the exact merged hook with a jsdom picture and a mocked bridge. The same input yielded one `{t:"text",text:"a"}` with capture off and a `KeyQ` down/up pair with capture armed. Delivering a synthetic DOM event while armed produced zero additional records. Preserve local-layout character output when both settings are active, or make the conflict explicit and enforce a single mode. Add a combined regression case using `code: "KeyQ", key: "a"` that checks the selected behavior and the absence of duplicate output. [Probe source](local-evidence/capture-probe.mjs) · [Probe output](local-evidence/capture-probe.log)

## Confirmation

- Give-back precedes the DOM armed guard. The armed path uses the helper's reserved actions, and the disarmed DOM toggle returns before reconciliation and character conversion. Capture state changes release pending keys before switching the Option+Tab fallback. The probe observed one toggle in each path and confirmed that give-back ended the lease. [Hook](local-evidence/useScreenControlInput.ts:262) · [Chord logic](local-evidence/screenControlInput.logic.ts:439) · [Probe output](local-evidence/capture-probe.log)
- Opening Type text disables the hook and releases the lease. Closing it restores the hook when control can resume. The probe checked that disabling stopped the old lease and dropped late events, and that re-enabling requested a fresh lease. [Enable gate](local-evidence/ScreenViewerRun.tsx:376) · [Cleanup](local-evidence/useScreenControlInput.ts:443) · [Probe output](local-evidence/capture-probe.log)
- `bash native/screen-control/test.sh` passed 224 of 224. [Native log](local-evidence/native.log)
- The requested Vite+ command passed all 477 tests in 35 files on a standalone rerun with a private test home. The first run, concurrent with the native build, had one failure in the inherited watchdog test `releases on SIGSTOP`. The exact error was `AssertionError: expected 203.64295900000002 to be less than 200`. The rerun measured 137.3 ms. Both the watchdog and its test match the incoming parent. [First run](local-evidence/focused.log) · [Passing rerun](local-evidence/focused-rerun.log)
- `git diff --check` passed. The checks used synthetic events and mock capture messages. No native tap, real input posting, or screen-sharing session was started.


## Response (fixed in `f8a766efe`)

- **[high] Armed capture overrides Characters mode:** fixed by making the two modes exclusive, the second option this review offers.
  - The hook never asks for the capture lease while `characters` is on (`useScreenControlInput.ts`, `startCapture`). Switching to characters ends a running lease through the effect's cleanup.
  - The run view passes `send: sendShortcuts && !characters`. The Mac shortcuts switch is disabled and reads "Mac system shortcuts stay on this Mac while keys go as characters".
  - `docs/studio/screen-sharing.md` says Command+Tab and Command+Space then act on the viewing Mac and can be sent with the Keys menu or Option+Tab.
  - Why not character-through-capture: the tap sees raw key events, so dead keys and input methods would still fail there. The DOM path keeps the browser's composed `key`.
  - Regression test: `useScreenControlInput.test.tsx`, "keeps the capture off while keys go as characters". It checks that no `captureKeys` call is made, and that `code: "KeyQ", key: "a"` gives exactly one `{t:"text",text:"a"}` with no key records. It fails without the fix.
- **Checks:** Swift 224 of 224, focused tests 478, web typecheck clean, headless fixture 70 checks.
