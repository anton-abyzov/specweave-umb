# Review: 1519 · SpecWithCode PR #1099 · round 5
Verdict: fix first

Reviewer context: fresh Codex review by GPT-6.2 Sol of Claude Opus 5.5's changes. Reviewed head `9f66bb29d1c74ef4757ade747d6bb4aa6cfbe336`, base `c8231fddeedf4b7be27602834c66c399c3e4139a`. 27 changed files. Two findings, one high and one low. This report supersedes the round 5 record at `550adf447`.

## [high] apps/web/src/components/screenShare/screenControlInput.logic.ts:394 — Right Option is lost if Left Option ends the chord first

Start Option+Tab with both Option keys down, release Left Option, then press Tab or another key with Right Option still held. The first chord tracks only Left Option and clears both Options from the forwarded held set (`screenControlInput.logic.ts:385–395`). Ending the chord restores only physical Command keys (`screenControlInput.logic.ts:404–411`). Reconciliation does not restore a held modifier that is missing from the set (`screenControlInput.logic.ts:490–495`). The next Tab reaches the host as plain Tab, and other keys lose the Option modifier until the user releases and presses Right Option again. The eventual Right Option-up is discarded at `screenControlInput.logic.ts:418` because its forwarded state is already up.

Re-verified through real viewer logic and the test host session with a simulated input sample carrying `altKey: true`. The helper transport received exactly `MetaLeft:up` when Left Option was released, then bare Tab and bare KeyA edges while Right Option remained held. The probe confirmed that Right Option-up sends nothing further and leaves no key held. Releasing Right Option first keeps the initial chord active. The round 4 export sent synthetic Command-down on the second Tab. The current unit test ends after the opening Tab at `screenControlInput.logic.test.ts:249`. This is high under D-17 because the host receives changed keyboard input after the chord, with the loss extending beyond the app switcher. [Host and viewer probe](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5-merge/chord-followup-probe.log) · [Round comparison](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5-merge/compare-prior-chord.log)

Track the suppressed Option sides through their physical releases. To verify the fix, hold both Options and press Tab, release Left Option and press Tab again while Right Option stays held, then release Right Option. Both Tabs should go under Command alone, Right Option-up should end the second chord, and blur at any stage should clear the held keys.

## [low] native/screen-control/main.swift:703 — A pending keep can displace one key-up at the release limit

Round 5 limits the pending keep count to one at `native/screen-control/main.swift:684`. The older release threshold at `:703` counts all queued lines, including keeps and other command types. With 1,023 release-edge lines and one keep pending, the next ordinary key-up drops. The host notes the edge before writing it to the helper at `apps/desktop/src/screenShare/screenShareSession.logic.ts:1304`, so a key held by the helper can remain down until a later release, helper exit, or its 120-second command-silence watchdog. The keep costs one slot at saturation.

Re-verified with the exact Swift enqueue function and a paused consumer. Repeating 1,024 keeps yields one queued keep, and an ordinary key-up and an explicit release both fit. At a depth of 1,024 including the keep, the incoming Option-up was absent. With the keep removed, that same Option-up occupied slot 1,024. [Queue source](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5-merge/queue-probe.swift) · [Queue counts](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5-merge/queue-probe.log)

## Merge verification

- The 17-file delta from `550adf447` to `9f66bb29d` has identical added and removed lines to #1100 relative to `c1c636001`. The actual second parent and retargeted merge base are `c8231fdde`, whose tree has those same #1100 edits relative to `e41e9ee6d`. Comparing the new PR patch against that base produced identical added and removed lines across all 27 paths as the previously reviewed PR patch. [Merge verification](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5-merge/merge-verification.log)
- In `apps/desktop/src/screenShare/screenShareSession.logic.ts:792`, the initial banner now uses the shared banner builder. The unlinked stand-in label is conditional at `:1125). The independent control start at `:1223` and held-input keep at `:1307` remain in place.
- In `apps/web/src/components/screenShare/ScreenViewerRun.tsx:171`, the viewer-name result writes to the per-view measurement. It does not change the request-time shortcut suppression at `:253` or the input gating at `:275`.
- In `packages/contracts/src/screenShare.ts:553` and `:985`, the stand-in marker and announce result are optional fields. The named action records at `:126`, `:133` and `:135` remain intact.

## Prior findings

| Finding | Disposition at the merged head |
| --- | --- |
| Round 4: Option-up did not commit the switch with Command held | Fixed for either Command side at `apps/web/src/components/screenShare/screenControlInput.logic.ts:409`. The mocked helper confirmed the right-side handover clears Command before restoring it, and the host releases restored Command at control end. Shift+Option+Tab and blur were covered by the viewer probe. The two-Option follow-on regression is above. |
| Round 4: holds over two minutes did not renew the helper | Fixed. The host sent 61 keeps over 122 simulated seconds while Shift stayed held and sends none with nothing held. `native/screen-control/main.swift:471` renews the watchdog, and `:486` takes the keep path without bumping the push generation. The watchdog wiring was inspected. |
| Round 4: a named shortcut released a key held by the viewer | Fixed for the reproduced case at `native/screen-control/main.swift:519`. The stubbed native probe covered held Command, held Shift and a lock between named presses. |
| Round 4: an app launched after a lock during path lookup | Fixed for the reproduced case. The fresh read at `native/screen-control/main.swift:571` blocks dispatch when the lock changes during lookup. Running-app activation also reads the lock before unhide and activation. |
| PR #1098 round 5: paired Caps Lock edges generated two taps | Fixed for Win32 and Linux at `apps/web/src/components/screenShare/useScreenControlInput.ts:69` and `apps/web/src/components/screenShare/screenControlInput.logic.ts:331`. The real hook and test host sent one tap per paired event, and both macOS toggle edges updated the letter flags. |
| PR #1098 round 5: keeps filled the release queue | Fixed for the original multi-keep case. The one-slot boundary is above. |

[Viewer and host probes](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5-merge/review-probes.log) · [Native probes](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5-merge/native-probe.log) · [Caps Lock hook probe](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5-merge/caps-probe.log)

## Checks

- The original round 4 delta and full slice were read at `550adf447`, then the merge delta and retargeted slice were checked at `9f66bb29d`. Git found no whitespace errors. All 27 changed files are below 1,500 lines. The largest is `apps/desktop/src/screenShare/screenShareSession.logic.ts` at 1,488. [Line counts](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5-merge/retargeted-line-counts.txt)
- The exact archive passed 363 desktop and web screen-share tests, 96 focused server tests including the no-agent-path suite, 166 Swift gate checks, and 57 headless fixture checks using Playwright Core 1.60.0. Vite emitted a chunk-size warning. [Desktop and web](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5-merge/focused.log) · [Server](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5-merge/server-focused.log) · [Swift](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5-merge/swift.log) · [Fixture receipt](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5-merge/fixture/receipt.json) · [Build log](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5-merge/fixture-build.log)
- Swift probes stubbed event posting and AppKit. Live WindowServer delivery, Dock behavior and full-increment verification remain unobserved. No live screen-sharing session was started.

![Headless fixture showing the Keys bar and open apps](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5-merge/fixture/control-apps-light.png)

## Response (fixes `bd7b97638` and `8ccd6afb6`, November 30, 2026)

1. High (Right Option lost when Left Option ends the chord first): fixed. At chord entry the other Option, if held, is remembered; during the chord its key-down and key-up are tracked; a browser flag showing no Option clears it. At the chord's end Command goes up (picks the app), then that Option goes down again. A following Tab starts a new Option+Tab under Command alone, and Right Option-up ends it. Tests cover both the next ordinary key under Right Option and the second chord.
2. Low (a waiting keep displaces a key-up at the release limit): fixed. A waiting keep line no longer counts toward the input or release limit.

Checks: Swift gate 166 of 166, desktop and web screen-share 364 of 364, typechecks with no errors in changed files, headless fixture 57 of 57 (`/Users/anton/.specwithcode/m4/scratch/2026-11-30-screen-v112/fixture-apps-10/receipt.json`).
