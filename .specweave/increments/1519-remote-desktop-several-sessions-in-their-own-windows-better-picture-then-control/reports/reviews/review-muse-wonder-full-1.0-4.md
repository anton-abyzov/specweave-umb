<!-- specweave review: reviewer=muse-wonder-full-1.0 model=muse-wonder-full-1.0 family=meta author=unknown depth=standard repo=repositories/anton-abyzov/specwithcode base=9fb61c06a58880ec103ea100ec4f91c80a7b9ff3 head=e6f1c9aac723651ff1e03eadad658fba2a44f5d0 at=2026-11-28T20:05:12.471Z -->
# Review: 1519 screen control reasons, scroll phases and pinch (e6f1c9aac)
Verdict: fix first
Reviewer context: new session, Muse Wonder Full 1.0 (Meta) reviewing Claude-written code, commit `e6f1c9aac723651ff1e03eadad658fba2a44f5d0` on `screen-control-reasons`, read-only. Evidence run on M5: 252 screenShare tests pass; desktop `tsc` clean; web `tsc` fails (below); `swiftc -typecheck` on the helper clean; an old-shape `ScreenShareSessionState` decode accepts the new payload (excess `controlBlocked` stripped, new feature strings ignored).

## [high] MUST-FIX apps/web/src/components/screenShare/screenViewer.logic.test.ts:568 web typecheck fails on this commit

`node node_modules/typescript/bin/tsc --noEmit --project apps/web/tsconfig.json` exits 1 with three TS2353 errors at lines 568, 570 and 585: spreading the union-cast `blocked` / `blockedButOffered` fixtures and re-adding `controlBlocked` is checked against the `waiting_for_approval` union member, which has no such key. The gate (`apps/web/package.json:12`, `tsc --noEmit`) is red, so the brief's "typecheck passed" does not hold for `e6f1c9aac`. Runtime tests still pass because they run untyped. Fix: type the fixtures as the live member of `ScreenShareSessionState` (for example `Extract<ScreenShareSessionState, { phase: "live" }>`) instead of casting the whole union, then rerun web `tsc`.

## [medium] SHOULD-FIX apps/desktop/src/screenShare/screenShareSession.logic.ts:824 a block found mid-prompt or mid-control changes nothing

When a recheck turns `controlBlocked` non-null, `checkControl` only re-sends the live state. If Accessibility is revoked while the Allow prompt is up, the person can still allow control that cannot start (the helper start then refuses, so no input is ever posted, but the prompt was exactly what this change set out to avoid). If revoked while controlling, the session stays in controlling mode while macOS silently drops the events, and the viewer hides the reason because `screenViewerControlBlockWords` returns null unless viewing. Fix: on a transition to blocked, refuse a pending ask and stop active control with `no_permission` (or at least end the ask), in `checkControl`.

## [medium] SHOULD-FIX (plausible) apps/web/src/components/screenShare/screenControlInput.logic.ts:91 line-mode fractional deltas become full steps

Any `deltaMode !== 0` is classified as a notched wheel, and `wheelSteps` (lines 106-107) maps each event to at least one whole step via `max(1, |d| / 3)`. A source that reports fractional line deltas (some precision-touchpad and Firefox paths) would emit one line step per tiny event, dozens per second: hyperscrolling on the host. Chromium on a Mac, the researched case, is unaffected. Fix: accumulate fractional lines the way pixels are accumulated and emit only whole accumulated steps, or treat line mode as a wheel only when deltas are near-integers.

## Approach judgement (research, scroll and pinch)

The approach is right and no better public alternative exists. A browser page cannot read `NSEvent.phase`, so inferring begin/change/end from a 120 ms quiet gap is the only option; the viewer's own system momentum arrives as further wheel events inside the same gesture, ends are flushed within about 153 ms, and the helper's 0.5 s quiet end is a sound backstop. The `wheelDeltaY === -3 * deltaY` heuristic fails safe on a Mac: a missed exact match falls through the multiple-of-120 test to "trackpad", and the ambiguous 40 px notch resolves to trackpad first, which is correct. Fraction carry in the helper (`takePixels`) is correct; dropping the sub-pixel remainder at gesture end matches whole-pixel CG events. The direction convention (`wheel = -delta`) is unchanged from slice 1, so natural scrolling cannot regress here. The private magnify event (type 29, fields 110/113/132) matches several independent projects and the recorded `NSEvent(cgEvent:)` readback; its failure mode is only "that app does not zoom", which the docs state. A WebKit viewer could one day use Safari gesture events for real pinch phases; not needed now.

## Security (1490 and 1519 rules)

No regression found. D-04 is untouched: the key path and its per-key block check are unchanged, and scroll/zoom are not typing (browser scrolling was already allowed); scroll and zoom are still refused on `system_prompt` and `locked`, and gesture ends are posted there so nothing stays open. No agent path is added: the Settings button uses the pre-existing local bridge and is withheld on another machine's page. Control records remain gated on `control` having been announced (screenShareSession.logic.ts:732) and on the separate grant inside the sealed live view. Every end lets go: viewer `releaseAll` ends scroll and zoom, helper `releaseAll`, `finish` and the quiet timer end gestures, and gesture ends get let-go queue room. The host validates phases, units and scale bounds before anything reaches the helper.

## Compatibility, both ways

Verified. An old viewer decodes the new live state (probe above) and simply never sees `control`; once unblocked it is announced mid-session, which old viewers already handle. A viewer that saw `control` is never cut off with `protocol_error` after a revocation; it gets `no_permission`. A new viewer sends phase/line/`zoom` records only to a host announcing `gestures` (gated in `ScreenViewerRun`), and drops pinch entirely toward an old host, so no unknown event can end a session on an old host. The 3 s recheck is cheap (in-process trust read; the osascript probe is deduped and throttled to 10 s, with a 5 s timeout) and stops with the session, with identity checks against ending races.

## User-facing text and nits

Mostly accurate. Two overstatements and small items, all low:

- `apps/web/src/components/screenShare/ScreenShareSettings.tsx:133` promises Request control "within a few seconds"; worst case is about 13 s (10 s probe throttle plus the 3 s recheck) exactly when the in-process read misses the grant. Reword to "shortly", or probe sooner after a Settings click.
- `docs/studio/screen-sharing.md:110` states two-finger swipe navigation works; only the `NSEvent` readback is verified, no real-browser check is recorded for scroll (the research note flags only pinch as needing the owner's check). Soften until checked on a real browser.
- Before the first check lands, a new viewer shows Request control disabled with no reason (screenShareSession.logic.ts:789 sends `control_status` without `controlBlocked` while unknown); it self-heals within one probe, up to about 5 s.
- The Settings state read now awaits `status()`, so one read per probe window can wait on osascript for up to 5 s; returning `last()` and refreshing in the background would avoid the wait.
- Dead Swift: the old `postScroll(dx:dy:)` (main.swift:179) and `phaseValue` (main.swift:190) are now unused.
