<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=377464c15cdd897068a0b975e0db917a8a79701b head=fbbd66a225765ef6b1e53fdc39bb448fce111de1 at=2026-12-29T00:54:06.585Z -->
# Review: 1627 Install a catalog mod from a studio:// link (anton-abyzov/persi#2156, round 6)
Verdict: ship · risk: low · 7 files · 0 findings (0 critical, 0 high, 0 medium, 0 low)
Reviewer context: fresh session (Gemini 4 Neon, `gemini-4-neon` on Antigravity reviewing Claude Fable 5.2), delta review since round 5
Reviewed commit: `fbbd66a225765ef6b1e53fdc39bb448fce111de1` (delta from `a579ee6908dd3a2419535831a24ef5ef8922206e`, 1 commit, 7 files, +170 -13)

## Summary

Reviewed `git diff a579ee6908dd3a2419535831a24ef5ef8922206e..fbbd66a225765ef6b1e53fdc39bb448fce111de1` from `/Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/specwithcode` without modifying any checkout. All three round 5 items (one low finding and two nits) are fixed, the new Escape and backdrop-click dismissal tests exercise the real Base UI `Dialog` `onOpenChange` handler, `docs/studio/mods.md:44` matches the behavior, the #2131 project-mod path is untouched, and the security model holds. GitHub CI on `fbbd66a225765ef6b1e53fdc39bb448fce111de1` is green: 37 passed, 10 skipped, 0 failed.

## Status of round 5 items and new tests

1. **Fixed (round 5 low): `discarded` with `removed: false` now uses state-neutral "was kept" copy (`apps/web/src/mods/modInstallLink.ts:81-91`).**
   - `modInstallView` returns `title: "${result.name} was kept"` and `text: "Its files were left in your mods folder. Check its status in Settings > Mods."` when `result.removed` is `false`.
   - **Copy accuracy across all cases:** True for `pending` (for example after `undecided` FIFO eviction or server restart), `approved` (approved in Settings while the notice was open), `disabled` (turned off in Settings while open), and `changed` (files edited or extra file added on disk). The `call failed` case no longer enters `case "discarded"` (it routes to `modDiscardFailedView`). One edge-case nit remains for `folder gone`: if a person manually deletes the folder on disk while the notice is open and then clicks **Decline**, `StudioMods.ts:893-894` returns `false`, so the toast says "was kept / left in your mods folder" even though the folder is already gone.
   - **Regression tests fail without the fix:** Yes. Both `apps/web/src/mods/modInstallLink.test.ts:55-63` (asserts `"pr-board was kept"`, the new text, and `assert.notMatch(..., /not installed|pending|does not run/u)`) and `apps/web/src/mods/ModInstallNotice.test.tsx:127-141` fail against `a579ee6908`, which returned `"was not installed"` and `"It stays pending and does not run."`.
   - **Docs match:** `docs/studio/mods.md:44` updated to "After **Decline** the notice closes and says whether the files were removed or kept."
   - **Added defects:** None.

2. **Fixed (round 5 nit): failed `discard` call no longer says "Nothing was saved" (`apps/web/src/mods/ModInstallNotice.tsx:136-152`, `apps/web/src/mods/modInstallLink.ts:102-108`).**
   - `onAnswer` now calls `install({ environmentId, input: { slug, sha256, discard: true } })` directly instead of routing through `ask`. A `Success` with `status === "discarded"` passes to `modInstallView`; `isAtomCommandInterrupted(result)` calls `show(null)` (closes with no toast); any other failure or non-`discarded` result shows `modDiscardFailedView(slug)` (`tone: "error"`, `title: "${name} could not be removed"`, `text: "This machine could not be asked to remove its files, so they are still in your mods folder. Check its status in Settings > Mods."`).
   - **Regression test fails without the fix:** Yes. `apps/web/src/mods/ModInstallNotice.test.tsx:143-159` returns `AsyncResult.failure(Cause.fail(new Error("The connection was lost.")))` for the `discard` call and asserts the new title and description; against `a579ee6908`, `ask` produced `title: "The mod was not installed"` and `description: "The connection was lost."`.
   - **Added defects:** None. `busy` is only read on `view.kind === "replace"` buttons (`ModInstallNotice.tsx:236,240`), `ModApprovalCard` disables its own Approve/Decline buttons via `sending !== null` (`ModApprovalCard.tsx:330,338`), `discarded.current = true` is set before `await` so closing mid-flight never sends a second discard, and `show` checks `open.current` so an answer arriving after unmount does not toast or call `onClose` again. Minor wording nit: when the machine is reached and fails inside `fs.remove` with `ModsError` (`StudioMods.ts:916`) or `EnvironmentAuthorizationError`, `ModInstallNotice.tsx:150` does not pass `squashAtomCommandFailure(result)` through and still says "This machine could not be asked to remove its files".

3. **Fixed (round 5 nit): error-channel write failure after `forgetApproval` now calls `watcher.notify` (`apps/server/src/mods/StudioMods.ts:838-841`).**
   - Added `Effect.tapError(() => approvalForgotten && shared === null ? watcher.notify : Effect.void)` to the `write` pipeline after `Effect.ensuring` (staging cleanup) and `Effect.mapError(proposalFailure)`.
   - **#2131 project-mod path unchanged:** Confirmed. `shared` is `null` if and only if `project === undefined` (`StudioMods.ts:634-635`), so project-mod writes always have `shared !== null` and evaluate to `Effect.void`.
   - **No harmful double notification:** Confirmed. `Effect.tapError` executes only when `write` exits via the error channel, short-circuiting `yield* write` at `StudioMods.ts:843` before lines 846 and 860. On the success channel `tapError` never runs. `ModsWatcher.notify` (`ModsWatcher.ts:86`) is an idempotent `SubscriptionRef` counter increment.
   - **Cannot swallow or alter the original error:** Confirmed. `ModsWatcher.notify` has signature `Effect.Effect<void>` (`E = never`, `R = never`, `ModsWatcher.ts:50,86`), so `Effect.tapError` cannot fail and preserves the original `ModsError` cause unchanged.
   - **Regression test fails without the fix:** Yes. `apps/server/src/mods/ModInstallLink.test.ts:1087-1127` replaces `ModsWatcher.layerSilent` with a counting watcher in `withMachine`, fails `fs.rename` on `.proposal-*` after `forgetApproval` removes the prior approval record, and asserts `failure.detail === "Could not write the mod's files."`, `notified === before + 1`, no leftover dot entries, and `machine.state.enter(0) === true`. Against `a579ee6908`, `notified` stayed at `before`.
   - **Added defects:** None.

4. **Verified (new tests): Escape and backdrop-click dismissals drive the real `Dialog` `onOpenChange` (`apps/web/src/mods/ModInstallNotice.test.tsx:59-71,161-188`).**
   - `ModInstallNotice.test.tsx:22-41` mocks only router, toast, server command descriptors, `useAtomCommand`, and `ModApprovalCard`. `../components/ui/dialog` (`apps/web/src/components/ui/dialog.tsx:17-106`, wrapping `@base-ui/react/dialog`) is unmocked, and `usePagePopup` (`apps/web/src/components/ui/pagePopups.ts:106`) passes props through unchanged outside `PagePopupsContext`.
   - `pressEscape` dispatches a bubbling `KeyboardEvent("keydown", { key: "Escape" })` on `document.activeElement ?? document.body`, and `clickBeside` dispatches `pointerdown`, `mousedown`, `pointerup`, `mouseup`, and `click` on `[data-slot="dialog-backdrop"]`. Both invoke Base UI's dismiss path into `ModInstallNotice.tsx:179-181` (`onOpenChange={(open) => { if (!open) close(); }}`), asserting one `discard` for `created: true` and zero discards for replaced folders (`saved: true`).

## New findings

None.

## Security model check

Unchanged from round 5 and intact at `fbbd66a225765ef6b1e53fdc39bb448fce111de1`: approval remains exact-hash and server-identified-person-only (`mods.approve`, `AuthSettingsWriteScope`, `OWNER_ONLY_RPC_METHODS`, `requirePerson`); `discardPending` (`apps/server/src/mods/StudioMods.ts:881-922`) cannot remove an approved or disabled mod, a project mod, a starter, a folder the link did not create, a symlink or extra-file folder, or anything outside `modsDir`.

## What could not be verified by reading

- Local builds, typechecks, and test suites on M5 (prohibited by owner limits; relied on GitHub CI on `fbbd66a225765ef6b1e53fdc39bb448fce111de1`, which passed 37 checks with 10 skipped and 0 failed).
- Running the new regression tests locally against `a579ee6908dd3a2419535831a24ef5ef8922206e` (confirmed by code tracing against both commits).
- Live interactive browser rendering of Escape and backdrop clicks on `ModInstallNotice`.

Nits: `apps/server/src/mods/StudioMods.ts:893-894` with `apps/web/src/mods/modInstallLink.ts:87-90` reports "was kept / left in your mods folder" if a person manually deleted the folder on disk before pressing Decline; `apps/web/src/mods/ModInstallNotice.tsx:148-151` discards `squashAtomCommandFailure(result)` on a failed `discard`, so a server-side `ModsError` from `fs.remove` still reads "This machine could not be asked to remove its files".
