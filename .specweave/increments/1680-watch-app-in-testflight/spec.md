# Apple Watch app in the TestFlight build

## Problem

On December 6, 2026 the owner wrote: "I want to install Percy or SpecWeaveCode ... to my Apple Watch right now." He cannot, without a cable and a development build.

The watch app merged on December 4, 2026 (PR #1224) as an opt-in build, defined in `repositories/anton-abyzov/specwithcode/apps/ios/project-watch.yml`. `apps/ios/Tools/release.sh` runs `xcodegen generate` without that spec, so no uploaded build contains it. A read-only check on m4 on December 6 found:

- The newest upload, build 60 (0.1.10, live on the App Store since November 29), has one bundle: `com.specwithcode.ios`.
- The bundle ids `com.specwithcode.ios.watchkitapp` and `com.specwithcode.ios.watchkitapp.widgets` are not registered in the Apple Developer account.
- The app has one TestFlight group, `Internal`.
- The only watch install so far is a development copy, "SpecWithCode Dev" 0.1.9 (53), put on over USB from m1 on December 4.

## Scope

In: the release build (`make testflight`, `Tools/release.sh`) includes the watch app and its complication; the two watch bundle ids are registered and signed; one TestFlight build with the watch app is uploaded to the Internal group; a watch simulator smoke test runs before the upload; the owner gets exact install steps.

Out: an App Store submission for review (the watch app reaches the store with the next reviewed version, a separate guarded step); watch App Store screenshots and metadata; changes to the watch app's behaviour; the `.dev` bundle ids (development signing registers them on demand); plain `make project`, which keeps leaving the watch out for day-to-day iPhone work.

## Acceptance Criteria

- [x] AC-01: `Tools/release.sh` generates the project from `project-watch.yml`, so the archive it builds embeds `SpecWithCodeWatch.app` (with the `SpecWithCodeWatchWidgets` extension) under `SpecWithCode.app/Watch/`, and the watch app and extension carry the same version and build number as the iPhone app.
- [x] AC-02: `com.specwithcode.ios.watchkitapp` and `com.specwithcode.ios.watchkitapp.widgets` are registered for team `NMCB2JZ7QG`, and the exported `.ipa` is signed for App Store distribution for all three bundles.
- [x] AC-03: Before the upload, `make watch-build` and `make watch-roundtrip` pass on a paired iPhone and Watch simulator, with the screenshots and `roundtrip.json` kept as evidence.
- [x] AC-04: A build above 60 is uploaded, reaches `VALID`, is in the Internal TestFlight group, and `asc build-bundles list` for it shows the iPhone app and the watch app.
- [x] AC-05: `apps/ios/README.md` and the comments in `project-watch.yml` and the `Makefile` say that the release build includes the watch app and `make project` alone does not.
- [x] AC-06: The change is merged through a pull request reviewed by Gemini 4 Neon, and nothing is submitted for App Store review.

## Approach

1. `apps/ios/Tools/release.sh`: `xcodegen generate --spec project-watch.yml`. The `xcodebuild archive` call already passes `MARKETING_VERSION` and `CURRENT_PROJECT_VERSION` on the command line, which applies to every target, so the three bundles share one version. `STUDIO_CODE_SIGN_ENTITLEMENTS` reaches only the iPhone target: both watch targets set `CODE_SIGN_ENTITLEMENTS: ""`.
2. Signing: the watch app holds no sign-in and talks to the phone over WatchConnectivity, which needs no entitlement and no App Group. So the two bundle ids are registered with no capabilities (`asc bundle-ids create`, or by `-allowProvisioningUpdates` with the API key during the archive). Automatic signing creates the profiles at archive and export.
3. Version: 0.1.10 is live, so its train is closed. The build goes up as 0.1.11 with the next free build number (61 unless App Store Connect is ahead).
4. Smoke first: `Tools/watch.sh build` and `roundtrip` (Debug, simulators, no window), then archive, export, upload, wait, add to Internal.
5. Fix what App Store validation of a watch bundle turns up (icon, Info.plist keys, extension keys) in `project-watch.yml`, in the same pull request.

Risks: the first store-signed watch archive has never been built, so validation errors are likely and each costs an archive (about 10 minutes). `SWC_WATCH` turns on the phone side of the watch link (`App/WatchLink.swift`) for every TestFlight user from this build on; it is idle without a paired watch app.

Rejected: a second, watch-only release script (two paths to drift); a `WATCH=0` switch on `make testflight` (nobody needs a release without it); installing the development copy again (needs the cable and the phone unlocked, and shows "SpecWithCode Dev").

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 The watch app ships in every release build from now on, with no switch (reversible: one line in `release.sh`).
- D-02 No App Group and no capabilities on the watch bundle ids (reversible: capabilities can be added later).
- D-03 Upload as 0.1.11; `project.yml` defaults stay as they are, since the release passes the version on the command line.
### Open
- none

## Tasks

### T-01 Release build generates with the watch spec, docs say so
- AC: AC-01, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/ios/Tools/release.sh, repositories/anton-abyzov/specwithcode/apps/ios/project-watch.yml, repositories/anton-abyzov/specwithcode/apps/ios/Makefile, repositories/anton-abyzov/specwithcode/apps/ios/README.md] | Test: `grep -n "project-watch.yml" apps/ios/Tools/release.sh` and, after T-04, `ls build/release/<v>-<b>/SpecWithCode.xcarchive/Products/Applications/SpecWithCode.app/Watch/SpecWithCodeWatch.app/PlugIns`

### T-02 Watch simulator smoke test
- AC: AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/ios/Tools/watch.sh] | Test: `make watch-build && make watch-roundtrip` in `apps/ios` on a Mac with Xcode 27.2

### T-03 Register the watch bundle ids
- AC: AC-02 | Files: [] | Test: `asc bundle-ids list --paginate` shows both ids

### T-04 Archive, export, upload to TestFlight Internal
- AC: AC-02, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/ios/project-watch.yml] | Test: `make testflight V=0.1.11 B=<next>` exits 0, then `asc build-bundles list --build <id>` shows the watch bundle

### T-05 Pull request, Gemini 4 Neon review, merge
- AC: AC-06 | Files: [] | Test: `gh pr view <n> --json state,mergedAt` shows MERGED after a Neon verdict of ship
