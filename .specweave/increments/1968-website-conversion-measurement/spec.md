# Measure anonymous website conversions for Persi, SpecWeave and Verified Skill

## Problem

Persi has no visible conversion instrumentation. Check existing counts on the related sites before adding any tracker.

## Scope

Measure public page and action counts. Exclude user profiles, replay, message contents, purchases and outreach changes.

## Acceptance Criteria

- [ ] AC-01: Persi reports page categories, approved campaign referrals and key download or demo actions once per interaction. Opt-out prevents transmission and no raw query or identifier leaves the page.
- [ ] AC-02: Verify existing site coverage and reporting access, record delivery evidence and add aggregate checks to the existing daily routine.

## Approach

Use bounded event labels and existing infrastructure. Test with headless navigation and isolated transport checks. Separate clicks from installs and unknown totals from zero.

## Decisions

### Asked
- Anton authorized website measurement.
### Defaulted
- Avoid unrelated analytics accounts.
### Open
- none

## Tasks

### T-01 Measure Persi visits and actions
- AC: AC-01 | Files: repositories/anton-abyzov/persi-site/src/, repositories/anton-abyzov/persi-site/tests/ | Test: npm test -- tests/measurement.test.ts

### T-02 Verify site delivery and reporting
- AC: AC-02 | Files: .specweave/increments/1968-website-conversion-measurement/reports/, repositories/anton-abyzov/vskill-platform/src/app/layout.tsx, repositories/anton-abyzov/specweave/docs-site/src/pages/privacy.md | Test: Headless site probes and read-only reporting checks
