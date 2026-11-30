# Review of SpecWithCode PR #1098, increment 1519, round 2
Verdict: fix first
Risk: high · 21 changed files · 8 findings (0 critical, 2 high, 5 medium, 1 low)
Reviewer context: fresh GPT-6.2-Sol session on Codex reviewing Claude Opus 5.5 work.

Reviewed `7527f06c119ed47fb98f96145e02ded454931e7a` on `screen-share-keys-translation` against the stacked base `6b1527cc2ad70bfe87ce15eef48c6a9a2286f97e`. Checked the non-native changes since round one at `c05bd0d48` first, then the complete 21-file PR diff. [PR #1098](https://github.com/anton-abyzov/specwithcode/pull/1098)

A generated key-up can push a valid 64-event batch past the native limit and discard the mouse-up. The host then believes the button is already released. In ordinary-sized batches, keepalives can still extend missed silent releases and the stale sweep can interrupt a real hold.

## [high] apps/web/src/components/screenShare/useScreenControlInput.ts:73 Keepalives still extend missed modifier and mouse releases

The empty record says the viewer cached a silent hold. It carries no fresh evidence that the button or modifier is down. After pointer capture is lost, a mouse-up delivered elsewhere never reaches the canvas. If the picture keeps keyboard focus, subsequent keyboard events omit `buttons` and the viewer keeps sending pings for the stale button. The controlled Mac can stay in a drag until it sees a pointer sample, blur, or another cleanup path. A missed Left Shift-up can likewise outlive subsequent inputs when Right Shift remains down, since the two sides share one `shiftKey` bit. Any traffic keeps the host's modifier holds and button watchdog alive.

Re-verified with the exact hook using a missed mouse-up and a `lostpointercapture` event. The hook sent five empty records over 12 seconds of keyboard activity without a mouse-up. Area blur then sent the release. The two-Shift probe kept Left Shift in the outgoing holds while subsequent keyboard flags reported Right Shift. Cover capture loss and bound renewal of unconfirmed holds with independent evidence for each button or modifier side. See `apps/web/src/components/screenShare/useScreenControlInput.ts:182`, `apps/web/src/components/screenShare/screenControlInput.logic.ts:105`, `apps/web/src/components/screenShare/screenControlInput.logic.ts:388`, and `apps/desktop/src/screenShare/screenShareSession.logic.ts:1281`.

## [high] apps/desktop/src/screenShare/screenShareSession.logic.ts:1276 The stale sweep releases keys still physically held

Turn off keyboard repeat on the viewing Mac. Hold Shift and A for six seconds. The Shift pings keep the session active, but the host sends an A-up while A is still physically down. Any key whose first repeat arrives after the five-second threshold has the same problem, including when the first repeat itself triggers the sweep. A consumer that tracks key state loses the remainder of the hold. The test of AC-41 treats the exact same stream as proof of a missed A-up, although the stream is also valid for an intentional hold with repeat disabled.

Re-verified with the exact host session fixture using Shift+A-down and empty records at two, four and six seconds. A-up was posted and Shift remained held. The fixture reproduces the two cases' identical wire input. The repository's local quit handler also documents repeat-disabled keyboards and the need for a physical-state check. Renew non-repeating holds with evidence of physical state, or explicitly resolve the supported hold behavior before shipping. See `apps/desktop/src/screenShare/screenShareControl.session.test.ts:448`, `apps/desktop/src/screenShare/screenControl.logic.ts:274`, `apps/desktop/src/window/QuitHold.ts:10`, and `apps/web/src/components/screenShare/screenControlInput.logic.ts:412`.

## [medium] apps/web/src/components/screenShare/useScreenControlInput.ts:165 Reconciliation reaches the helper after the input it should repair

After a missed Shift-up, the first unmodified A-down is queued ahead of the inferred Shift-up. The helper posts that A with Shift applied. After a missed Command-up, the first plain key can instead run a remote shortcut. The first pointer move with `buttons=0` is also queued ahead of the inferred button-up, so the helper treats it as a drag.

Re-verified the exact hook's outgoing order for both a key and a pointer move. The native helper derives modifier flags and drag state from the inputs already posted. Apply inferred releases before forwarding the action that supplied the new state. Preserve the action's own explicit down/up transition and pointer coordinates. See `apps/web/src/components/screenShare/useScreenControlInput.ts:91`, `apps/web/src/components/screenShare/useScreenControlInput.ts:113`, `native/screen-control/main.swift:322`, and `native/screen-control/main.swift:357`.

## [medium] apps/web/src/components/screenShare/screenControlInput.logic.ts:315 Command-up releases keys outside the chord

Press and hold A, press Command, then let go of Command while still holding A. The viewer sends A-up. Releasing one Command while the other is still down also sweeps every held non-modifier. The helper uses the same all-non-modifier rule for legacy viewers. In both cases, an intentional hold can be interrupted and a later repeat can repopulate the held set.

Re-verified by holding A before pressing both Command keys and releasing Left Command. The viewer produced A-up followed by Left Command-up, with Right Command still held. The next A repeat was forwarded as a press. Track which keys had a press under Command and account for the remaining Command side. See `native/screen-control/Gate.swift:127` and `native/screen-control/main.swift:325`.

## [medium] apps/desktop/src/screenShare/screenShareSession.logic.ts:1277 Stale releases can push a legal record past the helper's 64-event limit

The parser accepts 64 viewer events, then the host prepends stale key-ups and forwards the combined batch. The helper reads only the first 64, while host bookkeeping accounts for all of them. If the clipped event is the only mouse-up, the host forgets the button and can cancel its watchdog while the helper still holds it. The viewer has already cleared its button state, so subsequent reconciliation has no release to resend.

Re-verified with one stale A and a valid 64-event batch ending in Left-up. The fixture posted 65 events. Applying the helper's exact `prefix(64)` omitted the mouse-up. The host then supplied no watchdog release and no crash-rescue targets. Preserve the native batch limit when adding generated events. See `apps/desktop/src/screenShare/screenControl.logic.ts:186`, `apps/desktop/src/screenShare/screenShareSession.logic.ts:1282`, and `native/screen-control/main.swift:430`.

## [medium] apps/desktop/src/screenShare/screenControl.logic.ts:262 The current viewer's Command cleanup can still erase crash rescue

The legacy Command-only key-up leaves C in the host's rescue set now. The current viewer generates C-up before Command-up, and the host deletes both keys before handing that record to the helper. If the helper exits after it posted the downs and before it posts the ups, the rescue helper gets neither key. The stale sweep's generated key-up takes the same unacknowledged route. The base already updates held state before posting an explicit release. This PR routes its new synthetic releases through that existing crash window. The helper wrapper records pending recovery for `release` commands.

Re-verified with the exact viewer accumulator and host fixture. A legacy Command-up preserved C as a rescue target. The current viewer produced C-up then Command-up, and simulated helper exit before processing that batch yielded an empty rescue set. Track pending releases until the helper confirms it posted them, with state keyed to the press so acknowledgements cannot clear later presses. See `apps/desktop/src/screenShare/screenShareSession.logic.ts:1282`, `apps/desktop/src/screenShare/screenShareSession.logic.ts:1372`, and `apps/desktop/src/screenShare/ScreenControlHelper.ts:103`.

## [medium] apps/web/src/components/screenShare/ScreenViewerRun.tsx:248 Cmd+Q protection races the picture's focus

The input hook enables key handlers and focuses the picture before React's later effect sends the async `keysToMachine(true)` IPC. If Cmd+Q arrives in that interval in an app window, the main-process `before-input-event` handler runs first and consumes the key. In direct quit mode it can close the local app. On blur, the complementary window persists until the cleanup IPC clears suppression. The subframe fix addresses a separate reset path.

Re-verified the focus, effect and IPC ordering against the exact source. The real quit handler in a fixture consumed Cmd+Q and called quit with the registry update withheld. The race is plausible in live Electron. Its frequency and physical reproducibility are unverified. Apply keyboard routing and shortcut protection as one transition, with coverage for the first key after focus and after blur. See `apps/web/src/components/screenShare/useScreenControlInput.ts:173`, `apps/web/src/components/screenShare/useScreenControlInput.ts:188`, `apps/desktop/src/ipc/methods/screenShare.ts:273`, and `apps/desktop/src/window/DesktopWindow.ts:1022`.

## [low] apps/desktop/src/screenShare/screenViewerKeys.logic.ts:49 Closing the viewer can leave its WebContents in the shortcut registry

The registry callback closes over WebContents. Cleanup listens for navigation and renderer failure, and `set(false)` returns early if the contents is already destroyed. A viewer window closed while forwarding keys can skip the final renderer IPC and leave one retained entry per closed window until the main process exits. The existing test emits `render-process-gone` after destruction, which exercises the crash handler.

Re-verified by emitting `destroyed` without a navigation or renderer failure. `keysAway` stayed true even after an attempted reset on the destroyed contents. Remove the registry entry when WebContents emits `destroyed`. See `apps/desktop/src/screenShare/screenViewerKeys.logic.ts:22`, `apps/desktop/src/screenShare/screenViewerKeys.logic.test.ts:82`, and `apps/desktop/src/screenShare/ScreenViewerWindows.ts:204`.

## Round-one dispositions

- Missed ordinary key-ups now expire even while another input is renewed. Silent holds and the first event that reveals a missed release still have the failures above.
- The host keeps the legacy chord's non-modifier rescue target after Command-up. The current viewer's explicit chord releases still lose crash recovery.
- Subframe and same-document navigation preserve shortcut suppression. Main-frame document replacement and renderer failure restore it.
- Unmatched Command-up no longer sweeps unrelated keys. The matching Command-up rule still sweeps keys outside the chord.
- Normal toggles and resets remove their Electron listeners. Normal destruction can still retain the registry entry.
- `DesktopWindow.ts` grows from 1,716 to 1,720 lines. The existing overage is the requested follow-up exception. All other changed files are within 1,500 lines.

## Verification

- Exported the exact reviewed commit to scratch, with a frozen pnpm lockfile and Node 22. The focused desktop and web suites passed 322 of 322 tests across 26 files. The native helper compiled and passed 129 of 129 gate assertions. `git diff --check` passed. The requested shared-checkout run passed 345 of 345 at downstream commit `24fc2d10980d791b48fd6062677ce0972478504b`. [Exact tests](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1098-review-2/screen-share-exact.log) · [Swift tests](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1098-review-2/native-exact.log)
- Nine offline probes passed against the exact implementation. They tested the hook with simulated events, the sealed-session fixture, batching before the native cap and the shortcut controller. A keyboard event without `buttons` leaves mouse state alone. Chromium's synthetic pinch `ctrlKey=true` cannot by itself infer a Control-up, although it can conceal a missed one from this heuristic. Physical Caps Lock, macOS gesture metadata and Electron focus timing remain unverified in live use. [Probe source](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1098-review-2/exact/apps/desktop/src/screenShare/review1098.probe.test.ts) · [Probe results](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1098-review-2/probes-exact.log)
- Control input requires the active control link and the correct unlocked display. The native gate checks fresh lock state before presses and permits releases of held inputs. Shortcut IPC is scoped to the trusted sender's WebContents. The review checked the existing separate control grant and agent separation at those integration points. See `apps/desktop/src/screenShare/screenShareSession.logic.ts:1260`, `native/screen-control/Gate.swift:100`, and `apps/desktop/src/ipc/DesktopIpc.ts:128`.

## Response (fix commit `41be25a06`, November 30, 2026)

The PR head before this fix, `26a6e0cd4`, merges `main` after #1097 landed; its tree is identical to the reviewed `7527f06c1`.

1. High (keepalives extend missed releases): fixed where the browser gives evidence. The picture's `lostpointercapture` now reconciles buttons from `event.buttons`, so a mouse-up delivered elsewhere is let go at once instead of being pinged on. Left and right Shift share one browser flag; a missed Left Shift-up while Right Shift is still down is released when Shift is reported up. This is accepted as bounded by the person's own hold, and noted in the docs.
2. High (stale sweep releases keys still held): resolved as a supported-behaviour decision. The host sweeps a silent letter only after it has seen this viewer's keyboard repeat a key (`HeldInput.repeats`). With key repeat off, a held letter stays held until its key-up, or until 5 seconds with nothing sent at all (base behaviour). macOS's longest delay before the first repeat is under the 5-second threshold. Docs updated. Tests: repeat-off hold kept, repeating keyboard swept.
3. Medium (reconciliation after the input it repairs): fixed. Reconcile runs before the event's own input, with the event's own key or button excluded, so that input keeps its own transition and coordinates. Tests cover both.
4. Medium (Command-up releases keys outside the chord): fixed. The viewer records keys first pressed while Command was held, and releases only those, only when the last Command goes up. Tests cover a key held from before Command, a repeat under Command and two Command keys.
5. Medium (stale releases past the 64-event limit): fixed. Stale releases take only the room left in the batch; the rest wait for the next record. Session test with a full 64-event record.
6. Medium (the current viewer's Command cleanup can erase crash rescue): follow-up. This is the base's existing window, where held state updates before the helper confirms an explicit release (also raised as inherited in #1097 round 3). It needs a helper acknowledgement for input lines.
7. Medium (Cmd+Q protection races focus): narrowed. The viewer now sends `keysToMachine` straight from the keyboard-focus callback, not after the next React render. The remaining window is one IPC hop. Live Electron timing is unverified.
8. Low (closed viewer stays in the registry): fixed. `destroyed` is a reset event; test added.

Checks: desktop and web screen-share 328 of 328 at `41be25a06`; typechecks have no errors in changed files. The repository gate reports only `MessageCopyButton.tsx` and `ArtifactAppIcons.ts`, from packages missing in this worktree and untouched here.
