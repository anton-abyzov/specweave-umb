# Ship the vskill grader and update fleet installs

## Problem

The npm 1.2.24 and desktop 1.0.77 tags predate vskill #275. Users cannot compare source skill edits against frozen answers in those builds.

## Scope

Publish one paired release from m4 and pin fleet installs. Keep 1888 closed and leave the app release to its regular schedule.

## Acceptance Criteria

- [ ] AC-01: The npm package includes the exact-answer grader in the source skill Tests panel and its experiment routes.
- [ ] AC-02: The signed desktop updater serves the same grader from the same source revision.
- [ ] AC-03: Fleet installs select vskill 1.2.25 when the local CLI is older.

## Approach

Review the version and changelog PR, merge on green checks, then run the paired umbrella release once. Check both artifacts, signature, source ancestry and grader availability. Merge a separate fleet pin PR after npm distribution.

## Decisions

### Asked

- D-01 Verify Authoring → source skill → Tests → Improve with exact answers.

### Defaulted

- D-02 Use the next available patch on both tracks.

### Open

- none

## Tasks

### T-01 Publish and check the CLI
- AC: AC-01 | Files: repositories/anton-abyzov/vskill/package.json, repositories/anton-abyzov/vskill/package-lock.json, repositories/anton-abyzov/vskill/CHANGELOG.md | Test: bash scripts/release/release.sh verify vskill-npm --version 1.2.25

### T-02 Verify the signed desktop release
- AC: AC-02 | Files: .specweave/increments/1891-vskill-grader-paired-release/reports/distribution.md | Test: bash scripts/release/release.sh verify vskill-desktop --version 1.0.78

### T-03 Update the fleet installer
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fleetSkills.ts | Test: grep -F 'FLEET_VSKILL_VERSION = "1.2.25"' repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fleetSkills.ts
