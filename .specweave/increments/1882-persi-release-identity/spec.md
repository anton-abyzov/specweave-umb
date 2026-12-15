# Persi release identity

## Problem

The public release title and generated notes still use the old product name. The macOS workflow, Windows and Linux summary, automated bump and merge request repeat it. The brand audit also reports an outdated interrupt fixture hash after PR #1687 changed the wait condition and its shared helper.

## Scope

Use Persi in the upcoming release and verify the reviewed replay helpers. Keep published history, installation and feed identifiers, aliases, URLs, release cadence, approval inputs and signing steps intact. Preserve work on existing release branches.

## Acceptance Criteria

- [ ] AC-01: A new release shows Persi in its GitHub title, notes heading, job labels, build messages and merge request. Technical download and verification names remain usable.
- [ ] AC-02: A failed automatic bump under either name is eligible for safe retirement after main advances. An extra fix or tagged release still prevents deletion. Generated notes omit both automatic bump subjects.
- [ ] AC-03: The brand audit validates both reviewed interrupt helpers at the exact bytes from PR #1687. A new change to either file fails verification. The audit continues to protect all other files and modes.

## Approach

Use the existing draft and publication commands. Recognize the old and new exact bump subjects in the two branch checks and the attempt planner. Exercise release commands in stub mode, test the planner and render notes from the current release range. Compare both affected helpers with the merge commit before updating their recorded hashes and the pinned manifest digest. Use a separate test home and a scratch checkout for verification.

## Decisions

### Asked

- Preserve a single automatic version decision. The owner requested the earliest safe cut through the urgent request helper.

### Defaulted

- Keep backward compatibility for a pending bump made by an earlier runner.
- Leave the fixtures themselves unchanged. Review both files that implement the same interrupt wait.

### Open

- None.

## Tasks

### T-01 Use Persi throughout the release and preserve retry safety

- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/.github/workflows/release-macos.yml, repositories/anton-abyzov/specwithcode/.github/workflows/release-windows-linux.yml, repositories/anton-abyzov/specwithcode/scripts/release/release.sh, repositories/anton-abyzov/specwithcode/scripts/release/release_plan.py, repositories/anton-abyzov/specwithcode/scripts/release/release_tools.py, repositories/anton-abyzov/specwithcode/scripts/release/request-release.sh, repositories/anton-abyzov/specwithcode/scripts/release/test-release-plan.py, repositories/anton-abyzov/specwithcode/scripts/release/test-release-tools.py, repositories/anton-abyzov/specwithcode/scripts/release/release-self-test.sh, repositories/anton-abyzov/specwithcode/scripts/release/release-self-test-canary.sh | Test: cd repositories/anton-abyzov/specwithcode && bash scripts/release/release.sh --self-test

### T-02 Reconcile the two interrupt helpers with the reviewed fixture manifest

- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-toolchain/fixture-preservation-audit.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-toolchain/reviewed-fixture-migrations.json | Test: cd repositories/anton-abyzov/specwithcode && node --test scripts/studio-toolchain/fixture-preservation-audit.test.mjs && node scripts/studio-brand-audit.mjs
