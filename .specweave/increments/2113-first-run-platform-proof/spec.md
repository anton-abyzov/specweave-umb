# Setup proof on real macOS, Windows and Linux, and first-run leftovers

## Problem

1297 shipped easy folder choice, the first-run frame and agent sign-in from the app in November 2026. It closed on what tests and merged code show. Three kinds of work were still wanted and are collected here: proof that needs a real machine or a real account, criteria the shipped code does not meet yet, and tests that were later removed. Until AC-01 and AC-02 pass, nobody has recorded that a person can finish a Claude or Persi sign-in from setup on each system.

## Scope

In: the criteria below, each with its 1297 number. Out: `HelpLink` (1298), the machine join flow (1296), new setup steps, and any change to how credentials are stored.

## Acceptance Criteria

- [ ] AC-01: Claude sign-in (1297 AC-50, AC-59). "Sign in with Claude" completes with a real account from the installed app on macOS, Windows and Linux, with no terminal. The app runs the CLI's own sign-in and never reads or stores its token. The row ends in Ready with the account and plan, or in a reason with Try again, and Cancel stops the process. Once a real sign-in has shown that the second part of a pasted code matches the `state` in the link, a pasted code whose second part differs is refused, with a test (open review item of pull request 241). The same button works in setup, Settings > Providers and Add Claude account. Anton accepts it by hand, because this is sign-in code.
- [ ] AC-02: Persi sign-in at first run (1297 AC-16). One real sign-in in the packaged app also links this machine and keeps an earlier deliberate off. Sign-in did not load, signed in but not linked, and a window that may not link each show their own text and action, with a test for each. The real run is recorded, and Anton accepts it by hand, because this is sign-in code.
- [ ] AC-03: Installed app on macOS, Windows and Linux (1297 AC-11, AC-19, AC-23, AC-27). A typed folder with no subfolders is added with Enter on macOS. On each system the setup window drags by its top strip, the dialog is clear of the window buttons at 840 by 620 with its footer visible, the system font is used with no missing-glyph box, and the folder dialog and a dropped folder work, with nothing added by the drop alone. Recent folders survive a full restart of the app. Screenshots are kept, and Anton accepts the look on each system (still owed since pull request 184). A system that was not checked is recorded as a limit.
- [ ] AC-04: Finding agents and layout per system (1297 AC-25, AC-26, AC-41, AC-47, AC-59). An installed CLI is found after a launch from the Dock, the Start menu and a Linux launcher. The folder panel, setup, Machines page, agent rows, sign-in states and the Providers pane pass in light and dark at desktop width and 390 px under each `data-platform` (`macos`, `windows`, `linux`): no horizontal scroll, no clipped text, and focus visible on every control. With Windows contrast themes, fields, rows, the selection, focus and primary buttons stay visible in the folder panel, setup and Machines page.
- [ ] AC-05: Sign-in state (1297 AC-53, AC-54, AC-55). After an app-started sign-in the row shows the new state within 3 seconds of the CLI finishing. A sign-in or sign-out outside the app shows within 10 seconds for Claude Code, Codex and Muse Code, including the same account again; the Muse Code sign-in file is confirmed on Windows. Every agent check retries once with a longer limit, then says "Could not check <agent>: no answer in <n> seconds" and keeps the last known state.
- [ ] AC-06: Phone card (1297 AC-28, AC-29, AC-30, AC-32, AC-33). Tests on main cover the account and store names, the waiting text, the phone and machine names, and the plain words on the phone-browser page and in first run, all in today's wording from 2086. The card has at most one primary button, the one the state needs: Sign in, Turn on or Try again. The QR preconditions name what to turn on and offer the button that does it. QR pairing is never the only or most prominent button in the phone area.
- [ ] AC-07: Words and platform module (1297 AC-21, AC-36, AC-57). No setup screen reads `navigator.platform`. In all nine languages "Authenticated" and "Not authenticated" become "Signed in" and "Not signed in", "Binary path" becomes "Command", pre-filled with the path that was found, and "Add provider" becomes "Add agent". Every sign-in button reads "Sign in with <account>", sentences and buttons say "agent", not "instance" or "provider", and a sign-in panel is never labelled "Install". The page title "Providers" stays. Every iPhone connection error names a next step.

## Approach

AC-05, AC-06 and AC-07 are normal code and test work and can start at once. AC-01 to AC-04 need machines and accounts: use the released build, one system at a time, and record the version with each result. Do AC-05 before AC-01, so the real sign-in also shows the timing.

Risk: AC-01 and AC-02 touch sign-in. They need a security review and Anton's manual acceptance. A stand-in CLI does not count for them.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 The leftovers of 1297 live in one follow-up, not one per system (reversible).
### Open
- none

## Tasks

### T-01 Agent sign-in state timing and retry for every agent
- AC: AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider] | Test: `cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider`

### T-02 Phone card tests and the QR row
- AC: AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/PhoneConnectSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/PhoneConnectSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/auth/PairingRouteSurface.tsx] | Test: `cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/PhoneConnectSettings.test.tsx`

### T-03 Words, platform module and iPhone errors
- AC: AC-07 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/onboarding/WelcomeWizard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings, repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.ts, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/TransportError.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCTransport/RelayClient.swift] | Test: `cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/i18n/i18n.test.ts && make -C apps/ios test-core`

### T-04 Persi sign-in at first run, with tests and one real run
- AC: AC-02 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/onboarding/SignInFirstStep.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/onboarding/SignInFirstStep.test.tsx, .specweave/increments/2113-first-run-platform-proof/reports/persi-sign-in.md] | Test: `test -s .specweave/increments/2113-first-run-platform-proof/reports/persi-sign-in.md && cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/onboarding/SignInFirstStep.test.tsx`

### T-05 Real Claude sign-in on macOS, Windows and Linux, then the pasted-code check
- AC: AC-01 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudeCliLogin.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudeCliLogin.test.ts, .specweave/increments/2113-first-run-platform-proof/reports/claude-sign-in.md] | Test: `test -s .specweave/increments/2113-first-run-platform-proof/reports/claude-sign-in.md && cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/ClaudeCliLogin.test.ts`

### T-06 Installed-app checks and screenshots on the three systems
- AC: AC-03, AC-04 | Files: [.specweave/increments/2113-first-run-platform-proof/reports/platform-evidence.md] | Test: `test -s .specweave/increments/2113-first-run-platform-proof/reports/platform-evidence.md`

### T-07 Verify and close 2113
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07 | Files: [.specweave/increments/2113-first-run-platform-proof/spec.md] | Test: `specweave verify 2113`
