# iPhone privacy disclosures and account data handling

## Problem

The next App Store version of Persi adds iPad and updates the listing. Before that build, the app's privacy disclosures, its permission texts, its account data handling and the policy pages it links to are brought in line with each other and with what the App Privacy answers will say. Apple requires the answers, the privacy manifest, the permission texts and the linked policy to agree.

Working notes and the evidence behind each item are kept in this increment's `reports/` folder, which is not published.

## Scope

In: the privacy manifest of the iPhone and Watch apps; the microphone permission text; the consent step for voice features; account data handling in the relay when an account is deleted; the privacy section of `apps/ios/docs/app-store.md`; the privacy and account deletion pages the app links to.

Out: App Store Connect and the App Privacy answers themselves; any build upload or submission; authentication and sign-in; screenshots; closing increment 2118; statements that depend on facts the owner has not yet confirmed (those items stay open in Decisions).

## Acceptance Criteria

- [ ] AC-01: The privacy manifest of the iPhone and Watch apps declares the data types and reasons the App Privacy answers will state, and nothing the app does not do.
- [ ] AC-02: The microphone permission text names what the build can do with audio, and names no feature the store build does not ship.
- [ ] AC-03: A voice feature that uses an outside service asks the user once, in plain words, before first use, and stays off until the user agrees. The choice can be changed in Settings.
- [ ] AC-04: Deleting an account in the app removes the account's data from the relay as the account deletion page describes, and a test covers it.
- [ ] AC-05: The privacy section of `apps/ios/docs/app-store.md` matches AC-01 to AC-04, and `node scripts/app-store-listing.mjs --strict` passes.
- [ ] AC-06: The privacy and account deletion pages describe the iPhone, iPad and Watch apps as built. Sentences that need an unconfirmed fact are left unchanged and listed under Open.
- [ ] AC-07: Unit tests cover AC-03 and AC-04; the iPhone and Watch apps build; changed screens are run on a simulator and recorded as evidence. Nothing is claimed for a real device.

## Approach

1. Privacy manifest: `apps/ios/App/PrivacyInfo.xcprivacy` and the Watch target's manifest, from the draft answers in `reports/`.
2. Permission text: `apps/ios/project.yml` and `apps/ios/project-watch.yml`.
3. Voice consent: a one-time prompt in the voice settings flow (`apps/ios/SWCKit/Sources/SWCVoice`, `apps/ios/SWCKit/Sources/SWCFeatures`).
4. Account data: `infra/relay/src/account`, with a relay test.
5. Listing doc and policy pages, last, so they describe what was built.

Rejected: changing the App Privacy answers first and the app afterwards (the answers must describe a build that exists).

Risks: the relay change deploys when merged, so it is reviewed and merged on its own. Real-device behaviour can only be shown on a simulator here.

## Decisions

### Asked
- D-01 public planning text stays neutral; item detail stays in `reports/` → yes (user, December 29, 2026)
### Defaulted (change any before sw-do)
- D-02 the voice consent prompt is asked once per device and can be changed in Settings → once (reversible)
- D-03 the relay change ships as its own pull request → separate (reversible)
### Open
- Facts for the policy pages and the manifest that only the owner can confirm (list in `reports/`)
- Whether an extra `UserDefaults` reason code is required (Apple's page to be read)

## Tasks

### T-01 Privacy manifest
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/ios/App/PrivacyInfo.xcprivacy, repositories/anton-abyzov/specwithcode/apps/ios/Watch, repositories/anton-abyzov/specwithcode/apps/ios/project-watch.yml | Test: iPhone and Watch simulator builds exit 0 (in the checks copy)

### T-02 Microphone permission text
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/ios/project.yml, repositories/anton-abyzov/specwithcode/apps/ios/project-watch.yml | Test: cd repositories/anton-abyzov/specwithcode && node scripts/app-store-listing.mjs --strict

### T-03 Voice consent prompt
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests, repositories/anton-abyzov/specwithcode/apps/ios/App, repositories/anton-abyzov/specwithcode/apps/ios/UITests, repositories/anton-abyzov/specwithcode/apps/ios/docs/app-store.md | Test: swift test --package-path apps/ios/SWCKit --filter Voice (in the checks copy)

### T-04 Account data on deletion
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/infra/relay/src/account, repositories/anton-abyzov/specwithcode/infra/relay/src/persistence | Test: the relay's account tests (in the checks copy)

### T-05 Listing doc and policy pages
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/docs/app-store.md, repositories/anton-abyzov/specwithcode/apps/marketing/src/pages/privacy-policy.astro, repositories/anton-abyzov/specweave/docs-site/src/pages/privacy.md, repositories/anton-abyzov/specweave/docs-site/src/pages/delete-account.md | Test: cd repositories/anton-abyzov/specwithcode && node scripts/app-store-listing.mjs --strict

### T-06 Build, run on simulators and review
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/ios, repositories/anton-abyzov/specwithcode/infra/relay | Test: iPhone and Watch simulator builds exit 0; unit tests pass; independent review says ship
