# 2075 Add context and public links to Persi release notes

## Problem
The two documentation PRs in 1.3.43 have empty commit bodies. The generator printed their subjects and removed both references.

## Scope
Improve future public release drafts. Replay 1.3.42 through 1.3.44 without editing releases.

## Acceptance Criteria
- [ ] AC-01 Readers see specific context, grouped by impact. Guide changes stay distinct from new behavior. Maintenance is secondary.
- [ ] AC-02 Public drafts include trailing PR links and unambiguous public increment links that survive folder moves. Private mirrors stay offline.
- [ ] AC-03 Network failures preserve a usable draft. Rollbacks, publication checks, promotion and verification still work.

## Approach
Use bounded GitHub metadata, explicit release copy and scoped editorial entries for older PRs without trailers. Resolve public specs against one immutable main snapshot. Keep the existing offline generator available.

## Decisions
### Defaulted
Link directly to a public GitHub snapshot instead of adding a site redirect. Never quote arbitrary PR bodies or spec text. Keep maintenance collapsed.

## Tasks
### T-01 Enrich public release drafts
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/scripts/release/release.sh, repositories/anton-abyzov/specwithcode/scripts/release/release_tools.py, repositories/anton-abyzov/specwithcode/scripts/release/release_context.py, repositories/anton-abyzov/specwithcode/scripts/release/test-release-tools.py, repositories/anton-abyzov/specwithcode/scripts/release/release_train.py, repositories/anton-abyzov/specwithcode/scripts/release/test-release-train.py, repositories/anton-abyzov/specwithcode/scripts/release/release-self-test.sh, repositories/anton-abyzov/specwithcode/docs/studio/release-train.md | Test: python3 -B repositories/anton-abyzov/specwithcode/scripts/release/test-release-tools.py && python3 -B repositories/anton-abyzov/specwithcode/scripts/release/test-release-train.py
