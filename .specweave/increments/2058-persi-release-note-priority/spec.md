# 2058 Prioritize user-facing changes in Persi release notes

## Problem
The December 25 release mixes changes people can use with test and build work.

## Scope
Generate GitHub notes for future builds. Preserve promotion, verification and synced text. Leave published releases alone.

## Acceptance Criteria
- [ ] AC-01 Highlights precede smaller improvements and fixes. CI, tests, evaluations and upkeep disappear from the real 1.3.36 range.
- [ ] AC-02 Related changes appear once, with Persi wording, no leading increment or commit type and only optional trailing PR links.
- [ ] AC-03 Promotion preserves platform availability, grouped text and download verification.

## Approach
Use local Git subjects and optional release trailers. Rank explicit highlights, severe fixes and features above routine changes. Keep the best entry per increment or normalized subject. Replay the actual tag range offline.

## Decisions
### Defaulted
Omit references by default. No network or model dependency.

## Tasks
### T-01 Generate and promote grouped notes
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/scripts/release/release_tools.py, repositories/anton-abyzov/specwithcode/scripts/release/release_train.py, repositories/anton-abyzov/specwithcode/scripts/release/test-release-tools.py, repositories/anton-abyzov/specwithcode/scripts/release/test-release-train.py | Test: python3 repositories/anton-abyzov/specwithcode/scripts/release/test-release-tools.py && python3 repositories/anton-abyzov/specwithcode/scripts/release/test-release-train.py
