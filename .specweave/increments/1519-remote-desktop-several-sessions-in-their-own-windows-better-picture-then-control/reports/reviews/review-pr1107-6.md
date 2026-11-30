# Review of SpecWithCode PR #1107, increment 1519, round 6
Verdict: fix first
Reviewer context: GPT-6.2-Sol on Codex, reviewing Claude Opus 5.5's fix.

Reviewed `f8a766efe4093870fc327def59fc2df795216460` against `de89fc402855d641463abb34235ff1b82bf6237a`. **Findings by severity:** 0 critical, 1 high. [PR #1107](https://github.com/anton-abyzov/specwithcode/pull/1107)

## [high] apps/web/src/components/screenShare/useScreenControlInput.ts:308 Control+Option+K silently reverses the saved capture setting in Characters

The disabled switch says Mac shortcuts stay on the viewing Mac while typing Characters. With the picture focused, Control+Option+K still calls the toggle, which writes the opposite value to `screenShare.sendMacShortcuts`. The switch remains disabled and looks the same. If capture was off, returning to Keys can now arm it and send Command+Tab to the remote Mac even though the user left capture off. If capture was on, returning to Keys leaves it off. The stateful jsdom probe reproduced both directions. Make the capture toggle leave the preference untouched in Characters and cover the chord followed by a return to Keys. [DOM chord](/Users/anton/.specwithcode/m4/scratch/2026-11-30-1519-workers/keys-text/apps/web/src/components/screenShare/useScreenControlInput.ts:308) · [Preference write](/Users/anton/.specwithcode/m4/scratch/2026-11-30-1519-workers/keys-text/apps/web/src/components/screenShare/ScreenViewerRun.tsx:296) · [Disabled switch](/Users/anton/.specwithcode/m4/scratch/2026-11-30-1519-workers/keys-text/apps/web/src/components/screenShare/ScreenViewer.tsx:385) · [Probe output](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-6/evidence/capture-probe.log)

## Confirmation

- The round 5 finding is fixed. Keys → Characters stopped the armed lease, sent a release for the held KeyQ, and dropped a late message from the old lease. A synthetic press with `code: "KeyQ", key: "a"` sent exactly one text record for `a`. Characters → Keys requested a fresh lease and armed it when the saved capture preference was on. [Lease guard](/Users/anton/.specwithcode/m4/scratch/2026-11-30-1519-workers/keys-text/apps/web/src/components/screenShare/useScreenControlInput.ts:248) · [Cleanup](/Users/anton/.specwithcode/m4/scratch/2026-11-30-1519-workers/keys-text/apps/web/src/components/screenShare/useScreenControlInput.ts:446) · [Regression test](/Users/anton/.specwithcode/m4/scratch/2026-11-30-1519-workers/keys-text/apps/web/src/components/screenShare/useScreenControlInput.test.tsx:96) · [Probe source](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-6/evidence/capture-probe.mjs)
- The native gate suite passed 224 of 224. The focused Vite+ suite passed 478 tests in 35 files with the mock capture helper. `git diff --check de89fc402 f8a766efe` passed. Keyboard events and capture messages in the probe were synthetic. [Native log](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-6/evidence/native.log) · [Focused test log](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1107-review-6/evidence/focused.log)

## Response (fixed in `96f2fea64`)

- **[high] Control+Option+K flips the saved capture setting in Characters mode:** fixed. The picture's Control+Option+K branch in `useScreenControlInput.ts` is still swallowed in Characters mode, but it no longer calls the toggle.
  - The switch button was already disabled in this mode.
  - The native toggle message cannot arrive, because no lease is taken.
  - Switching back to keys finds the setting the person left.
- **Test:** the hook test "keeps the capture off while keys go as characters" now sends Control+Option+K. It checks that `onToggleCapture` is never called and that nothing is sent. The test fails without the fix.
- **Checks:** focused tests 478, web typecheck clean, headless fixture 70.
