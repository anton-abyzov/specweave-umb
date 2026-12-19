# 1971 Migrate the npm package from specwithcode to unscoped persi

## Problem

The app and its headless server share a version, but `persi` on npm is a placeholder. Existing fleet scripts need the two commands supplied by `specwithcode`. Sharing a command between global packages would break upgrades.

## Scope

Publish the released runtime under both names during a transition, then publish only `persi`. Update install instructions and npm metadata. Keep data paths, existing versions, licenses, notices, repository identity and app release cadence. The site has no matching install instructions.

## Acceptance Criteria

- [ ] AC-01: The Persi package has the product version, a clean description and README, and only the `persi` command. The legacy package retains exactly `specwithcode` and `specweave-studio`. All three work together in one global prefix.
- [ ] AC-02: Each tarball is checked against its own identity and digest. A real or dry run skips an existing version independently, refuses a real downgrade, and verifies every real target on npm.
- [ ] AC-03: The train starts at the current stable release, repairs a partial publication in either direction, honors active runs and the failure limit, and stops targeting the legacy name 45 days after the first real Persi publication.
- [ ] AC-04: App and site install instructions point new npm users at `persi` and its commands. Technical identifiers stay unchanged.
- [ ] AC-05: The trusted workflow publishes the current GitHub Latest version to `persi`. Public npm version and latest agree. A clean install prints `persi` and the exact version and shows fleet invite help.
- [ ] AC-06: Only after AC-05, npm directs users of the legacy package to `persi` and the three reserved names show clean Persi descriptions at `0.0.2`.

## Approach

Package the verified release archive with distinct command sets. Check both installations in one prefix before the OIDC job, serialize publication, and check registry visibility outside the lock. Share the target policy with the release train. Rehearse against the live runtime archive. Require adversarial review and green required CI before merging. Configure npm trusted publishing for `anton-abyzov/persi` and `release-npm.yml`. Re-read Latest before dispatch. Record public checks and only then change npm metadata and save the package decision.

## Decisions

### Asked

- D-01 The owner approved unscoped `persi`, matching the release version, with disjoint commands and 30 to 60 days of dual publishing.

### Defaulted

- D-02 Use 45 days from the first stable product publication recorded by npm. Previously published versions remain available.

### Open

- none

## Review

- Reviewer: cross-family
- Depth: deep
- Required: yes

## Tasks

### T-01 Build and check both packages and drive the release train
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-fleet/npm-package.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/npm-package.test.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/npm-release.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/npm-release.test.mjs, repositories/anton-abyzov/specwithcode/.github/workflows/release-npm.yml, repositories/anton-abyzov/specwithcode/scripts/release/release_train.py, repositories/anton-abyzov/specwithcode/scripts/release/test-release-train.py, .specweave/increments/1971-persi-npm-package-migration/reports/checks.md | Test: cd repositories/anton-abyzov/specwithcode && node --test scripts/studio-fleet/npm-package.test.mjs scripts/studio-fleet/npm-release.test.mjs && python3 -B scripts/release/test-release-train.py && bash scripts/release/release-self-test.sh

### T-02 Update installation and operator guidance
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/docs/user/add-a-machine.md, repositories/anton-abyzov/specwithcode/docs/user/background-service.md, repositories/anton-abyzov/specwithcode/docs/user/install.md, repositories/anton-abyzov/specwithcode/docs/user/updating.md, repositories/anton-abyzov/specwithcode/docs/studio/release-train.md, repositories/anton-abyzov/specwithcode/docs/studio/releasing.md, repositories/anton-abyzov/specwithcode/docs/operations/release.md | Test: cd repositories/anton-abyzov/specwithcode && git grep -q 'npm i -g persi' docs/user/install.md && ! git grep -iE 'npm (install|i) .*specwithcode' -- 'README*' docs

### T-03 Verify trusted publication and a clean public install
- AC: AC-05 | Files: .specweave/increments/1971-persi-npm-package-migration/reports/publication.md | Test: npm view persi version dist-tags.latest bin

### T-04 Retire the old install guidance and update reserved names
- AC: AC-06 | Files: .specweave/increments/1971-persi-npm-package-migration/reports/registry.md | Test: npm view specwithcode deprecated && npm view persi-dev version description && npm view persi-ai version description && npm view getpersi version description
