# Review of SpecWithCode PR #1097 for increment 1519, round 1
Verdict: fix first

GPT-6.2-Sol on Codex reviewed Claude Opus 5.5's implementation. Reviewed head `51cdf93ab0dd2679c705757fa2e0fd0442edf617` against `d7baca2b3c8ff0acac836a972113bbd164aaf741`. The pull request advertised that head and base during review. Deep security review. Findings are 0 blocker, 1 major, 1 medium and 2 low.

## [major] native/screen-control/main.swift:104 accepts ambiguous lock state at the input boundary

`screenFacts()` reads the session first and treats a missing or unreadable lock value as false. It reads the window list and front app separately afterward. `native/screen-control/Gate.swift:31` blocks a missing session dictionary, a positive lock value or a false or missing console value. It lets an unreadable front app through and lets even a frontmost `loginwindow` through whenever any onscreen window has a prompt owner name. The owner name establishes neither focus nor whether the prompt belongs to the active user desktop. A positive lock or off-console reading takes precedence over the prompt.

If macOS returns an on-console session with no positive lock flag and then an unreadable front app during a lock transition, the helper authorizes the press. The previous helper blocked an unreadable front app. A frontmost login window also leads to authorization if the window list still includes a prompt owner. Input that has already reached the helper is independent of the host's frame loop, and the host's input path reads the last capture result at `apps/desktop/src/screenShare/screenShareSession.logic.ts:1267`. The native gate then permits a fresh key or button down to be posted at the lock boundary. The focused Swift audit confirmed both allow decisions on the exact implementation. These combinations are plausible during macOS transitions. Their occurrence during a real lock or password-protected screen saver, and whether macOS would deliver an authorized event at that point, remain unverified.

Preserve an explicit unknown lock state and require fresh evidence of an active, unlocked user session before posting presses. Use independent lock and session-transition evidence so a prompt owner can never substitute for an unlocked session. Cover the native fact reader as well as the predicate. `native/screen-control/GateTests.swift:71` explicitly accepts an unreadable front app, and its fixtures always supply a Boolean lock value, so all 108 assertions can pass with the ambiguous cases above. Add coverage for fast user switching, a password-protected screen saver, and locking with a prompt already present. Keep D-17's positive coverage for a prompt on an unlocked desktop.

## [medium] apps/desktop/src/screenShare/ScreenControlHelper.ts:136 hides a real input block in a mixed helper install

With an earlier helper binary at the development path in `apps/desktop/src/screenShare/ScreenControlDeps.ts:26`, the new host accepts the same ready response and maps `secure_input` and `system_prompt` to null. The old binary still makes its own input decisions. In an unlocked Terminal with Secure Keyboard Entry enabled, the helper reports `secure_input` and drops the key down under the base implementation's `native/screen-control/main.swift:116` and `native/screen-control/Gate.swift:50`. The viewer remains in controlling mode without an explanation and the key disappears. The same mismatch affects clicks at a prompt.

Re-verified by tracing the base Swift code and running the exact-head host test at `apps/desktop/src/screenShare/ScreenControlHelper.test.ts:48`, which explicitly expects those reports to become null. Require a helper that advertises the new behavior before offering D-17 control, or report that control needs a matching helper. Bundled hosts and helpers normally ship together. The compatibility fault concerns mixed installs.

## [low] apps/web/src/components/screenShare/screenViewer.logic.ts:838 misidentifies legacy secure input

An older host can report `secure_input` with `holder: "Terminal"` when someone enables Secure Keyboard Entry. The reducer preserves the holder at line 446, but the viewer now claims that a password field has focus. The existing legacy-record fixture at `apps/web/src/components/screenShare/screenViewer.logic.test.ts:559` sends this exact record and only checks the upgrade wording. Say that macOS secure input is active and keep the host upgrade guidance. A holder, if shown, is a hint.

## [low] docs/studio/screen-sharing.md:99 still says the release supports no typing or clicks

The existing “What the viewer gets” section tells a reader that typing and clicks are unavailable in this version. The same guide then instructs the reader to use both under “Control the machine” at line 146. Scope the first statement to view-only sessions. Also update the test header at `apps/desktop/src/screenShare/screenShareSpeed.session.test.ts:5`, which still says the host sends the secure-input holder even though this PR removed that behavior.

## Checks

- Used `git show` and `git diff origin/main...51cdf93ab` for source and citations. On exported exact-head sources, the macOS helper built and 108 Swift assertions passed, desktop screen sharing passed 222 tests across 18 files, and web screen sharing passed 83 tests across 7 files. GitHub's macOS helper check was green. Evidence directory is `/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1097-review/round1.MOzfgm/`.
- The gate still drops stale presses before reading screen state and passes held key or button releases and zero-motion gesture ends. The ordinary release and orphaned-helper rescue rules match the base. The positive session lock and off-console branches run before the prompt exception, and the login-window fallback remains when no prompt owner is present.
- Frame capture independently checks Electron lock state before and after each still at `apps/desktop/src/screenShare/screenCapture.logic.ts:114`. The host returns a locked placard instead of that frame and drops input after observing it at `apps/desktop/src/screenShare/screenShareSession.logic.ts:920` and line 1267. This review found no capture regression in the diff. The native gate remains responsible for input already queued.
- The new viewer's wire schema still accepts `browser`, `secure_input`, `system_prompt`, `locked` and optional `holder`. The new host's controlling records use a subset of the old wire schema, and the old viewer's input reducer still sends records while live and controlling. This was checked by comparing the wire schema and reducer at both commits.
- The consent dialog explicitly includes password fields. The separate control grant and carry-over of grants follow D-05 and D-17. The local enable, approved-device routing and lack of an agent entry point showed no regression in the diff.

## Response (fix commit `9e81a01a6`, November 30, 2026)

1. Major: fixed. `screenBlock` needs positive evidence of an unlocked desktop: session read, lock key absent or false (a non-number is unknown and blocks), on console, login done, front app read and not `com.apple.loginwindow` or `com.apple.ScreenSaver.*`. Parsing is the pure `screenFactsFrom` in `Gate.swift`, tested from dictionaries (fast user switching, password screen saver, locking with a prompt up, a lock in transition, unreadable front app). Measured on M5 (macOS 27.2): an unlocked session has no `CGSSessionScreenIsLocked` key; an administrator prompt on an unlocked desktop puts `com.apple.SecurityAgent` in front. Restoring the old rule fails 8 checks.
2. Medium: fixed. The helper's ready line carries `gate: 2`; without it the host passes on the helper's own `browser`, `secure_input` and `system_prompt` blocks so the viewer shows its update line.
3. Low: fixed. Secure input wording says "macOS secure input is on", tested.
4. Low: fixed. Docs scope "no typing and no clicks" to view-only sessions; the speed test header no longer claims a holder lookup.
