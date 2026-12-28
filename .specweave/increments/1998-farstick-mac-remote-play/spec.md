# NoCouch (first called Farstick): a Mac remote-play app based on chiaki-ng

> December 23, 2026: Anton asked to publish the app as it is, without a PS5 test, under a catchier repository name. It is now NoCouch, `anton-abyzov/nocouch`. "Farstick" below means the same app before the rename.

## Problem

Anton streams a PS5 (GTA) to a Mac through chiaki-ng 1.10.1 (Qt). Setup from scratch is hard and several controls are hard or impossible to reach from a Mac:

- Default right-stick and L3/R3 keys need keys that a Mac keyboard lacks (upstream issue #889), and quick taps get lost (measured on M5: holds of 120-150 ms work).
- There is no clickable controller on the Mac. L3 and R3 cannot be clicked at all.
- The Qt app keeps retrying a busy console: about 2,250 repeated "Remote is already in use" lines in one session log on M5, and it spins the CPU while its window is hidden (issue #974).
- Upstream now has an official native beta, `chiaki-ng/chiaki-ng-swift` (AGPL). It fixes the window and video base, but on the Mac it has no on-screen pad (its pad is iOS only), its keyboard starts in "type on console" mode, its default keys are scattered, it cannot import a chiaki-ng pairing, and its source build fails on a clean Mac (see AC-01).

## Scope

In: a private repository `anton-abyzov/farstick`, derived from chiaki-ng-swift with full history, its own identity beside chiaki-ng, a clickable Mac controller with every button, quick actions, a Mac key layout, import of an existing chiaki-ng pairing, an opt-in local control command for Persi Jarvis, signing, README.

Added on December 23, 2026: the rename to NoCouch and a public 0.1.0 release (T-09).

Out: App Store, iOS changes, gameplay macros or loops, PSN sign-in changes, anything that changes the console or the installed chiaki-ng.

## Acceptance Criteria

- [ ] AC-01: A clean checkout builds on M5 with one documented command, with Apple's `/usr/bin/python3` 3.9 giving a clear message or working, and a 404 from the dependency mirror falling back to the pinned upstream archive.
- [ ] AC-02: Farstick installs as its own app (name, icon, bundle id, Keychain service, data folders, URL scheme `farstick://`) and running it leaves chiaki-ng's app, preferences and pairing unchanged. Upstream credit, license and notices stay.
- [ ] AC-03: On a Mac, an on-screen controller offers every control by mouse: Cross, Circle, Square, Triangle, D-pad, L1, L2, L3, R1, R2, R3, both sticks, Options, Create, PS and touchpad click. Right-click locks a button down so that chords such as L3 + R3 work with 1 pointer.
- [ ] AC-04: Quick actions, by button and by menu shortcut: PS, hold PS, Create, Options, touchpad click, L3 + R3, release everything, show or hide the controller.
- [ ] AC-05: Every held control is released when the controller hides, the stream menu opens, the window loses focus (unless background input is on), the stream ends or a control client disconnects. Tests cover each case and overlapping holds from 2 sources.
- [ ] AC-06: A new install starts with a Mac key layout using keys that every Mac keyboard has, with the keyboard controlling the game, and the current layout is readable from the stream.
- [ ] AC-07: A person with chiaki-ng set up can import its paired consoles in 1 step. The import is explicit, only reads chiaki-ng's file, never logs keys, and explains what it could not import.
- [ ] AC-08: With local control turned on in Settings (off by default), `farstickctl` can report status and press, hold (bounded) or release controls during an active stream, from the same macOS user only. Otherwise it is refused with a reason.

## Release checks

Moved out of the acceptance criteria on December 23, 2026, unchanged, because the closure gate allows 8 criteria and treats signing, documents and release as release checks.

- Release check (was AC 09): The app is signed with an existing identity if one is available, and the result of `codesign --verify` and `spctl` is recorded as it is. Met: `reports/signing-6a8b438.txt`, `reports/signing-0.1.0.txt`.
- Release check (was AC 10): The README covers setup, use, improvements over chiaki-ng, limitations, attribution and license, and separates hardware tests from simulated ones. Met: `reports/reviews/review-gemini-4-neon-3.md`, `reports/reviews/review-gemini-4-neon-4.md`.
- Release check (was AC 11): The app, bundle id, data folders, URL scheme, command and repository use the name NoCouch, and the repository is public with a 0.1.0 download that Gatekeeper accepts. The README and release notes say that no real console was tested. Met: `reports/release-0.1.0.md`.

## Approach

1. Fix the build and change the identity (`Tools/Dependencies`, `Scripts`, `AppIdentity`, `LaunchRequestParser`, branding).
2. Add the Mac controller on the existing `VirtualGamepadFeature` and `VirtualGamepadLink`. `KeyboardTouchOverlay.publish` already merges the pad with keys and touchpad, and the pipeline merges that with a physical controller, so input takes 1 path.
3. Add the key layout as a second built-in preset. The upstream "Standard" preset stays.
4. Import: a pure parser for `com.chiaki.Chiaki.plist`, then the existing `ConsoleRepository.save`.
5. Local control: a Unix socket, mode 0600, with a peer user check, a separate input source in the merge, and holds of 5 seconds at most.

Rejected: a new client from zero (months of protocol work), a fork of the Qt app (keeps the UI and window faults Anton complains about), URL commands for control (any web page could open them), upstream PR #837 (automation bridge with open safety findings).

Risks: upstream is a beta and moves daily, so changes stay in new files where possible. The App Store permission belongs to the upstream maintainers only, so Farstick is conveyed under the AGPL with the OpenSSL permission.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Base → chiaki-ng-swift, not the Qt app (reversible until features land)
- D-02 Name → NoCouch (was Farstick), public since the 0.1.0 release at Anton's request
- D-03 Bundle id → `io.github.anton-abyzov.nocouch`
- D-04 Swift module names stay `Chiaki*`, so upstream merges stay easy
- D-05 Local control → off by default, no loops or recorded macros
### Open
- none

## Tasks

### T-01 Build on a clean Mac
- AC: AC-01 | Files: [Tools/Dependencies/, Scripts/, Makefile, Tests/Native/] | Test: [make release; python3 -m unittest of the fallback]

### T-02 Own identity beside chiaki-ng
- AC: AC-02 | Files: [Sources/ChiakiModels/App/, Sources/ChiakiModels/Launch/, Scripts/, Tools/Packaging/, Assets/Images/Branding/] | Test: [make test-swift; launch check with chiaki-ng's plist hash before and after]

### T-03 Mac controller, quick actions, release rules
- AC: AC-03, AC-04, AC-05 | Files: [Sources/ChiakiFeatures/Playback/, Sources/ChiakiNG/, Sources/ChiakiModels/Input/] | Test: [make test-swift; screenshots of the real app]

### T-04 Mac key layout
- AC: AC-06 | Files: [Sources/ChiakiModels/Input/, Sources/ChiakiFeatures/Settings/Controls/] | Test: [make test-swift]

### T-05 Import from chiaki-ng
- AC: AC-07 | Files: [Sources/ChiakiModels/Pairing/, Sources/ChiakiPersistence/, Sources/ChiakiClients/, Sources/ChiakiClientsLive/, Sources/ChiakiFeatures/Consoles/] | Test: [make test-swift with a synthetic plist]

### T-06 Local control for Persi Jarvis
- AC: AC-05, AC-08 | Files: [Sources/FarstickControl/, Sources/farstickctl/, Sources/ChiakiNG/, Sources/ChiakiFeatures/Settings/, docs/] | Test: [make test-swift; farstickctl against the running app]

### T-07 Sign, install, verify
- AC: AC-02 | Files: [Scripts/] | Test: [codesign --verify --deep --strict; spctl -a -vv]

### T-08 README and evidence
- AC: AC-02 | Files: [README.md, docs/] | Test: [independent review checks each claim against code]

### T-09 Rename to NoCouch and publish 0.1.0
- AC: AC-02 | Files: [the whole repository] | Test: [make test-swift; make release from a clean clone; codesign, spctl and stapler on the download; anonymous download of the release]
