# 2094 Web lint errors blocking 1709

## Problem

The December 28, 2026 audit found 66 errors across 25 files in a subset of the web app. The full run exhausted memory. The PR gate does not check all web files, so 1709 AC-11 needs independent evidence.

## Scope

In scope are web lint errors in settings and usage alerts outside other owners' changes. Measure the full web app and report remaining errors by file, rule and ownership. Keep 1558, 1709, PR #2182 and other owners' active work separate. Leave rules, baselines, dependencies, app preferences and permissions unchanged. No installs or deployment. The coordinator authorized updating the branch with current main, merging #2187 after review of the final head and green required CI, and closing only 2094 if its own criteria pass. No release request. Leave #568, #1947, #1309 and #2185 with their owners.

## Acceptance Criteria

- [x] AC-01: A complete lint run identifies the pinned main commit, file count, warnings, errors and exit status. The scoped count can be reproduced separately.
- [ ] AC-02: The owned usage alerts and settings files have zero lint errors with existing rules. Actions, accessible names, focus, translated text and alert semantics survive.
- [x] AC-03: The same full web check at the patch commit accounts for every remaining error. Web typecheck, focused, settings and guided tour tests show whether the patch regresses the pinned baseline.

## Approach

Use the existing provisioned m4 verification copy under the default checks gate, after verifying memory and lockfile identity. Pin main at `ace1810cb4cda3f7ed52afe5b3dbdb3ef79cd05d`. Compare error paths with all open PRs and active claims. T-02 covers the first tooltip updates, T-04 covers disjoint shared controls and T-05 covers unshared settings variants. Start with unshared files, reuse the shared Tooltip and supported variants, retain keyboard labels and theme semantics, and compare any overlapping hunks before editing. Record full results for both commits and request an independent review.

## Decisions

### Asked
- Keep #2182 independent. The linux-mini owner handles 1709 and its acceptance criteria.

### Defaulted
- Other PRs keep overlapping work unless the current patches establish disjoint edits. Report residual errors outside this scope. #2177 retains the four Live Agent hits. #568 rewrites the Model Tracks auto-review label with the remaining hint. Hold that production hunk. The separate Model Tracks badge test still verifies its exact hint. Increment 2095 explicitly covers test and fixture lint through #2185. Confirm separate ownership for the remaining groups.

### Open
- The patch removes 61 of the 62 assigned errors. Keep AC-02 open for the remaining auto-review label conflict with #568. The first review requested changes on `ea2972015`. The integrated patch addresses its five findings. Review of the final head is pending.
- At `1cb4351bd00fad038aa42f52ead2f193e39846a2`, full web lint returned 863 errors, 1,334 warnings, exit 1. The separate audit returned 5 errors. None came from a changed file. Typecheck, web build, 55 focused tests, 2,395 settings and tour tests passed. [PR #2187](https://github.com/anton-abyzov/persi/pull/2187) remains unmerged.
- Main after #2177 at `8a4f48067332d482d1a09fcb54e8e9b14374671c` measured 920 errors in 193 files and 1,333 warnings. The 62 remaining audited errors include the 61 fixed on this branch. The four Live Agent errors are gone on that main snapshot.

- [PR #2187](https://github.com/anton-abyzov/persi/pull/2187) at `8773b793accff930c89467f5960b8e5c67584bdc` includes main through `8a4f48067332d482d1a09fcb54e8e9b14374671c`. Web lint measured 859 errors with 1,333 warnings, exit 1. All 61 removed errors came from the audit and no diagnostics were added. All 25 patch paths have zero errors. The audit still has one error on the #568 line. All 56 focused and 2,408 settings and guided tour tests passed, along with web typecheck, build and headless controls. The masked account test distinguishes visible and assistive text from a pre-existing subscription data attribute. See the [integration report](reports/integration.md) on m4.

## Tasks

### T-01 Pin and inventory all web diagnostics
- AC: AC-01 | Files: .specweave/increments/2094-web-lint-errors/reports/baseline.md | Test: node node_modules/vite-plus/bin/vp lint --report-unused-disable-directives --threads 2 apps/web --format=json

### T-02 Replace native help and fix related settings and usage alert controls
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineColor.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectOverrides.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectOverrides.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineRemoteControl.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandoffModeSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/FallbackOrderList.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelLanesSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectSkillAgentToggles.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/usage/alerts apps/web/src/components/settings apps/web/src/components/studio/guidedTour

### T-03 Verify the patch and reconcile remaining owners
- AC: AC-03 | Files: .specweave/increments/2094-web-lint-errors/reports/verification.md | Test: node node_modules/vite-plus/bin/vp lint --report-unused-disable-directives --threads 2 apps/web --format=json

### T-04 Fix only disjoint controls in shared settings files
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AskPersiPlan.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ConnectBothWays.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings

### T-05 Use supported settings control variants and theme colors
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AcpRegistrySearchStep.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AppearanceSettingsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AskPersiAccess.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsArtwork.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/PrivacySettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectSecretFilesSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectSkillsSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderDirectory.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ScheduledTasksSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SettingHelp.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SettingsSidebarNav.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings

### T-06 Retain assistive descriptions independently of tooltip visibility
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineColor.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandoffModeSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineRemoteControl.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectSkillAgentToggles.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/usage/alerts apps/web/src/components/settings


### T-07 Measure merged main and identify owners for remaining errors
- AC: AC-03 | Files: .specweave/increments/2094-web-lint-errors/reports/remaining-web-lint.md | Test: node node_modules/vite-plus/bin/vp lint --report-unused-disable-directives --threads 2 apps/web --format=json

### T-08 Preserve accessible account hints and separate enabled actions from disabled hints
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/alerts/QuotaAlertBanner.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectOverrides.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectOverrides.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AppearanceSettingsPanel.tsx, .specweave/increments/2094-web-lint-errors/reports/integration.md | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/usage/alerts/QuotaAlertBanner.test.tsx apps/web/src/components/settings/ProjectOverrides.test.tsx
