# Fix the mobile chat flicker while an agent streams

## Problem

On AntonDuo (iPhone Duo, Persi 1.0.2 build 70), the lower two-thirds of the screen flickers while an agent works: a chat shows "Working" with typing dots, the drawer is open over it, and spinners run on project rows. The text stays readable but the flashing gets in the way. Reported December 14, 2026 with a screenshot taken on M5.

## Scope

In: the iOS chat transcript's follow-the-newest-line behavior and the drawer's shadows; a fixture that reproduces the reported state; before and after recordings. Out: Android code changes (neither mechanism exists there), the device-requests banner, Markdown re-parsing, App Store submission (it waits for the owner to confirm the fix on AntonDuo).

## Acceptance Criteria

- [x] AC-01: Following the newest line while a reply streams never animates: one 0.2 s scroll animation per 50 ms delta no longer overlaps the bottom anchor (`TranscriptTail.follow`), with a unit test.
- [x] AC-02: The drawer's two shadows are cast by plain shapes behind the views, and only while visible, so the live chat (glass composer, soft scroll edge, typing dots, spinners) is no longer rendered offscreen on every frame, with the drawer open or closed. The drawer looks the same (side-by-side frame in reports/).
- [x] AC-03: A `streaming-work` fixture reproduces the reported state ("Working" fold, reasoning streaming, tool steps, thread summary changing per delta).
- [x] AC-04: Before and after recordings on an iPhone Duo simulator, folded, with the drawer closed and open, on fixtures and against a private live server with a real Claude Code run, are in `reports/recordings/` with measurements in `reports/evidence.md`.
- [x] AC-05: The owner confirms on AntonDuo that the flicker is gone in the TestFlight build (hardware acceptance; the simulator never showed the flash).

## Approach

1. `apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift`, `Chat/TranscriptWindow.swift`: follow without animation (`TranscriptTail`).
2. `apps/ios/SWCKit/Sources/Weave/Components/DrawerContainer.swift`: `cardShadow` replaces `.shadow` on the drawer column and the content card.
3. `apps/ios/SWCKit/Sources/SWCSync/FixtureEngine.swift`: `streaming-work` scenario.

Rejected: building the tail signature from folded rows (snaps to the end when a fold opens near the bottom); a UI test that samples frames (sleeps, and XCUI queries are too slow to catch a 50 ms jitter).

Risk: the simulator recordings show no flash before the fix, so the cause on the device is inferred from code, not observed.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Ship to Internal TestFlight and hold App Store review until the owner confirms on AntonDuo (reversible).
- D-02 No Android change: its drawer has no shadow on live content and it scrolls without animation.
### Open
- none

## Tasks

### T-01 Follow the newest line without animation
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/ChatView.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat/TranscriptWindow.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/TranscriptWindowTests.swift | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter TranscriptWindowTests

### T-02 Drawer shadows from shapes
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Components/DrawerContainer.swift | Test: reports/shadow-compare.jpg side by side

### T-03 Fixture and recordings
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/FixtureEngine.swift, .specweave/increments/1856-mobile-stream-flicker/reports/evidence.md | Test: cd repositories/anton-abyzov/specwithcode/apps/ios/SWCKit && swift test --filter FixtureEngineTests

### T-04 Hardware acceptance
- AC: AC-05 | Files: .specweave/increments/1856-mobile-stream-flicker/reports/evidence.md | Test: owner watches a streaming run on AntonDuo with the TestFlight build
