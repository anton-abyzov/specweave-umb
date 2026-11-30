<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=e41e9ee6d880d603ae71c200f00dfc22ba718a27 head=550adf447d166b7d4e23d2e1170acd23861e4820 at=2026-11-30T18:35:14.591Z -->
# Review: 1519 · SpecWithCode PR #1099 · round 5
Verdict: fix first

Reviewer context: fresh Codex review by GPT-6.2 Sol of Claude Opus 5.5's changes. Reviewed head `550adf447d166b7d4e23d2e1170acd23861e4820`, base `e41e9ee6d880d603ae71c200f00dfc22ba718a27`. 27 changed files. Two findings, one high and one medium.

## [high] apps/web/src/components/screenShare/screenControlInput.logic.ts:394 — Right Option is lost if Left Option ends the chord first

Start Option+Tab with both Option keys down, release Left Option, and press Tab again while still holding Right Option. The first chord clears both Options from the forwarded held set, but tracks only Left Option as the chord key. Ending the chord restores physical Command keys only. The next Tab sees no Option in the held set even though Chromium reports `altKey: true`, so the controlled Mac gets plain Tab. This drops a valid chord under D-17 and AC-39. Track the suppressed Option sides until they are physically released so an Option still held can drive the next chord.

Re-verified through the viewer logic and the tested host session, which passed exactly `MetaLeft:up` on the first release and `Tab:down, Tab:up` for the second press. Releasing Right Option first keeps the first chord active. A comparison with the round 4 export confirmed that the second Tab previously had a synthetic Command-down. The round 5 unit test covers the opening Tab and ends before either Option is released. [Host and viewer probe](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5/chord-followup-probe.log) · [Round comparison](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5/compare-prior-chord.log)

## [medium] native/screen-control/main.swift:703 — A queued keep can still displace a key-up at the release limit

The coalescing fix admits at most one keep, but the release threshold still counts it as an input slot. When 1,023 release-edge records and one keep are waiting, the next ordinary key-up is dropped. It fits when the keep is removed, so this is the one-slot boundary left by the fix. The host has already noted the key-up when it writes to the helper, so a dropped edge can leave the native key held until a helper-side release. This requires a saturated release queue. Exclude keeps from the release limit or replace the pending keep when a release needs its slot.

Re-verified by running the exact Swift enqueue function with a paused consumer. The original 1,024-keep case now coalesces to one, and both an ordinary key-up and the explicit release command queue. The boundary variant drops the incoming Option-up only with the keep present. [Swift queue probe](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5/queue-probe.log)

## Prior findings

| Finding | Round 5 disposition |
| --- | --- |
| Round 4: Option-up did not commit the switch with Command held | Fixed for either Command side. The synthetic Command-up precedes the physical Command-down at `apps/web/src/components/screenShare/screenControlInput.logic.ts:409`. The host releases restored Command at control end. The separate two-Option follow-on regression is above. |
| Round 4: holds over two minutes did not renew the helper | Fixed. The host sent 61 keeps over 122 simulated seconds while Shift stayed held, and focused tests verified no keeps with nothing held. At `native/screen-control/main.swift:471` a keep updates the watchdog and bypasses the push generation. The watchdog was checked by code inspection. |
| Round 4: named shortcut released Command already held by the viewer | Fixed for the reproduced case. Spotlight posts only the Space tap with Command on both edges at `native/screen-control/main.swift:519`. A lock between named presses releases only the key injected by the action. |
| Round 4: system app launched after a lock during path lookup | Fixed in the reproduced path. The fresh read at `native/screen-control/main.swift:571` stops dispatch after an injected lock during lookup. Running-app activation also reads the lock before unhide and activation. |
| PR #1098 round 5: paired Caps Lock edges generated two taps | Fixed for Windows and Linux. The real viewer hook forwards one tap through the host per paired event, while the macOS on and off edges each produce one tap and update letter flags. See `apps/web/src/components/screenShare/useScreenControlInput.ts:69` and `apps/web/src/components/screenShare/screenControlInput.logic.ts:331`. |
| PR #1098 round 5: keep lines filled release capacity | The original multi-keep case is fixed. The one-slot boundary remains above. |

[Adapted round 4 viewer and host probes](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5/review-probes.log) · [Adapted round 4 native probes](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5/native-probe.log) · [Adapted PR #1098 Caps Lock hook probe](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5/caps-probe.log)

## Scope and verification

- Reviewed `412782049..550adf447` first and then the full `e41e9ee6d...550adf447` slice. The merge base is exactly `e41e9ee6d`. Checked the merge against both parents for the keep and menu suppression paths. Both diffs passed `git diff --check`. All 27 changed files are below 1,500 lines. The largest is `apps/desktop/src/screenShare/screenShareSession.logic.ts` at 1,484. [Size check](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5/changed-file-line-counts.txt)
- The exact archive passed 357 focused desktop and web tests in 27 files, all 166 Swift gate checks, eight no-agent-path checks and all 57 headless Chromium fixture checks with Playwright Core 1.60.0. The fixture build emitted a chunk-size warning. [Focused tests](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5/focused.log) · [Swift gate](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5/swift.log) · [No agent path](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5/no-agent-path.log) · [Fixture receipt](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5/fixture/receipt.json) · [Build log](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5/fixture-build.log)
- Traced the independent control grant, locked capture and sealed action routing in the slice. The Swift probes stub event posting and AppKit. Live WindowServer delivery, Dock behavior and full-increment verification remain unobserved. No live screen-sharing session was started.

![Headless fixture showing the Keys bar and open apps](/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1099-review-5/fixture/control-apps-light.png)
