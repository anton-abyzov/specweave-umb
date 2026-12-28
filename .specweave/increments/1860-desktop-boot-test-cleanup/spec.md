# Keep desktop release verification reliable when the server test exits

## Problem

The [scheduled desktop run](https://github.com/anton-abyzov/specwithcode/actions/runs/49273963515) carrying responsiveness work failed in the boot test on its first attempt and its automatic retry. The test removed its private home while a late entry was present. [Two private reproductions](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1855-responsive-local-navigation/reports/release-check.md) showed the same ENOTEMPTY outcome. Until the release succeeds, the signed desktop check in 1855 remains open.

## Scope

Fix only teardown of the existing isolated server boot test. Preserve actual startup, the peer-route checks and access refusals. No runtime changes, release requests, version selection, data access or other workers' processes.

## Acceptance Criteria

- [ ] AC-01: The test signals only the child it started, waits for that child's termination on normal and forced shutdown and leaves no teardown timer running. The original boot and route checks remain in force.
- [ ] AC-02: A brief late file creation in the private test home no longer fails a good boot. Persistent cleanup errors still fail the test. Verify both ordinary execution and the original stress reproduction using only private fixtures.

## Approach

Use the existing child completion event. Escalate only if the original child has yet to exit. Await asynchronous recursive removal with bounded filesystem retries. A control with synchronous retries left files behind on this Node version.

## Decisions

### Asked
- none
### Defaulted
- Address the failing verification gate in a focused test-only change. The existing scheduled process remains responsible for release.
### Open
- none

## Review
- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Wait for the child exit and handle a late directory entry
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/serverBoot.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/serverBoot.test.ts

Keep teardown local to this test. Wait for termination, clear the grace timer, await recursive removal and propagate final errors.

### T-02 Reproduce normal, forced and late-writer cleanup
- AC: AC-01, AC-02 | Files: .specweave/increments/1860-desktop-boot-test-cleanup/reports/teardown.md, .specweave/increments/1860-desktop-boot-test-cleanup/reports/teardown.json | Test: node -e "JSON.parse(require('node:fs').readFileSync('.specweave/increments/1860-desktop-boot-test-cleanup/reports/teardown.json'))"

Repeat ordinary runs, a delayed entry and a child that requires the existing forced stop. Check for an observable failure on a persistent cleanup error. Keep the signed desktop result separate.
