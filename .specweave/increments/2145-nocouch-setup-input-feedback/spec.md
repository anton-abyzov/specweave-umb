# 2145 Show local input on the Mac controller

## Problem

Real PS5 capture showed a local input badge over an idle-looking pad. Viewers cannot tell what is held.

## Scope

Show local input on the Mac controller in NoCouch. Preserve permissions, controller transport and pairing data.

## Acceptance Criteria

- [ ] AC-01: Local buttons and analog directions light on the visible Mac controller while held and clear on release.
- [ ] AC-02: Local activity leaves manual locks intact, never sends input, and stays visible when pointer attention fades.

## Approach

Use existing SwiftUI views and state. Check the rendered view at Mac window size and test the affected path.

## Decisions

Keep NoCouch as the product name during name research. Preserve local control as opt-in.

## Tasks

### T-01 Show local input on the Mac controller

- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/farstick/Sources/ChiakiFeatures/Playback/MacPad/MacPadControls.swift, repositories/anton-abyzov/farstick/Sources/ChiakiFeatures/Playback/MacPad/MacPadLayer.swift, repositories/anton-abyzov/farstick/Sources/ChiakiFeatures/Playback/LocalControlActivity.swift, repositories/anton-abyzov/farstick/Tests/ChiakiFeaturesTests/Playback/LocalControlBadgeTests.swift | Test: cd repositories/anton-abyzov/farstick && swift test --filter LocalControlBadge
