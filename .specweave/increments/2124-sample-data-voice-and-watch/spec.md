# Sample data shows a full voice turn and reaches the Apple Watch

## Problem

App Review cannot reach a real computer: a phone signed in to an account is refused until its 6-character code is typed on that computer (`apps/server/src/fleet/ConnectDeviceTrust.ts`). So review happens in sample data, and sample data does not show three things the review notes describe:

- The voice turn in sample data hears a script after 0.3 seconds and "speaks" for 0.8 seconds. Its Live Activity is gone before a reviewer can go Home or lock the phone.
- "Talk to Persi" through Siri talks to the real model, which has no computer in review, not to the sample data on screen.
- The Apple Watch app gets its data from the phone's real model. With the phone in sample data the watch shows nothing. Watch sample data opens only with a launch argument.

App Review asked about the Live Activity and the complication on December 10, 2026. Comparison of the options: `.specweave/increments/2118-app-store-listing-lint/reports/review-packet/reviewer-path-A-vs-B.md` (option B, approved by the owner on December 29, 2026).

## Scope

In: the sample-data voice turn lasts long enough to see its Live Activity on the Lock Screen and ends by itself; Siri's voice shortcuts follow the sample data while it is open; the Apple Watch shows the phone's sample data while the phone is in sample data, marked as sample data; the review notes and listing text in `apps/ios/docs/app-store.md` are corrected to match.

Out: device approval and any authentication change; iPad support (not decided); the privacy manifest, account deletion, microphone permission text and policy pages; anything in App Store Connect; closing increment 2118.

## Acceptance Criteria

- [ ] AC-01: In sample data, a voice turn started from the microphone beside Persi listens for about 4 seconds, thinks, then speaks for a time that grows with the reply (between 5 and 12 seconds), and ends by itself. It never opens the real microphone and asks for no permission.
- [ ] AC-02: The sample turn's Live Activity carries a stale date, and the turn asks iOS for background time, so going Home or locking the phone does not leave a Live Activity that never ends.
- [ ] AC-03: While sample data is open, the App Shortcuts ("Talk to Persi", "Ask Persi") run their turn against the sample data. After Exit they use the real model again.
- [ ] AC-04: While the phone is in sample data, a paired Apple Watch lists the sample threads that need the user, can send a message and answer the sample approval, through the phone. After Exit the watch shows the real model's data again.
- [ ] AC-05: The watch shows a visible "Sample data" marker whenever the lists it shows come from sample data, and never otherwise. A watch app without the new field still decodes the snapshot.
- [ ] AC-06: The review notes in `apps/ios/docs/app-store.md` describe the review path as built (sample data first, the code screen, the Live Activity and Apple Watch steps), stay within 4000 characters, and `node scripts/app-store-listing.mjs --strict` passes.
- [ ] AC-07: Unit tests cover AC-01, AC-03, AC-04 and AC-05; the iPhone and Watch apps build; the sample turn and its Live Activity are run on a simulator and recorded as evidence.

## Approach

Sample data is a second `AppModel` created by `RootView` (`AppBootstrap.makeSampleModel`). The watch link and the App Shortcuts hold the model they were started with, so they never see it. The fix is one signal, "the model on screen changed", that `RootView` sends and the app layer follows.

1. `SWCFeatures`: `AppBootstrap.activeModelChanged` hook, called by `RootView` on entering and leaving sample data.
2. `App/AppLaunch.swift`: follows the hook; the App Shortcuts' model and the watch link switch with it.
3. `App/WatchLink.swift`: `use(model:)` rebuilds the bridge for the model on screen and sends everything again.
4. `SWCWatchCore/WatchWire.swift`, `SWCSync/WatchBridge.swift`, `Watch/HomeView.swift`: optional `sample` flag on the snapshot, set when the engine is the sample engine; the watch shows the marker.
5. `SWCFeatures/Support/VoiceTalk.swift`: sample listening and speaking times; `App/Intents/VoiceTurnActivity.swift`: stale date and background time for a sample turn.
6. `apps/ios/docs/app-store.md`: notes and listing text.

Rejected: a sample switch inside the Watch app (a real user could turn it on by accident, and it would not clear when the phone leaves sample data); using the real microphone in the sample turn (the notes say sample data reaches no computer and asks nothing).

Risks: iOS may still suspend the app before the turn ends when it is in the background; the stale date covers that case. Real-device behaviour of the Lock Screen and a paired watch can only be shown on a simulator here.

## Decisions

### Asked
- D-01 reviewer path A or B → B (user, December 29, 2026)
### Defaulted (change any before sw-do)
- D-02 the watch follows the phone's sample data instead of having its own switch → follows the phone (reversible)
- D-03 the sample turn stays off the real microphone → scripted (reversible)
- D-04 iPad wording stays out of the committed notes until the owner decides iPad → left out (reversible)
### Open
- iPad support in the next store version (owner)

## Tasks

### T-01 Follow the model on screen
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/AppBootstrap.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/RootView.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/AppLaunch.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/WatchLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests | Test: swift test --package-path apps/ios/SWCKit --filter SampleModel (in the checks copy)

### T-02 Sample data marker on the watch
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWatchCore/WatchWire.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/WatchBridge.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/HomeView.swift, repositories/anton-abyzov/specwithcode/apps/ios/Watch/FixtureLink.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests | Test: swift test --package-path apps/ios/SWCKit --filter Watch (in the checks copy)

### T-03 A sample voice turn long enough to see
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Support/VoiceTalk.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/Intents/VoiceTurnActivity.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests | Test: swift test --package-path apps/ios/SWCKit --filter SampleVoice (in the checks copy)

### T-04 Review notes and listing text
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/docs/app-store.md | Test: cd repositories/anton-abyzov/specwithcode && node scripts/app-store-listing.mjs --strict

### T-05 Build, run on simulators, review and merge
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/ios | Test: iPhone and Watch simulator builds exit 0; a recording of the sample turn with its Live Activity; PR checks green
