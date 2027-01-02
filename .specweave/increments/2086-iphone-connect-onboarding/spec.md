# Connect an iPhone to your computers: guided first run, several computers, clear names

## Problem

Someone who installs Persi on a fresh iPhone meets one screen that mixes a sales line, three sign-in buttons and "Pair with a link or QR code". Evidence, read from `main` at `70e6193a35` on December 27, 2026:

- **No guided start.** Nothing says Persi must first be on a computer, or how to get it there. Signed in with no computer yet, the phone waits for a tap on "Check again".
- **Several computers are never mentioned as the normal case.** One iPhone can already use many: every computer on the account, or, after one code, the other computers linked to that one. The first run ends in a chat as soon as one computer connects, so nobody sees the list or how to add the next.
- **Directions that cannot be followed.** The phone says "choose Pair a phone, then Use a private QR code instead"; no such button exists on the desktop, whose button is "Pair with a private QR code". The desktop says "choose Pair a machine, then Scan QR code"; a phone with sign-in shows "Pair with a link or QR code" instead.
- **Names that describe plumbing.** "Private QR code", "pairing link", "pairing code", "pair over your own network" and "Cannot use Connect?" all name one thing: a one-time code that lets a phone in without an account.
- **Too many steps on the desktop.** From "Add a device or machine": the fallback closes the dialog, scrolls to a row, whose button opens a second dialog, whose button makes the code.

## Scope

In: the iPhone first run, the screen that connects with a code, "add a computer", the machine list and machine page wording; the desktop's "Add a device or machine" dialog, phone card, code dialog and every place in Settings > Machines and first run that names the code or link; the same names on Android; user docs; all eight translations.

Out: how codes, sessions, scopes, device approval or accounts work (no auth change: same code, same five minutes, same single use, made only by a person's press); the relay; native iPad layout, reconnecting and reaching a computer on another network (2083); the machines card's screen sharing state (2081); an Android guided first run; the `persi pair` command and `/pair` addresses; Chrome and Telegram pairing, which are other features.

## Acceptance Criteria

- [ ] AC-01: A fresh iPhone opens on a welcome screen with one filled button, "Connect your computers", and says that one iPhone works with several computers. Sample data stays one tap away. The guide has three named steps (get Persi on a computer, connect, your computers), shows which step is current, and can go back. The filled button goes straight to connecting; "Persi isn't on my computer yet" opens step 1, which offers a link to send to the computer.
- [ ] AC-03: Step 2 offers the account first, as the way that brings every computer signed in to it, and the QR code second, as the way without an account. A build without sign-in offers only the QR code.
- [ ] AC-04: While signed in with no computer yet, the guide says what to do on the computer and checks by itself, at most every 8 seconds, only while that screen is visible and the app is in front, without flashing a busy state. The computer appears without a tap.
- [ ] AC-05: The first computer to connect opens step 3, not a chat: every computer with its state (connected, connecting, waiting for approval with its approval code, offline), "Add another computer", and a button to start. Computers that arrive later join the list by themselves, and approval codes show once, in the list, not also in the block above it. A later launch opens the app as before. Settings > Machines on the phone states how many computers this iPhone is connected to and ends with "Add another computer", which offers the same two ways.
- [ ] AC-07: On the desktop, the phone choice of "Add a device or machine" says the same phone can connect to other computers too, and "Show QR code" goes straight to a dialog that shows the QR code with its steps, with no second button when this computer already has an address a phone can reach. Without one, the dialog says what to turn on.
- [ ] AC-08: One set of names on iPhone, Android and desktop: "QR code" and "connection link" for the one-time credential, "approval code" for the six characters typed on a computer, "connect" for the act. No screen in scope says "private QR code", "pairing link" or "Cannot use Connect?", and each direction to another device names a control that exists there with that exact label.
- [ ] AC-09: The new phone screens hold at the largest accessibility text size, in light and dark, on the smallest supported iPhone, and with VoiceOver labels; motion respects Reduce Motion.
- [ ] AC-10: Nothing about credentials changes: same scopes, lifetime and single use; no code is made without a press; server, contracts and relay are untouched.

## Approach

**Names.** Keep Settings > Machines as the place. In sentences about connecting, say "computer", since that is what a new person has.

| Today | New |
| --- | --- |
| Pair with a private QR code, Use a private QR code instead | Show QR code (computer), Scan QR code (phone) |
| Pairing link, pairing code | Connection link, QR code |
| Pair a machine | Connect a computer |
| Pair again | Connect again |
| Cannot use Connect? Pair over your own network. | No account? Connect with a QR code. |
| Pairing expires | Direct connection expires |

"QR code" names what the person sees. It stays clear of the two codes people type: the approval code and the browser sign-in code. "Private" is dropped because the account way is private too.

**iPhone.** A `SetupGuide` value in `SWCFeatures/Pairing` holds the step and decides the next one from `AppModel` (pure and unit tested). `RootContent` shows the guide while there is no computer, or while a guide started in this launch has not been finished. Screens stay in `Pairing/`; `PairMachineView` keeps its engine call. `AddDeviceView` and `MachinesView` reuse the same two-way choice.

**Desktop.** `AddDeviceDialog` hands over with "open the code", so `PairPhoneSettings` opens its dialog and makes the code from that press. `PhoneSetupDialog` shows the code beside the numbered steps.

**Android.** Strings only.

**Order.** iPhone, then desktop, then Android strings and docs, then translations. One pull request, one commit per task.

**Rejected.** Making the phone's camera screen the first screen: it fails for someone with no Persi on a computer yet, and hides the account way. One code that carries all computers: needs a credential change.

**Risks.** 2083 edits iPhone connection text at the same time: keep edits in `MachineRecovery.swift` to the names. Checking by itself adds relay reads: bounded by AC-04.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Names: "QR code" and "connection link" (reversible wording). "Connection code" was dropped after the advisor pointed out that "code" already means the characters a person types.
- D-02 The account is offered first, the code second: the account reaches every computer from anywhere.
- D-03 Step 3 appears once, after the first connection, and is not stored; a restart skips it.
- D-04 The visible store address leaves the text, since `persi.dev/get` does not exist yet; the code keeps opening the working page.
- D-06 "Show QR code" makes the code in that press. Its five minutes start then, so the dialog offers a new one when it runs out. The press, scopes, lifetime and single use are as before, so this is a flow change, not an auth change.
- D-05 `persi pair` and `/pair` keep their names, so existing links and scripts work.
- D-07 AC-02 is now part of AC-01 and AC-06 part of AC-05, word for word, to stay within 8 criteria. No requirement was dropped.

### Open
- none

## Tasks

### T-01 iPhone: guided first run
- AC: AC-01, AC-03, AC-04, AC-05, AC-09 | Files: [apps/ios/SWCKit/Sources/SWCFeatures/Pairing, apps/ios/SWCKit/Sources/SWCFeatures/Connect/ConnectViews.swift, apps/ios/SWCKit/Sources/SWCFeatures/RootView.swift, apps/ios/SWCKit/Sources/SWCFeatures/Navigation/Router.swift, apps/ios/SWCKit/Sources/SWCSync/FixtureEngine.swift, apps/ios/SWCKit/Tests/SWCFeaturesTests, apps/ios/UITests] | Test: swift test --package-path apps/ios/SWCKit --filter SetupGuide

### T-02 iPhone: add another computer, machine list and names
- AC: AC-05, AC-08, AC-09 | Files: [apps/ios/SWCKit/Sources, apps/ios/SWCKit/Tests, apps/ios/UITests] | Test: swift test --package-path apps/ios/SWCKit --filter AddDevice

### T-03 Desktop: one press from "Add a device or machine" to the code
- AC: AC-07, AC-08, AC-10 | Files: [apps/web/src/components/settings, apps/web/src/components/account, apps/web/src/components/onboarding, apps/web/src/components/auth, apps/web/src/i18n] | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings apps/web/src/i18n

### T-04 Android strings and user docs
- AC: AC-08 | Files: [apps/android/app/src, docs/user, docs/library.json, apps/ios/README.md] | Test: cd apps/android && ./gradlew test

### T-05 Walk both flows again, review, merge
- AC: AC-01, AC-03, AC-04, AC-05, AC-07, AC-09, AC-10 | Files: [.specweave/increments/2086-iphone-connect-onboarding/reports] | Test: apps/ios/Tools/sim.sh test -only-testing:SpecWithCodeUITests/PairingUITests
