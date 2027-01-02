# Correct the Persi library review findings and CI proof links

## Problem

The 2059 review found contradictory Jarvis defaults, an old iPhone heading and identical instructions for different phone flows. The catalog also omits the folded machine card and sharing controls. SpecWeave cited a release job instead of the required unit test on the same revision.

## Scope

Correct the source guides and catalog, import the merged docs into the site, and fix CI proof URL selection. Preserve the original evidence, permissions, product defaults and proof acceptance rules. No video publication or package release.

## Acceptance Criteria

- [ ] AC-01: The guides, index and catalog reflect the current Mac defaults, phone onboarding, machine setup and sharing controls. Guide links resolve.
- [ ] AC-02: A green proof links to a successful required job or status when available and otherwise to the commit checks. Unrelated or skipped jobs never supply the link. Failures, pending jobs and missing required coverage still reject proof.
- [ ] AC-03: The site's generated guide data reproduces the corrected app source at the recorded revision.

## Approach

Check labels against app code, run the guide checker and sync from the merged app revision. In the proof evaluator collect URLs only for successful required names and keep the existing coverage check. Exercise mixed results, statuses and missing URLs.

## Decisions

Prefer the first configured required check with a URL, so a change in GitHub response order does not change which suite is cited.

## Tasks

### T-01 Correct the source guides and catalog
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/docs/README.md, repositories/anton-abyzov/specwithcode/docs/library.json, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md, repositories/anton-abyzov/specwithcode/docs/user/welcome-wizard.md | Test: node repositories/anton-abyzov/specwithcode/scripts/library-links.mjs

### T-02 Cite the required CI check
- AC: AC-02 | Files: repositories/anton-abyzov/specweave/src/core/tasks/ci-proof.ts, repositories/anton-abyzov/specweave/tests/unit/core/tasks/simpler-specweave.test.ts | Test: npm --prefix repositories/anton-abyzov/specweave run test:unit:fast

### T-03 Sync the corrected guides
- AC: AC-03 | Files: repositories/anton-abyzov/persi-site/src/content/docs/docs.json | Test: node repositories/anton-abyzov/persi-site/scripts/sync-docs.mjs --repo repositories/anton-abyzov/specwithcode --ref HEAD --no-fetch --check
**Dependencies**: T-01
