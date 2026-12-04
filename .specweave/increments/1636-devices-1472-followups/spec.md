# Device setup steps, phrases, layout and release moved out of 1472

## Problem

Increment 1472 declared more acceptance criteria than the 8-AC closure cap allows, so on December 4, 2026 (Board triage, owner's direction that over-strict criteria should be resolved, not left open) the criteria it could not prove at close moved here. Their code merged in specwithcode PRs 1052 and 1063; the last GPT-6.2 Sol round on PR 1063 (November 28, 2026) said fix first with fixes in `4d10ca83d` and no later round, so they need a fresh review on current main.

## Scope

In: the 9 criteria below, moved from [1472](../1472-integrations-guided-mcp-add-device-setup-steps-phrases-and-release/spec.md). Out: 1472's own kept criteria (closed there).

## Acceptance Criteria

- [ ] AC-01: Each code shows one step from the table under Approach: a title, one sentence, the in-app path where one exists, one primary action and "Check again", which always runs a fresh check. The iOS line never says "Xcode is installed" unless Xcode.app was found and its `simctl` answered. (was 1472 AC-25)
- [ ] AC-02: An action runs on the machine being set up. From another machine the label names it ("Open App Store on M5"). Where that machine cannot open a window, or the sign-in lacks the right, the step reads "Do this on M5" with a Copy link button in place of the action. "Choose SDK folder" from another machine uses the app's folder browser for that machine. (was 1472 AC-26)
- [ ] AC-03: The server opens only a fixed list of named targets; the client never sends a URL or path to open. (was 1472 AC-27)
- [ ] AC-04: "Choose SDK folder" saves the folder for that machine in SpecWithCode settings and the Android check uses it. No shell profile is edited. (was 1472 AC-28)
- [ ] AC-05: Raw tool output shows only under "Details" for that platform. (was 1472 AC-29)
- [ ] AC-06: "Agent device access" keeps today's switch rules in the settings tab and the setup wizard. Beside it: "Turn on Device hub first" when the hub is off; "Turning this on installs its tools" in place of "Not installed" when its tools are missing. When no simulator is ready, a line under the row says agents cannot use a device until one is set up. With Device hub off, the simulator steps are replaced by one line, "Turn on Device hub to set up simulators.", and the remaining rows stay. (was 1472 AC-30)
- [ ] AC-07: A headless check at 360, 390, 560, 728, 1100 and 1600 px, light and dark, in English, German and Russian, reports: no element wider than its container, no clipped label, no text under 12 px, text contrast of at least 4.5 to 1, buttons and links in rows at least 32 px tall, and every control reachable and operable by keyboard. Disabled controls are exempt from the contrast and reach checks, must carry the real disabled state so Enter and Space do nothing, and are the only exemption. The same check asserts the AC-09 height budget. (was 1472 AC-31)
- [ ] AC-08: All new copy has phrases in every shipped locale. (was 1472 AC-32)
- [ ] AC-09: Released through `scripts/release/request-release.sh`; the released build shows the tabs, the add of one catalog entry and one device step on M5. (was 1472 AC-34)

## Approach

Re-run each criterion's original check from 1472 on current main, fix what fails, then one cross-family review (Gemini 4 Neon, GPT-6.2 Sol fallback) before closing.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Planned, not active: nobody is working it yet.
### Open
- none

## Tasks

### T-01 Re-prove the delivered criteria on current main
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08, AC-09 | Files: .specweave/increments/1636-devices-1472-followups/reports/ | Test: each criterion's check from 1472 passes on current main (code through `specweave-studio checks run`, reports by reading them against their public links)
