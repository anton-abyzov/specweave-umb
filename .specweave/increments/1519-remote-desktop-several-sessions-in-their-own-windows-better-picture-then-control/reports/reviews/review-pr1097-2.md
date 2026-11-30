# Review of SpecWithCode PR #1097 for increment 1519, round 2
Verdict: fix first

GPT-6.2-Sol on Codex reviewed Claude Opus 5.5's implementation. Reviewed head `82fe91c3f4f8ca9dc817fda3eb5ecc71a1750d5f` against `d7baca2b3c8ff0acac836a972113bbd164aaf741`. GitHub reported the same pair. Findings are 0 critical, 1 high, 3 medium and 0 low. [PR #1097](https://github.com/anton-abyzov/specwithcode/pull/1097)

## [high] apps/desktop/src/screenShare/ScreenCapture.ts:100 keeps an unlocked screen saver from waking remotely

The helper now allows a move with an unlocked screen saver in front. Electron 44.10.1, pinned at `apps/desktop/package.json:28`, starts Chromium's macOS idle monitor and uses it for `getSystemIdleState`. The pinned Chromium 152.0.7977.169 monitor returns locked when either a screen saver is running or the screen is locked. It sets the saver flag on `com.apple.screensaver.didstart` without checking for password protection. [Electron dependency pin](https://github.com/electron/electron/blob/v44.10.1/DEPS#L4-L5) · [Electron monitor initialization](https://github.com/electron/electron/blob/v44.10.1/shell/browser/electron_browser_main_parts.cc#L473-L476) · [Electron idle state binding](https://github.com/electron/electron/blob/v44.10.1/shell/browser/api/electron_api_power_monitor.cc#L178-L184) · [Pinned Chromium idle monitor](https://github.com/chromium/chromium/blob/152.0.7977.169/ui/base/idle/idle_mac.mm#L111-L116)

When the saver starts, `apps/desktop/src/screenShare/screenCapture.logic.ts:74` treats that result as a real lock. After the next capture check, the host sends the lock placard at `apps/desktop/src/screenShare/screenShareSession.logic.ts:920` and drops a viewer move at line 1267. The viewer also stops sending moves at `apps/web/src/components/screenShare/screenViewer.logic.ts:590`. The Swift change cannot wake an unattended Mac from an unlocked saver once these guards fire.

Re-verified against the pinned upstream source and with an exported-head test using the real lock watcher, frame grabber and host session. Feeding Chromium's locked result skipped the still, sent the placard and kept a valid wake-up move out of the helper. This behavior predates the PR and prevents the intended fix in `82fe91c3f`. Distinguish the saver from an actual lock at the capture boundary while preserving the before-and-after checks and fail-closed handling of unknown state. Exercise both saver states through the host, including a password grace period.

## [medium] native/screen-control/main.swift:113 reuses an unlocked reading for a move after locking

`native/screen-control/Gate.swift:107` permits non-drag moves to use the cache. A valid move that reaches the helper in the first 100 ms after an unlocked reading can pass after macOS has published the lock and before the host's next capture check. The helper then posts a `mouseMoved` event through `native/screen-control/main.swift:339` and line 155. This path also exists at the base. It contradicts the new guide's guarantee at `docs/studio/screen-sharing.md:154`.

Re-verified using the exact helper cache and gate with simulated platform reads. After the session reported an explicit lock, the cached move was allowed and the fresh key was blocked. Check current lock evidence for plain moves as well, or invalidate the unlocked cache at the lock boundary.

## [medium] native/screen-control/main.swift:96 can authorize a press from readings that straddle a lock

The helper samples the session, enumerates onscreen windows, then obtains the front app at line 104. The gate ignores the window list and secure input. If the lock flag becomes true during those calls and the frontmost-app reading has yet to change to `loginwindow`, even a fresh press can pass on the earlier session value. A saver in front no longer supplies an independent veto.

Re-verified with the exact fact reader and gate while simulated macOS calls published a lock during the window lookup and still reported the saver in front. The first button-down was allowed and the next was blocked. The production timing and delivery of an event to the real lock screen remain plausible and unverified. The author's prompt observation establishes the positive unlocked case. The protected-saver fixture at `native/screen-control/GateTests.swift:119` supplies a lock flag. Remove the unused lookups from the decision path and sample the session last, as close to posting as possible. Measure the password grace-period transition while preserving the confirmed lock checks.

## [medium] native/screen-control/main.swift:402 lets an older host offer control under inaccurate consent wording

In the reverse mixed development install, the pre-D-17 host can find the new helper at the ignored, stable build path in `apps/desktop/src/screenShare/ScreenControlDeps.ts:26`. The base host's parser ignores `gate` and its config sends a browser list. The new helper ignores that list and uses D-17 immediately. A person granting control for the first time in that older host sees “No typing in browsers, password fields or system prompts” at base `apps/desktop/src/screenShare/screenShareWindows.logic.ts:138`, while the helper can authorize that input. D-17's explicit carry-over decision covers existing grants. This case creates a new grant under the older prompt.

Re-verified by running the exact base parser against a gate-2 ready line, checking the base config at `apps/desktop/src/screenShare/ScreenControlHelper.ts:135`, and checking the current native config path and unlocked cases at `native/screen-control/GateTests.swift:71`. Packaged releases bundle the host and helper together. Require a matching host capability before the new helper accepts active input in mixed installs. Preserve release and rescue behavior.

## Checks

- Exported the exact head on M5 and installed dependencies with `corepack pnpm install --frozen-lockfile`. The native helper built and all 125 Swift assertions passed. Desktop screen sharing passed 223 tests in 18 files. Web screen sharing passed 83 in 7 files. Two additional exported-head desktop audit tests passed. GitHub's macOS helper job was green. The review used fixtures and never opened a live screen-sharing session. [Evidence directory](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1097-review/round2/..)
- Round 1's observed-state issues are fixed in `native/screen-control/Gate.swift:35` and line 59. A missing dictionary, nonnumeric lock flag, missing or false console/login evidence, unreadable front app, or `loginwindow` all block. A readable, unlocked user session with a browser, secure input or SecurityAgent passes the helper predicate. An unlocked saver is valid at that predicate. Actual input delivery to macOS password fields and system prompts, plus saver transitions, were outside the live checks run here.
- `apps/desktop/src/screenShare/screenControl.logic.ts:280` uses a strict Boolean trust check independently of the integer gate field. The audit checked a string, Boolean, null, array, object, fractional number and overflow value. Malformed gates take the legacy path. Gate 2 retains the `locked` message. The current host forwards an old helper's actual legacy blocks. The current viewer's secure-input wording covers Secure Keyboard Entry. The view-only guide and speed-test header have been corrected.
- Compared the stale-event, held-key and held-button release, orphan rescue, and gesture-end paths against the base and ran the native and desktop tests. Stale presses still drop and zero-motion ends and held releases still run. The separate control grant remains in place. The capture path still checks for lock or unknown state before and after taking a still at `apps/desktop/src/screenShare/screenCapture.logic.ts:114` and discards that frame. The saver finding concerns a false positive in the state read shared by those checks.

## Response (fix commit `6b1527cc2`, November 30, 2026)

1. High (screen saver): resolved by keeping the fail-closed rule. The helper again treats a running screen saver (`com.apple.ScreenSaver.*` front) as locked, because Electron's idle state reports any running saver as locked on the picture side too. The docs say a saver is woken at the machine. Telling an unlocked saver from a lock is a follow-up.
2. Medium (cached move after a lock): fixed. The block reading is reused only within the same command (`commandNumber`); every new command reads fresh.
3. Medium (readings that straddle a lock): fixed. The front app is read first and the session last, and the unused secure-input and prompt-window lookups are gone, so the last reading decides.
4. Medium (older host): fixed. The host now sends `{ t: "config", gate: 2 }`; without it the helper refuses every press and move and still allows releases.

Checks: Swift 125 of 125 at `6b1527cc2`, desktop screen-share tests passing.
