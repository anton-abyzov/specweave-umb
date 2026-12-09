# Persi mobile apps: rename the iPhone and Android apps and their store listings

## Problem

The owner, December 9, 2026: "From now on, it's Persi everywhere ... and the mobile application we submitted." (memory `decision_persi_final_icon_and_rebrand.md`, `decision_persy_brand.md`). The native iPhone app (`apps/ios`) and Android app (`apps/android`) still show "SpecWithCode" on the home screen and in their own screens, and the store listings still read SpecWithCode.

Store state checked December 9, 2026:

- App Store Connect, app `6824245458` (`com.specwithcode.ios`): 0.1.10 Ready for Distribution (live since November 29, 2026); no version in review or in preparation; the last review submission is Complete. TestFlight holds 0.1.11 (61, 62), uploaded December 5, never submitted.
- Google Play Console, `com.specwithcode.android`: production 0.2.2 (version code 4) on full rollout since November 5, 2026; internal testing 0.2.1 (3); Publishing submissions 0; managed publishing off.

So nothing waits on Apple or Google today; the rename goes on the next version of each app.

## Scope

In: the home-screen name "Persi" (iOS `CFBundleDisplayName` for the app, Watch app and Live Activity; Android `android:label`), in-app visible strings (SpecWithCode, SpecWithCode Connect → Persi, Persi Connect; one "formerly SpecWithCode" on the welcome screen), the gold accent per the December 9 rule (iris stays primary; gold for active, selected, badges, markers; deep gold on light surfaces), the E-rise icon from the icon kit once it exists, the store listing sources (`apps/ios/docs/app-store.md`, `apps/android/play/listing/en-US/*`), the next store versions with the Persi metadata.

Out: bundle ids `com.specwithcode.ios`, `com.specwithcode.android`, Kotlin packages, Xcode project, target and scheme names, signing, app groups, keychain service and access groups, push topics, URL schemes, storage keys, wire values, server URLs; the Expo app `apps/mobile` (not shipped to the stores); the desktop app and web UI (increment 1740 and the m4 desktop thread); persi.dev.

## Acceptance Criteria

- [x] AC-01: The iOS Release build shows "Persi" under its home-screen icon (Debug "Persi Dev"); the Watch app and Live Activity read Persi; Android release and debug labels read "Persi" and "Persi Dev". Screenshots of both home screens are saved in `reports/`.
- [x] AC-02: No user-visible "SpecWithCode" remains in `apps/ios` and `apps/android` screens, notifications, permission prompts, Siri phrases or widgets, except the single "formerly SpecWithCode" note; a grep audit with a keep list proves it.
- [x] AC-03: No install identifier changes: bundle ids, application id, namespace, entitlements, app groups, keychain groups, push topics, URL schemes and storage keys are byte-identical to `origin/main` (diff check).
- [x] AC-04: An upgrade over the current `main` build keeps the paired or signed-in state and local data on the iOS Simulator and the Android emulator (install old, set up, install new over it, relaunch, still connected); evidence in `reports/upgrade.md`.
- [x] AC-05: Gold accent: iOS Weave tokens and the Android theme gain gold (Weave `wv-accent`, `#7A5800` light, `#FFD15C` dark) used for active, selected, badge and marker states; iris stays the primary action colour; light-surface text contrast is at least 4.5:1.
- [x] AC-06: The E-rise icon kit (from M5, `final-icon/`) replaces the iOS App Icon, Watch icon, Android adaptive and legacy launcher icons and the Play store icon, with the pixel-fitted small cuts where the kit has them.
- [x] AC-07: iOS `make test-core` and app-shell tests, Android unit tests and lint pass; CI required checks are green on the pull request.
- [x] AC-08: Store sources read Persi: App Store name "Persi: AI Agents & Assistant", subtitle "Formerly SpecWithCode", keywords keep "specwithcode"; Play title and descriptions match.
- [ ] AC-09: The next App Store version and the next Play release carry the Persi name, subtitle, keywords, icon and screenshots; `reports/stores.md` records exactly what changed and what waits on Apple or Google.
- [x] AC-10: The pull request passed Gemini 4 Neon review rounds (Copilot, then Gemini CLI) with no open blocker and merged with required CI green; commits carry no AI attribution.

## Approach

1. Map every brand site (workflow, read-only) and classify visible text vs identifiers.
2. Names and strings first (icon kit not ready): `project.yml` and `project-watch.yml` display names, `Info.plist` usage strings, String Catalogs and SwiftUI literals in `SWCKit`, App Intents, Live Activity; Android `strings.xml`, manifest labels, Compose literals, notification channel names (ids stay). Tests that assert old strings move with them.
3. Gold accent tokens on both platforms, applied to active and selected states only.
4. Icon swap when the kit lands (studio_file_transfer from M5).
5. Build, simulator and emulator screenshots, upgrade test, full tests.
6. Pull request, review rounds, merge.
7. Stores: create the next iOS version and set its metadata through the App Store Connect API (`asc`); upload the Persi build to TestFlight; Play listing and a new release through the owner's Chrome. Submit for review once the Persi build is verified.

Rejected: renaming Xcode targets or the Android namespace (changes paths and identities for no visible gain); a new store record (loses users and reviews).

Risks: Apple may reject "Formerly SpecWithCode" as a subtitle (fallback "Your assistant and agents"); the store name may be taken (fallback "Persi: AI Assistant & Agents"); Siri phrases must keep the application name token.

## Decisions

### Asked
- D-01 Persi everywhere, including the submitted mobile apps (owner, December 9, 2026).
- D-02 Store name "Persi: AI Agents & Assistant", subtitle "Formerly SpecWithCode" for 90 days, "specwithcode" kept in keywords (owner, `decision_persy_brand.md`).
- D-03 Install identifiers never change (owner, December 6 and 9, 2026).
### Defaulted (change any before sw-do)
- D-04 `apps/mobile` (Expo) is not shipped to either store and stays out of scope.
- D-05 The welcome screen carries the single "formerly SpecWithCode" note.
- D-06 This increment supersedes the listing work of 1720 and PR #1426; 1720's gate on persi.dev is replaced by the owner's December 9 instruction.
### Open
- none

## Tasks

### T-01 Map the brand sites
- AC: AC-02, AC-03 | Files: .specweave/increments/1751-persi-mobile-app-rebrand/reports/inventory.md | Test: inventory lists each site with class and replacement

### T-02 iOS names and strings
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios | Test: cd apps/ios && make test-core

### T-03 Android names and strings
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/android | Test: cd apps/android && ./gradlew testDebugUnitTest lintDebug

### T-04 Gold accent on both platforms
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave, repositories/anton-abyzov/specwithcode/apps/android/app/src/main | Test: contrast check in reports/accent.md

### T-05 E-rise icons
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/App/Assets.xcassets, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/res | Test: simulator and emulator home-screen screenshots in reports/

### T-06 Build, screenshots, upgrade test, tests
- AC: AC-01, AC-04, AC-07 | Files: .specweave/increments/1751-persi-mobile-app-rebrand/reports/upgrade.md | Test: reports/upgrade.md shows connected state after upgrade on both platforms

### T-07 Store listing sources
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/ios/docs/app-store.md, repositories/anton-abyzov/specwithcode/apps/android/play/listing/en-US | Test: name and subtitle within 30 characters; rg -i 'aide|percy' finds nothing

### T-08 Pull request, review, merge
- AC: AC-10 | Files: .specweave/increments/1751-persi-mobile-app-rebrand/reports/review.md | Test: gh pr view shows MERGED with required checks green

### T-09 Store versions
- AC: AC-09 | Files: .specweave/increments/1751-persi-mobile-app-rebrand/reports/stores.md | Test: asc versions list shows the new version with Persi metadata; Play Console shows the Persi listing
