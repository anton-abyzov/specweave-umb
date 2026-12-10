# 1756 Monitor Persi public services

## Problem
The current status page covers the canonical website and relay reachability. A branded redirect can break independently, and a passing relay health endpoint can coexist with failed environment requests.

## Scope
Prepare a local Persi status preview using public endpoint checks and the existing GitHub monitoring account. Publication requires Anton's approval of the preview.

## Acceptance Criteria
- [ ] AC-01: The preview separately identifies persi.dev, specwithcode.com, spec-weave.com and relay reachability, plus docs, download and installer checks.
- [ ] AC-02: A reviewer can distinguish fresh observations, missing history and the scope of the relay check.
- [ ] AC-03: After explicit approval, scheduled monitoring on the existing status site covers the approved public components, and the live page is verified.

## Approach
Use the existing status repository under anton-abyzov. Capture current HTTP responses and expected content in the private preview. Preserve the existing monitor IDs and history when integrating approved changes.

## Decisions
Default to the existing status.spec-weave.com site and GitHub account. Keep environment identifiers and machine-level investigations private.

## Tasks
### T-01 Prepare the private preview
- AC: AC-01, AC-02 | Files: local evidence preview | Test: verify rendered component names and timestamps
### T-02 Integrate the approved components
- AC: AC-03 | Files: repositories/anton-abyzov/specweave-status/config/services.json, repositories/anton-abyzov/specweave-status/public | Test: verify scheduled results and public page after publication approval
