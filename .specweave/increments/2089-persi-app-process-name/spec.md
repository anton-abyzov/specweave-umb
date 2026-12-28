# Show Persi, not SpecWithCode, as the app, bundle and process name

## Problem

On December 27, 2026 a macOS crash dialog for the iPhone app in the Simulator said "SpecWithCode quit unexpectedly". The report showed `Process: SpecWithCode` and the path `.../SpecWithCode.app/SpecWithCode`. The product has been Persi since December 10, 2026, and the owner ruled that no user-visible "SpecWithCode" remains (`decision_persi_clean_break.md`).

Root cause: `apps/ios/project.yml` still sets `PRODUCT_NAME: SpecWithCode`, and the Live Activity, Watch app, Watch widgets and test bundles take their product names from targets named `SpecWithCode*`. Increment 1802 renamed only `CFBundleDisplayName` and classed `PRODUCT_NAME`, `CFBundleName` and the `.app` name as install identity. They are not: install identity is the bundle id, team and entitlements. So the bundle folder, executable, process name and `CFBundleName` of every iOS and watchOS bundle still carry the old name, on a device (crash logs, Analytics Data, Console, Xcode Organizer) as well as in the Simulator.

A six-area audit (`reports/audit.md`) also found: one macOS desktop bug caused by the rename (`FullDiskAccess.tsx` matches only an app host named `SpecWithCode`, so `Persi.app` takes the wrong branch), and a brand audit rule that hides `PRODUCT_NAME` lines, which is why the check stayed green.

## Scope

In: product names of the five iOS and watchOS bundles and the UI test runner; every script, workflow and doc that names the built `.app` or its process; the Full Disk Access match; a brand-audit guard so the old product name cannot return; the naming record.

Out (kept on purpose): bundle ids `com.specwithcode.ios*`, URL schemes, entitlements, app group, keychain values, the `SpecWithCode/<version>` user agent, the Xcode project, target and scheme names and the app's Swift module name (developer-only; kept so sibling iOS pull requests 2082, 2084 and 1220 and every `-only-testing:` path keep working). Out (reported as follow-ups, each needs its own upgrade proof): Windows `SpecWithCode.exe`, the Linux binary and `/opt/SpecWithCode`, the `SpecWithCode Apps` pages folder, the `studio-*` helper process names, the retired Expo app's name, stored session labels. Out: the photo-save fix of 2082.

## Acceptance Criteria

- [x] AC-01: A Debug simulator build produces `Persi.app` with `CFBundleName` and `CFBundleExecutable` `Persi`, embedding `PersiVoiceActivity.appex`; the running process is named `Persi`. No `SpecWithCode*.app` or `.appex` is built.
- [x] AC-02: The Watch spec builds `PersiWatch.app` with `PersiWatchWidgets.appex`, embedded in `Persi.app/Watch`.
- [x] AC-03: Bundle ids, URL schemes, entitlements and `WKCompanionAppBundleIdentifier` in the built bundles are identical to a build of `origin/main`.
- [x] AC-04: App unit tests (`@testable import SpecWithCode`, test host `Persi.app/Persi`) and one UI test class selected as `SpecWithCodeUITests/...` pass on a headless simulator.
- [x] AC-05: Installing the new build over an `origin/main` build on the same simulator keeps the app's data container and saved defaults (same bundle id, one installed app).
- [x] AC-06: No script, workflow or doc names `SpecWithCode.app`, `SpecWithCodeWatch.app` or the process `SpecWithCode`; `Tools/sim.sh logs` returns lines from the Persi process.
- [x] AC-07: On macOS, an agent host app named `Persi` (and, for old installs, `SpecWithCode`) gets the plain Full Disk Access request; a unit test covers both.
- [x] AC-08: The brand audit test fails when an iOS spec sets a `PRODUCT_NAME` or `productName` containing `SpecWithCode`, or an iOS tool names a `SpecWithCode*.app`.

## Approach

1. `apps/ios/project.yml`, `project-watch.yml`: for each bundle target set both the XcodeGen key `productName` and the build setting `PRODUCT_NAME` (XcodeGen takes `TEST_HOST`, embed references and the scheme's buildable name from `productName`; Xcode names the built bundle from `PRODUCT_NAME`). Pin `PRODUCT_MODULE_NAME: SpecWithCode` on the app so test imports and the CarPlay scene delegate class name do not change.
2. `apps/ios/Tools/*.sh`, `README.md`: built paths and the log predicate.
3. `apps/web/src/components/access/FullDiskAccess.tsx` and its test.
4. `scripts/brand/persi-rename.mjs` and its test: the guard. `docs/studio/naming.md`: the record.

Rejected: renaming targets, schemes, the project and the Swift module too. It adds no OS-visible change, and it would break `@testable import SpecWithCode` in test files that open pull requests add, without a git conflict.

Risk: only a real TestFlight upload proves App Store Connect accepts the new `CFBundleName`; nothing keys on it, and the bundle ids are unchanged.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Keep target, scheme, project and module names → kept (reversible).
- D-02 Watch app is `PersiWatch.app`, not a second `Persi.app` → avoids two `Persi.app.dSYM` in one archive.
- D-03 Windows and Linux executable renames are not in this change → each needs an in-place update proof on its own runner.
### Open
- none

## Tasks

### T-01 Product names in the iOS specs
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/project.yml, repositories/anton-abyzov/specwithcode/apps/ios/project-watch.yml | Test: build both specs for the simulator and read the Info.plist of each bundle

### T-02 Tooling, workflow and docs paths
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/Tools/sim.sh, repositories/anton-abyzov/specwithcode/apps/ios/Tools/device.sh, repositories/anton-abyzov/specwithcode/apps/ios/Tools/watch.sh, repositories/anton-abyzov/specwithcode/apps/ios/Tools/shots.sh, repositories/anton-abyzov/specwithcode/apps/ios/Tools/device-matrix.sh, repositories/anton-abyzov/specwithcode/apps/ios/Tools/release.sh, repositories/anton-abyzov/specwithcode/apps/ios/README.md, repositories/anton-abyzov/specwithcode/apps/ios/Makefile | Test: git grep -nE 'SpecWithCode(Watch)?\.app|process == "SpecWithCode"' apps/ios .github returns nothing

### T-03 Full Disk Access host match
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/access/FullDiskAccess.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/access/FullDiskAccess.test.tsx | Test: vitest run apps/web/src/components/access/FullDiskAccess.test.tsx

### T-04 Brand audit guard and naming record
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/scripts/brand/persi-rename.mjs, repositories/anton-abyzov/specwithcode/scripts/brand/persi-rename.test.mjs, repositories/anton-abyzov/specwithcode/docs/studio/naming.md | Test: node --test scripts/brand/persi-rename.test.mjs

### T-05 Simulator proof: build, tests, launch, upgrade
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: .specweave/increments/2089-persi-app-process-name/reports/verify-sim.md | Test: evidence in the report

### T-06 Review, CI, merge
- AC: AC-01 | Files: .specweave/increments/2089-persi-app-process-name/reports/review.md | Test: required checks green and the pull request merged
