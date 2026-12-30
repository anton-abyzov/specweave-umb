# Review: 1606 Simpler machine Allow
Verdict: fix first
Reviewer context: fresh Codex session, OpenAI GPT-6.2-Sol, reviewing Claude Fable 5.2 work. PR #1207 at `e1c35843a5dfc585c0ea813bf794ebf6517ae81e`. The prior head `6046f385270acd68d087461dba1a62e383fc920f` is an ancestor. I reviewed the four changed files and checked the affected paths against `origin/main`.

## Round 1 dispositions

1. **Closed for automatic activation.** The requested-step containment check at `apps/web/src/components/settings/MachinesSettings.tsx:909` stops the automatic click. The regression test at `apps/web/src/components/settings/MachinesSettings.test.tsx:1248` leaves an enabled outgoing Add in the DOM and checks that neither a confirmation nor a grant call occurs. The keyboard focus path is a separate finding below.
2. **Still open on a failed expiry read.** The timer and visibility handler cover a successful refresh. A transient read failure can leave the past expiry on screen until another visibility change. The timer can also repeat every second under clock skew. See the two refresh findings below.
3. **Closed.** The test at `apps/web/src/components/settings/MachinesSettings.test.tsx:1198` holds the promise open across both presses, verifies one prompt and zero fleet reads or writes through the mocked route, then confirms and checks that the selected nondefault level reaches the single grant call. The same test checks that the ⋯ menu opens details without asking.
4. **Still open, low.** At `apps/web/src/components/settings/MachinesSettings.tsx:1263`, the translated toast title wraps the existing English failure body. AC-04 asks for the same body in both places. Translate application-authored messages at their source, for example `apps/web/src/components/settings/IncomingWorkerSetup.tsx:368`, and keep remote diagnostics intact. This can be a follow-up.
5. **Still open, low.** The inline alert at `apps/web/src/components/settings/IncomingWorkerSetup.tsx:443` and the error toast at `apps/web/src/components/settings/MachinesSettings.tsx:1263` can both announce the same failure. Keep both visible, let the toast announce it on the machine card, and retain the inline alert for the join card. The two live regions are present in source. Screen-reader speech was outside the verification.

## [high] apps/web/src/components/settings/MachinesSettings.tsx:897 The fallback puts the opposite grant under the next keyboard press

When the incoming step disappears, the effect searches the whole panel for an enabled action and focuses the outgoing Add button before the containment check. The next Enter activates the opposite direction and opens the year-long management-key confirmation at `apps/web/src/components/settings/MachinesSettings.tsx:1320`. The user still has to confirm explicitly. I ran the checked-out effect against a DOM with the incoming step absent and an enabled outgoing Add. Focus landed on Add, which remained idle until the focused button was activated. Focus the panel itself when the requested step is missing. Limit both action and focusable-control queries to the requested step. Extend the regression test to assert that the panel receives focus.

## [medium] apps/web/src/components/settings/useGrantExpiryRefresh.ts:44 A client clock ahead of the server can trigger a grant read every second

The server's clock governs active status at `apps/server/src/fleet/workGrantsSnapshot.ts:127` and `:150–172`. A browser on another machine can already see the timestamp as past while the server still returns an active grant. Every fresh response rearms the one-second timeout. A persistent offset can sustain reads for the full offset, including while the tab is hidden, subject to browser timer throttling. I mounted the actual hook with an active snapshot from a simulated server clock one minute behind the browser. Three successive fresh responses kept the same active end and triggered three reads. Unmount canceled the next timer. Track whether an end has already triggered a read and back off when that end remains active. Keep scheduling other future ends and make a visibility refresh share the same in-flight read. Add a hook-level test for repeated active responses and unmount.

## [medium] apps/web/src/components/settings/useGrantExpiryRefresh.ts:47 One failed read can leave the expired date on screen

`apps/web/src/studio/fleet.ts:715` uses `AsyncResult.value`, which returns the previous success on failure. If the expiry read fails while the connection remains up, the card still receives the old active snapshot. The timer has fired and the snapshot identity is unchanged, so the effect does not rearm while the page stays visible. I verified the previous-success behavior in the installed Effect implementation and traced the effect dependency. Pass the read status into the hook and arrange a bounded retry with backoff after a failed expiry read. Test an expiry read that fails once and then returns an expired grant without a visibility change.

## Verification

- All 54 tests passed across `MachinesSettings.test.tsx`, `useGrantExpiryRefresh.test.ts`, and `machineDirections.logic.test.ts`. The checked-in expiry tests exercise the timestamp helper. The separate React/DOM probe exercised the timer and unmount. I inspected the visibility listener's cleanup in source.
- Expiry and visibility reads can overlap a pending grant change. The change runs through a separate atom, and completion refreshes the grant snapshot at `apps/web/src/studio/fleet.ts:744` and `:749`. I found no write cancellation path. No live grant or access setting was changed.
- `git diff --check origin/main...e1c35843a` passed. The four round-two files are under 1,500 lines. PR checks were pending when sampled. Full checks and browser testing were outside this review.

Verdict: changes needed
