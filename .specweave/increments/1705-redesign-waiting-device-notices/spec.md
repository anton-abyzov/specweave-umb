# Redesign waiting device notices

## Problem
Two plain text buttons crowd the top of the iPhone chat. The owner's screenshot shows win and m3, with no platform, disclosure or dismiss control.

## Scope
The iOS root notice and its fixture coverage. Desktop already opens a machine-specific approval panel with Later and retains requests in Settings. Preserve both platforms' approval flows.

## Acceptance Criteria
- [ ] AC-01: Two hosts appear in one compact group with a named review link, machine nickname, available OS, and separate accessible dismiss target per host.
- [ ] AC-02: Review opens the exact host. Dismiss hides that host's listed requests across navigation and relaunch while a different request or machine can still appear.
- [ ] AC-03: The supplied before capture and a simulator after capture show the change before merge. The targeted UI check passes and the PR receives independent review and green CI.

## Approach
Reuse the existing machine color mark and permission-scoped listing. Keep the local dismissal keyed by host and pending request IDs. Cap the displayed group's height for larger fleets. The machine detail view remains a second path to review.

## Decisions
### Defaulted
Use the platform reported by the host. Omit platform text when unknown. Dismiss affects the notice on this phone.

## Tasks
### T-01 Group waiting requests by approving machine
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Machines/WaitingDeviceLinks.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/FixtureEngine.swift, repositories/anton-abyzov/specwithcode/apps/ios/UITests/AllowDeviceUITests.swift | Test: xcodebuild test (iPhone simulator, AllowDeviceUITests/testWaitingDeviceNotices)
