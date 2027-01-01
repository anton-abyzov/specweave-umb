# 2144 Guide the first PS5 connection

## Problem

The Link Device instructions come after the PIN field. New players need the console steps before entry.

## Scope

Guide the first PS5 connection in NoCouch. Preserve permissions, controller transport and pairing data.

## Acceptance Criteria

- [ ] AC-01: A PS5 player sees the Remote Play path and a reminder to use the same account before PIN entry.
- [ ] AC-02: PS4 keeps its own navigation path. Short layouts retain the back action.

## Approach

Use existing SwiftUI views and state. Check the rendered view at Mac window size and test the affected path.

## Decisions

Keep NoCouch as the product name during name research. Preserve local control as opt-in.

## Tasks

### T-01 Guide the first PS5 connection

- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/farstick/Sources/ChiakiFeatures/Pairing/PairingView.swift, repositories/anton-abyzov/farstick/Sources/ChiakiFeatures/Resources/Localizable.xcstrings, repositories/anton-abyzov/farstick/README.md | Test: cd repositories/anton-abyzov/farstick && swift test --filter PairingFeatureTests
