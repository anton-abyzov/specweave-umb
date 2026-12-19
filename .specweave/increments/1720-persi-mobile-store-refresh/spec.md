# Release the Persi mobile apps with a refreshed App Store listing and new screenshots

## Problem

The live iPhone listing still shows the product as it was before Persi. Audit on December 8, 2026 (public listing, US storefront, `https://apps.apple.com/us/app/specwithcode/id6824245458`, evidence in `~/.specwithcode/m4/evidence/app-store-listing-audit-2026-12-08/`):

- Name "SpecWithCode", subtitle "Steer your projects anywhere", category Developer Tools, version 0.1.10 released November 29, 2026.
- The description calls the assistant "Aide" ("Talk to Aide", "Aide is your personal assistant in SpecWithCode") and points to Settings > Connections, which the Settings regroup (1685) changes. It says "Learn more at spec-weave.com"; developer and privacy links go to spec-weave.com.
- All six screenshots (`01-aide-chat`, `02-drawer-projects`, `03-thread-approval`, `04-threads-overview`, `05-project-settings`, `06-settings-machines`) show the old "Aide" header and composer ("Ask Aide anything...") and the old settings layout. There are no iPad screenshots.
- The owner decided (memory `decision_persy_brand.md`): the iPhone and Android apps are named "Persi", App Store name "Persi: AI Agents & Assistant", subtitle "Formerly SpecWithCode" for 90 days, "specwithcode" kept in keywords, bundle ids `com.specwithcode.ios` and `com.specwithcode.android` never change, store listings are renamed, never replaced.

The owner (December 8, 2026): "release a new mobile application ... re-upload all images and photos, which really explain the current product better. Do it only after we apply the latest layout design changes for the tool itself. We still have some work pending to transform it into a standalone website ... like persi.dev."

## Gate (nothing is uploaded or submitted before both are done)

- G-1, current layout and design shipped: increment 1685 "Settings five areas" (status planned on December 8; M5 thread "Settings regroup into five areas") and 1709 "Models settings area" (planned) merged and in a released app build; the Persi rename (1692, 1706, 1712, completed) included in the iOS and Android builds.
- G-2, persi.dev standalone site live: stage 2 of the staged move (owner approved choice B on December 8): `/code/*` pages served on persi.dev with Cloudflare 301s, landing page first, Orbit logo final. Owner of that work: the Persi brand thread (delegated task `persi-brand-wordplay-site-2026-12-06`); no site increment exists yet. The final Orbit mark is not chosen yet, and the app icon may change with it.

Check both before T-03: `specweave-studio db query` / increment status for 1685 and 1709, `curl -sI https://persi.dev/` returns 200 with its own page (not the 302).

## Scope

In: iOS release under the existing app record (id 6824245458) with name, subtitle, description, keywords, What's New, support/marketing/privacy URLs on persi.dev, and a new iPhone 6.9" screenshot set (iPad set if the build supports iPad); the matching Google Play listing text and screenshots for `com.specwithcode.android`; screenshot sources committed so the set can be re-rendered. Out: bundle id or install id changes, a new app record, paid ads, the persi.dev site itself, the desktop app release (it releases from main every six hours).

## Acceptance Criteria

- [ ] AC-01: Both gate items are confirmed with evidence (increment status, released app version, `persi.dev` response) before anything is uploaded.
- [ ] AC-02: A new iPhone 6.9" screenshot set (6 to 8 images, 1320x2868 or 1290x2796) is captured from the current build with sample data: shows Persi (not Aide or Percy), the current Settings areas, the coordinator, a thread approval, and the software-factory side (several threads on several providers), each with a short caption; no real personal data.
- [ ] AC-03: The listing text reads Persi: name "Persi: AI Agents & Assistant", subtitle "Formerly SpecWithCode", description with no "Aide", "Percy" or old Settings paths, keywords keep "specwithcode", URLs on persi.dev (privacy URL answers 200).
- [ ] AC-04: A new iOS build with a version above 0.1.10 is uploaded, attached to the new version with the new screenshots and text, and submitted for review; App Store Connect shows "Waiting for Review" or later.
- [ ] AC-05: The Google Play listing for `com.specwithcode.android` has the same name, text and a matching screenshot set, and a new release is rolled out to production or submitted.
- [ ] AC-06: The public listings show the new name and screenshots after approval (lookup API and a headless page capture saved in `reports/`).

## Approach

1. Gate check (T-01). Read 1685 and 1709 status and the latest app release; `curl -sI https://persi.dev/`. Stop and report if either is not done.
2. Screenshot set (T-02). Use the existing pipeline: `pnpm screenshots:mobile --platform ios|android` (`scripts/mobile-showcase.ts`, runbook `docs/operations/mobile-app-store-screenshots.md`), or the `Mobile Showcase Screenshots` workflow, which uploads the `app-store-connect-screenshots` artifact. It renders fixture data (`SWCKit/Sources/SWCSync/FixtureEngine.swift`, Android `FixtureEngine`) that already says Persi; add shots for the new Settings areas and the multi-provider threads view if the pipeline lacks them.
3. Listing text (T-03): done in draft PR anton-abyzov/specwithcode#1426 (`apps/ios/docs/app-store.md`, `apps/android/play/listing/en-US/*.txt`). Recheck the Settings paths after 1685 ships. The app still says "SpecWithCode Connect", so the listing keeps that name until the app renames it.
4. Upload and submit (T-04, T-05): iOS through the documented release route in `apps/ios/docs/app-store.md` > Release (`make testflight`, then `asc release stage` and `asc review submit` with `ASC_LAUNCH_VERIFIED`), name, subtitle, text and screenshots set in App Store Connect; it needs no Chrome sign-in. Android through Play Console.
5. Verify (T-06).

Risks: the App Store name "Persi: AI Agents & Assistant" may be taken or rejected (check availability when editing the name; fallback "Persi: AI Assistant & Agents"). Apple may question "Formerly SpecWithCode" as a subtitle; fallback "Your assistant and agents". The PERSI trademark risk is accepted by the owner.

## Decisions

### Asked
- D-01 Wait for both gate items before uploading → yes (owner, December 8, 2026).
### Defaulted (change any before sw-do)
- D-02 Keep the existing app record and bundle ids; rename in place (from `decision_persy_brand.md`).
- D-03 Screens come from sample data in the Simulator, not the owner's real projects.
- D-04 Android listing and release are refreshed in the same increment.
### Open
- none

## Tasks

### T-01 Confirm the gate
- AC: AC-01 | Files: .specweave/increments/1720-persi-mobile-store-refresh/reports/gate-check.md | Test: gate-check.md shows 1685 and 1709 completed and released, and `curl -sI https://persi.dev/` returns 200

### T-02 Capture and frame the new screenshot sets
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/ios/store/screenshots, repositories/anton-abyzov/specwithcode/apps/android/play/listing/en-US/images | Test: images match the required sizes (`sips -g pixelWidth -g pixelHeight`), and `rg -i 'aide|percy'` over the caption sources finds nothing

### T-03 Write the Persi listing text (drafted in anton-abyzov/specwithcode#1426)
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/store/listing/en-US, repositories/anton-abyzov/specwithcode/apps/android/play/listing/en-US | Test: `rg -i 'aide|percy|settings > connections'` finds nothing; name and subtitle within 30 characters; privacy URL answers 200

### T-04 Upload and submit the iOS release
- AC: AC-04 | Files: .specweave/increments/1720-persi-mobile-store-refresh/reports/ios-submission.md | Test: App Store Connect shows the new version Waiting for Review, with a screenshot saved in reports/

### T-05 Upload and release Android
- AC: AC-05 | Files: .specweave/increments/1720-persi-mobile-store-refresh/reports/play-submission.md | Test: Play Console shows the release in review or rolled out, screenshot saved in reports/

### T-06 Verify the public listings
- AC: AC-06 | Files: .specweave/increments/1720-persi-mobile-store-refresh/reports/public-listing.md | Test: `curl -s "https://itunes.apple.com/lookup?id=6824245458"` returns trackName starting with "Persi"; headless page captures saved
