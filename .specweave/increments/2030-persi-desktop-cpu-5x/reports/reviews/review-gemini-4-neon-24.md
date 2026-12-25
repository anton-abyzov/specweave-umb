<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=d298ed09296c758681b041aabf0abb571c701e82 head=5b088f2d55d959cceebde23c415a8a174064e1ef at=2026-12-25T14:56:54.562Z -->
# Review: 2030 Working lights stand still (PR #2064)
Verdict: ship · risk: medium · 10 files · 4 findings (1 medium, 3 low)
Reviewer context: new session (gemini-4-neon on Antigravity reviewing commit `5b088f2d55d959cceebde23c415a8a174064e1ef` on `2030-lights-rest`, base `ccbf63d0a9`)

## [medium] apps/web/src/lib/visibleAnimation.ts:43-47,60-61 embedded frame or webview focus misses app-switch blur and direct return focus
When focus moves into an embedded `<iframe>` (such as `BundleViewer`, `ModsHost`, or `LibraryFileViewer`) or preview `<webview>`, the host `window` fires `blur` while `document.hasFocus()` stays `true`. The 10 s timer expires with `setResting(false)` and stops. If the user then switches to another app while focus is still in that frame, the top-level `window` does not fire a second `blur`, so `restSoon()` never runs and lights keep animating indefinitely behind the other app. Conversely, if lights are already resting and the user returns to Persi by clicking directly into an embedded `<webview>` or already-focused `<iframe>`, the host `window` does not receive `focus`, so `wake()` does not run and lights stay frozen until the user clicks host chrome.
Fix: wire desktop `BrowserWindow` focus/blur events (or re-check `document.hasFocus()` while `document.activeElement` is an `IFRAME`/`WEBVIEW` after a host `blur`).

## [low] apps/web/src/lib/visibleAnimation.ts:62,92 emptying the observed set resets resting state while unfocused
When the window is already resting behind another app (`resting === true`), unmounting the last observed light hits `animations.size === 0` and calls `setResting(false)` (line 92). When the next light mounts while another app is still in front (`!document.hasFocus()`), line 62 starts a new 10 s timer with `resting === false`, waking the unfocused window for 10 s on every handoff or gap (and on first mount while already unfocused).
Fix: rest immediately on mount when `!document.hasFocus()`, or track window blur state independently of `animations.size`.

## [low] apps/web/src/lib/visibleAnimation.ts:82-83 cleanup leaves `--visible-animation-name: none` on detached elements
When an element's ref detaches while `resting === true` (for example `ref={cond ? observeVisibleAnimation : undefined}` flipping while unfocused), cleanup resets `--visible-animation-state` and `--visible-animation-will-change` but leaves `--visible-animation-name: none` in `element.style`. After focus returns, that detached element is not in `animations`, so the stale `none` persists and would be inherited by any descendant light animation inside a reused container.
Fix: add `element.style.setProperty("--visible-animation-name", "");` on cleanup.

## [low] apps/web/src/lib/visibleAnimation.test.ts:163-169 test fabricates a second window blur after frame focus and skips unfocused mount and teardown
Line 164 simulates focus entering an embedded frame with `view.dispatchEvent(new Event("blur"))`, then line 169 dispatches a second synthetic `blur` on `window` after setting `page.hasFocus = () => false`, masking the embedded-frame failure above. Initial mount with `hasFocus() === false` (`visibleAnimation.ts:62`) and `window` listener / `restTimer` cleanup on final detach (`visibleAnimation.ts:90-92`) are also untested.
Fix: add tests for mounting while unfocused and final-ref `window` listener/timer cleanup, and test embedded-frame app switches without a synthetic second host `blur`.

## Checked and clean
1. Timer lifecycle (`visibleAnimation.ts:34-47,84-93`): `setResting(false)` and `restSoon()` both call `clearTimeout(restTimer)`, so last-light removal, remount, double `blur`, and `focus` without `blur` leave no leaked timer.
2. CSS override and shimmer at rest (`base.css:608-612,663-680,1179-1194`): `animation-name: var(--visible-animation-name, <name>)` after the `animation` shorthand cancels the animation on `none` and restores `<name>` when cleared with `""`. Spinners (`visible-animate-spin`) do not read `--visible-animation-name`. At rest (`transform: none`), `.live-activity-focus` keeps its `4.5rem` mask band in `[-4.5rem, 0]`, clipped by `overflow-hidden` on all 5 call sites and left of `.live-activity-focus-aligned`, leaving no bright spot on the label.
3. Three moved dots (`CoordinatorWorking.tsx`, `SubagentsChip.tsx`, `ModelStateTag.tsx`, `shell.css`, `panes.css`): size, placement, and colors are unchanged; React reuses the `<span>` on `working` -> `waiting`, drops `live-dot-pulse`, and detaches the ref so waiting dots stay still; reduced motion is respected via `@media (prefers-reduced-motion: no-preference)` and `reducedMotion?.matches`.
4. Removed keyframes and `data-pulse`: zero remaining references to `sws-working-pulse`, `sws-subagent-pulse`, `sws-model-state-pulse`, or `data-pulse` at `5b088f2d55`.
5. `BackgroundWorkIcon` (`BackgroundWorkStrip.tsx:40-58`): `lucide-react` `0.564.0` `createLucideIcon` forwards `ref` directly to `<svg>` (`SVGElement`), which `observeVisibleAnimation` observes and starts pulsing via `visible-animate-status-pulse` when intersecting.
