# 2094 Web lint errors blocking 1709

## Problem

The December 28, 2026 audit found 66 errors across 25 files in a subset of the web app. The full run exhausted memory. The PR gate does not check all web files, so 1709 AC-11 needs independent evidence.

## Scope

In scope are web lint errors in settings and usage alerts outside other owners' changes. Measure the full web app and report remaining errors by file, rule and ownership. Keep 1558, 1709, PR #2182 and other owners' active work separate. Leave rules, baselines, dependencies, app preferences and permissions unchanged. No installs or deployment. The coordinator authorized updating the branch with current main, merging #2187 after review of the final head and green required CI, and closing only 2094 if its own criteria pass. No release request. Leave #568, #1947, #1309 and #2185 with their owners.

Since December 28, 2026 this increment also holds the full web lint cleanup (AC-04), moved from 1709. It stays open until the whole web app passes. Errors with another owner stay with that owner; #2185 keeps the test and fixture errors and is held for Anton's review.

## Acceptance Criteria

- [x] AC-01: A complete lint run identifies the pinned main commit, file count, warnings, errors and exit status. The scoped count can be reproduced separately.
- [ ] AC-02: The owned usage alerts and settings files have zero lint errors with existing rules. Actions, accessible names, focus, translated text and alert semantics survive.
- [x] AC-03: The same full web check at the patch commit accounts for every remaining error. Web typecheck, focused, settings and guided tour tests show whether the patch regresses the pinned baseline.
- [ ] AC-04: Lint of the whole web app passes with zero errors under the existing rules. Moved from 1709 AC-11 by Anton on December 28, 2026. Not met: the last full run, at `96341de14`, found 859 errors in 170 files.

## Approach

Use the existing provisioned m4 verification copy under the default checks gate, after verifying memory and lockfile identity. Pin main at `ace1810cb4cda3f7ed52afe5b3dbdb3ef79cd05d`. Compare error paths with all open PRs and active claims. T-02 covers the first tooltip updates, T-04 covers disjoint shared controls and T-05 covers unshared settings variants. Start with unshared files, reuse the shared Tooltip and supported variants, retain keyboard labels and theme semantics, and compare any overlapping hunks before editing. Record full results for both commits and request an independent review.

## Decisions

### Asked
- Keep #2182 independent. The linux-mini owner handles 1709 and its acceptance criteria.

### Defaulted
- Other PRs keep overlapping work unless the current patches establish disjoint edits. Report residual errors outside this scope. #2177 retains the four Live Agent hits. The #568 stack inherits the native title. It already conflicts with main at the coverage note. Preserve the hunk boundary for #2187. The separate Model Tracks badge test still verifies its exact hint. Increment 2095 explicitly covers test and fixture lint through #2185. Confirm separate ownership for the remaining groups.

### Open

- 2094 AC-02 remains open for the auto-review tooltip at line 1398 of `apps/web/src/components/settings/ModelTracksSettings.tsx`. The T-09 note overstated the overlap. #568 targets `1339-fallback-regular-track` and inherits the label unchanged. Both sides still use a native title. The 17 conflict blocks against main, including this label, predate #2187. Keep this task with 2094 and coordinate a separate fix with 1339.
- The [second review](reports/reviews/review-gemini-4-neon-2.md) at `8773b793accff930c89467f5960b8e5c67584bdc` cleared the five first-round findings. [Checks](https://github.com/anton-abyzov/persi/actions/runs/52382849205) passed. [PR #2187](https://github.com/anton-abyzov/persi/pull/2187) merged at `96341de146c5300d2c8adebfe111ddac6dd3e4a8` on December 28, 2026. The merged tree matches the reviewed tree. No release requested.
- The [integrated checks](reports/integration.md) passed 56 focused tests and 2,408 settings and guided tour tests, web typecheck, build and headless checks. The masked account test distinguishes visible and assistive text from a pre-existing subscription data attribute.
- The [merged-main inventory](reports/remaining-web-lint.md) on m4 records 859 errors in 170 files and 1,333 warnings across 4,980 files, exit 1. The parent measured 920 errors. All 61 removed errors came from the audit. No added errors or warnings. All 25 changed files have zero errors. The 1,048-file audit has the one #568 conflict. The full lint result is now AC-04 here. It no longer blocks 1709.

The 368 errors without an identified lint owner include 242 without an exact task, PR or CSS path match, 34 with only completed or skipped tasks, 41 named by other unfinished tasks and 51 sharing a CSS path, PR or recorded claim. The [merged inventory](reports/remaining-web-lint.md) separates those groups. The reports are local to m4 and ignored by Git.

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

### T-09 Reconcile the remaining Model Tracks auto-review hint with the owner of PR #568
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.tsx | Test: node node_modules/vite-plus/bin/vp lint --report-unused-disable-directives --threads 2 apps/web/src/components/settings/ModelTracksSettings.tsx

Fixed on December 29, 2026 by anton-abyzov/persi#2204 (merge `e11015a8f`), because 1709 keeps lint on its own files: `ModelTracksSettings.tsx` now lints with 0 errors. #568 is still open and must keep that version when it is rebased. The ledger still shows T-09 as blocked; its owner can close it with this evidence.

### T-10 Clear the remaining web lint errors
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web | Test: node node_modules/vite-plus/bin/vp lint --report-unused-disable-directives --threads 2 apps/web --format=json
