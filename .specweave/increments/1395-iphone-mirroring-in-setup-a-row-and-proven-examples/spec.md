# iPhone Mirroring in setup: a row and proven examples

Child of 1387. It takes over 1387's AC-21 to AC-23. It starts with a spike that can end it.

## Problem

Agents can already reach apps on an iPhone through macOS's iPhone Mirroring window with the `computer_*` tools, and nothing in the product says so. Anton asked for an optional step with two or three practical examples, such as setting up an Instagram profile or publishing a video, "keeping to the rule that posts need the owner's yes".

It is not reliable today. `computer_click` often does nothing on the Mirroring window, typing works only with the pointer inside it, and only Latin text gets through (project memory, November 2026). The tools are built on `osascript` (`repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse/MacComputerUse.ts`), and no iPhone Mirroring code exists in `apps/`. Showing examples that do not work would be worse than showing nothing.

## Scope

In: making `computer_*` work on the Mirroring window, proving each example with a recorded run, and then one optional row in the Access step of first-run setup that shows only what was proven.

Out: any promise that every iPhone app works. A product-wide rule that agents stop before publishing (D-01). Android. Anything on the phone itself.

## Acceptance Criteria

### Proof first

- [ ] AC-01: Agents can drive the Mirroring window. On M4 with a paired iPhone, from a normal thread and with only the product's tools: `computer_click` lands on a named control 20 times out of 20, `computer_type` types Latin text into a focused field, and `computer_scroll` scrolls a list. The check is a script, `scripts/computer-use/iphone-mirroring-check.mjs`, that runs those steps and writes its log to `reports/iphone/`. It needs a phone, so no CI can run it. It is run by hand from a Claude thread's shell on M4 (the script needs the address the app gives Claude threads) right after any release that changes `apps/desktop/src/computerUse/`, before a row, an example or a later change builds on it, and `docs/user/computer-use.md` names the macOS and iOS versions it last passed on. Amended November 18, 2026 (D-04): the first wording said "before any release", which cannot be met, because the `computer_*` tools run inside the installed desktop app.
- [ ] AC-02: The kill rule. If AC-01 cannot be met, no row ships. The increment closes with `reports/iphone/` as its result and one paragraph in `docs/user/computer-use.md` saying what works (agents can look at the phone's screen) and what does not.
- [ ] AC-03: Only proven examples ship. Each example has one recorded run on M4 with a real iPhone and only the product's `computer_*` tools, saved in `reports/iphone/`. An example without a passing run is cut. With none left, AC-02 applies. The candidates:
  - "Set up my Instagram profile: bio, link and photo. Show me before you save."
  - "Post the newest video in Photos as a Reel with this caption. Stop before Share and ask me."
  - "Walk through my app on the phone and screenshot each screen."

  Every example that would publish, send or save on an account ends by telling the agent to stop before the last button, and its recording shows the agent stopping. The runs need Anton's iPhone and an Instagram account he picks, and Share is his press.

### The row

- [ ] AC-04: "Your iPhone" is one more row in 1387's Access list, after Mac apps. `accessRows` returns it when Mac apps is shown and the machine's `iphoneMirroring` input is `present` (1387 AC-08). This increment supplies that input: the desktop main process checks that `/System/Applications/iPhone Mirroring.app` exists and hands the answer over the desktop bridge. A failed check is `unknown`, which hides the row. It is optional and has no grant of its own.
- [ ] AC-05: The row says: "Agents can work in apps on your iPhone through iPhone Mirroring." It reads "Needs Mac apps first" or "Ready to try". Opened, it shows "Open iPhone Mirroring", three steps (open iPhone Mirroring and enter the phone's passcode once; allow Mac apps above; ask an agent, and approve the access card for iPhone Mirroring the first time), the proven examples under "Tried with", and the limits. The limits are taken from Apple's iPhone Mirroring support page on the day of the build, with a link to it, plus the two this product adds: Latin text only, and it pauses when you pick the phone up.
- [ ] AC-06: The row never says the app asks before posting. It says: "Tell the agent where to stop. These examples do." (D-01). Amended December 20, 2026 (D-07): with the one example that ships, the sentence is "Tell the agent where to stop, for example \"stop before Share and ask me\"."
- [ ] AC-07: "Open iPhone Mirroring" is a new desktop call. It opens that one app and nothing else, and has an entry in `apps/desktop/src/ipc/channels.ts`. Tests cover the row's states and that the call takes no argument.

### Gate, review, shipping

Gate, AC-08 until December 20, 2026: no code before Anton accepts. The gate is the line "Accepted by Anton on <date>" in 1387's spec, with D-01 answered here. Met on November 18, 2026 and proven by T-01. It moved out of the list because the close gate counts at most 8 acceptance criteria, product outcomes only, and this one is a process step.

- [ ] AC-09: The row's strings go through `t` or `tx` with entries in de, es, fr, ja, ko, pt, ru and zh. `docs/user/computer-use.md` gains an iPhone section. CHANGELOG Unreleased has the entry. Muse Wonder Full 1.0 at Extra High reviews each PR at its head. Each PR is green, merged and released. Amended December 20, 2026 (D-08): the reviewer is the project's current one, Gemini 4 Neon.

## Approach

1. T-02: fix clicking, typing and scrolling on the Mirroring window, and write the check script.
2. T-03: run and record each example with Anton's phone. Cut what fails.
3. T-04: the row, only with what passed. It lands after 1387's PR B, which owns the Access list and `accessRows`.

Rejected: shipping the row first and the proof later. Round 2 of the review pointed out that the row's state with no proven example was undefined, and a row that promises what does not work costs trust. Rejected: its own stage in setup. It is one optional row.

Risks: iPhone Mirroring is Apple's, and its window may resist synthetic input. Then AC-02 applies. The runs need Anton's time and phone.

## Decisions

### Asked
- D-01, for Anton: posting. Recommended **A. The examples tell the agent to stop before the last button, and the row does not claim the app enforces it.** B. Add a product rule that every agent stops and asks before publishing, sending, buying or deleting through the browser or the computer. B changes every agent's behaviour for every user, so it deserves its own increment. **Decided November 18, 2026: A.**
- D-05, answered by Anton on December 19, 2026: which examples to prove. Asked on a decision card: "iPhone row in setup (1395): which examples should I prove on your phone? 0 of 3 are proven, and the row stays hidden until one passes." He chose **"App walk-through only"**, whose text on the card was: "I run example 3 on the App Store app (tabs and scrolling, nothing personal), cut the two Instagram examples, and ship the row with that one." So examples 1 (Instagram profile) and 2 (a Reel) are cut by his choice, not by a failed run, and example 3 runs on the App Store app. The row ships with that one example if its run passes; if it fails, AC-03 leaves none and AC-02 applies.

### Defaulted (change any before sw-do)
- D-02: No row without at least one proven example.
- D-03: The limits come from Apple's page with a link, not from memory.
- D-04 (November 18, 2026): the input change is merged and released before the phone run. The `computer_*` tools run inside the installed desktop app, every release before 1.1.0 goes to every machine at once, and a hand-built desktop app next to the live one would prove a build nobody ships. What makes that safe: only actions on the iPhone Mirroring window take the new path, a test pins every other action to its old steps, no row or example ships before the run passes, and the final review round is asked whether shipping first is safe for every user.
  - The run proves itself. `check.log` names the installed app version, macOS, iOS and the load average at start and end, and the run first shows that the installed app has the Mirroring path. Without that the run is invalid.
  - Invalid, not failed: Mirroring not connected and showing the phone at the start, another thread using `computer_*` or a person using the mouse or keyboard during the run, or a failed run that started with a one-minute load average above 48 (three times the M4's 16 cores). An invalid run is repeated and never triggers AC-02. A passing run counts at any load.
  - Also invalid (found November 18, 2026, during the store upload on 1.0.357): another app's always-on-top window lies over the Mirroring window. Wispr Flow's "Status" window (layer 1000, 512 by 614 points in the middle of the main display, drawn as a small pill) made every `computer_click` and `computer_scroll` inside its frame fail with "internal server error", and `computer_key` `return` did nothing in a native menu and a file dialog. Before the run, list the on-screen windows above layer 0 that overlap the Mirroring window, name them in `check.log`, and ask Anton to quit those apps or move Mirroring clear of them. The thread running the check does this by hand; T-05's PR adds the same guard to the script (INVALID, naming the app) with the two low script follow-ups from review round 6. The cause is in `computerUseSteps.ts` `windowAtPoint`: the topmost window with any alpha is the click's target at any layer, so a see-through overlay hides the Mirroring window from the new path. Changing that is outside this increment and is logged as an open product gap: it touches `apps/desktop/src/computerUse/`, so by AC-01 it would mean another phone run.
  - A valid run under 20 of 20 gets one fix PR and one more run on the release that holds it. If that fails too, the input change is reverted in the next release and AC-02 applies.
- D-06 (December 20, 2026): what the one fix PR holds. The valid failure is `reports/iphone/run-1.3.13-4` (December 19, 2026, app 1.3.13, macOS 27.3: FAIL 2 of 8, first failure the typed sample "QHBR", clicks never attempted because Clock did not open). The November 19 pass was on macOS 27.2. By D-04 this failure gets one fix PR and one more run on the release that holds it. The PR has three parts, each from a measured cause (`reports/iphone/rehearsals-1.3.13/`):
  - The Mac's correction bubble. After typed text that macOS wants to correct, iPhone Mirroring opens a small window of its own over the phone window, 325 to 390 ms after the typing ends. The app then took that window for the phone and lost the following keys and clicks. The fix skips Mirroring windows under 100 points in width or height when it picks the phone window, and closes a bubble before the next action with one Escape sent to the iPhone Mirroring process only, after checking in the same process that Mirroring is in front and the window is still the bubble. In 8 rehearsals every bubble seen was closed by one such Escape, and the typed text stayed. A click, scroll or drag aimed at the bubble itself is refused once the bubble was asked to close, so the phone under it is never tapped. At most 2 Escapes per closing; the 1.5 s allowed for the second one runs from the first read that shows the bubble, so a slow first read still closes it.
  - Dropped key presses. `cmd+1` (Home) and `cmd+3` (Spotlight) were posted with no time between key down and key up, and Mirroring dropped about 11 of 47 inside the check script (2 passes in 5 rehearsals). With the main key held 30 ms: 0 of 27 dropped, 3 passes in 3. The fix holds every single key press on the Mirroring path for 30 ms.
  - A false FAIL in the check script. After a dropped key the phone showed its home screen, text recognition read the home widgets differently on each reading, and `showsNoSpotlight` took that for new text and scored the sample "not shown as typed" instead of opening Spotlight again (4 times in 5 rehearsals without the hold). The script gains a second, picture-based home screen test: the reading after typing is compared with a picture of the home screen that an earlier try proved (a search opened from it and the typed text was read in that field), on a 48 by 72 greyscale grid, with a bound of 1.5 of 255 on average and 2% of cells (measured: the home screen stays within 0.9 and 1.0% of its last sighting, every other screen is at least 3.0 and 3.8% away). Rule: it may only turn a FAIL into a retry or an UNSURE, never into a PASS. A PASS still needs the typed text read in the field. The script's samples, waits and pass counts stay. Its key presses stay on a clean path; on the retry branch only, one confirming `cmd+1` is added.
  - Known limits of that test, accepted: before the first proof (the first sample) the picture test is off and the text decides alone, so a dropped key there can still give the false FAIL; with the hold no key was dropped in 132 held presses over 6 rehearsals. A wrong reference picture takes four lost keys in a row to plant and two more to hide a failure. Two comments in the script overstate this ("matches no later screen"); they are corrected in T-05's script PR.
  - What merged: PR 1935 at head `369d9e2d6e`. Six review rounds by Gemini 4 Neon (ship on the last three), and two independent reads of the diff by this thread, each finding checked by a second reader; their findings led to the bubble refusal, the budget start and the proven picture. None is open above low.
  - Rehearsals are not AC-01 runs. They ran the unmodified script against installed 1.3.13 with an outside helper standing in for the fix, to learn the cause before spending the one run. The one run that counts is the script from `origin/main` against the installed release that holds the fix. The PR's own script was rehearsed the same way from its head (`reports/iphone/rehearsals-1.3.13/README.md`).
  - Run conditions added for that run, all found in the rehearsals: the iPhone Mirroring window is about 341 by 519 points (View > Zoom In twice from the default 249 by 385; at the default size text recognition and the Clock tab check fail), the phone starts on its home screen, and Clock was last left on a tab other than Alarms scrolled.
  - Before the counted run on the fix release (written before the run, so a later call cannot read as a second run): no `computer_click`, `computer_type`, `computer_key` or `computer_scroll` reaches iPhone Mirroring on that release before the script starts. Allowed: reading the installed version, the window list and iPhone Mirroring's notice text; setting the window size and Home through iPhone Mirroring's own View menu with System Events; reading the iOS version without the product's input tools. The counted run is the first start of the script on that release that ends PASS or FAIL; an INVALID run is repeated as D-04 says.
  - Known and outside AC-01: multi-word typed text is rewritten by the Mac before it reaches the phone ("teh cat" arrived as "The cat", "i am hbdt now" as "Iamm hbdt now"); single words arrive as typed. Logged as an open product gap. Example 3 types nothing but an app name.
- D-07 (December 20, 2026): the row's stop sentence. Only the walk-through example ships (D-05), and it has no stop in it, so "These examples do." would be untrue. The row says: "Tell the agent where to stop, for example \"stop before Share and ask me\"." It still never says the app asks before posting (D-01), and the docs keep their paragraph that this is an instruction to the agent, not a stop the app enforces.
- D-08 (December 20, 2026): the reviewer. The spec named Muse Wonder Full 1.0 in November. The project's reviewer order has since changed to Gemini 4 Neon (on Copilot, then on Antigravity), and all six rounds on PR 1935 were by Gemini 4 Neon. The Review section and AC-09 now name it.

### Open
- none

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

Round 2 on 1387 raised the ordering blocker this spec fixes. It and the answer are in 1387's `reports/reviews/`.

## Tasks

### T-01 Acceptance: 1387 is accepted and D-01 is answered
- AC: AC-08 | Files: none | Test: grep -q "Accepted by Anton on" .specweave/increments/1387-first-run-setup-rethought-one-working-agent-models-by-role-chrome-and-mac-access-machines-and-phone/spec.md

### T-02 `computer_*` works on the iPhone Mirroring window, with a check script
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse/MacComputerUse.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse/computerUseSteps.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse/computerUseSteps.test.ts, repositories/anton-abyzov/specwithcode/scripts/computer-use/iphone-mirroring-check.mjs, repositories/anton-abyzov/specwithcode/scripts/computer-use/iphone-mirroring-check.test.mjs, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/computer/tools.ts | Test: grep -q "20 of 20" .specweave/increments/1395-iphone-mirroring-in-setup-a-row-and-proven-examples/reports/iphone/check.log && cd repositories/anton-abyzov/specwithcode/apps/desktop && node ../../node_modules/vite-plus/bin/vp test run src/computerUse

### T-03 Run and record each example with Anton's phone, and cut the ones that fail
- AC: AC-03 | Files: none | Test: grep -Eq "^Proven: [1-3]" .specweave/increments/1395-iphone-mirroring-in-setup-a-row-and-proven-examples/reports/iphone/examples.md

### T-04 The "Your iPhone" row, with only what passed
- AC: AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/onboarding/IPhoneRow.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/onboarding/IPhoneRow.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/onboarding/accessRows.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/onboarding/accessRows.logic.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/ipc.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/channels.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/computerUse.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/onboarding/IPhoneRow.test.tsx src/onboarding/accessRows.logic.test.ts

### T-05 Translations, docs, changelog, review, ship, verify and close
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/en.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/zh.ts, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/scripts/computer-use/iphone-mirroring-check.mjs, repositories/anton-abyzov/specwithcode/scripts/computer-use/iphone-mirroring-check.test.mjs | Test: specweave verify 1395-iphone-mirroring-in-setup-a-row-and-proven-examples
