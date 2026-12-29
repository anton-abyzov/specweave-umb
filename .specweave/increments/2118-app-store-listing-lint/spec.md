# App Store submissions pass a listing lint and a review-readiness checklist

## Problem

Apple removes apps whose store listing uses third-party trademarks, and a fix then waits days in review where a reviewer misunderstanding can block it past the removal deadline. The audit of December 29, 2026 (`reports/2026-12-29-app-store-compliance-audit-december-97427a-e8ca38.md`) found that Persi for iPhone (App Store Connect app `6824245458`) is exposed the same way:

- 3 of 6 live iPhone screenshots show Claude, OpenAI and GitHub Copilot names and logos. They come from the bundled sample data, which App Review also sees through "Explore with sample data".
- The live App Review notes say no sign-in is needed, name thread groups and a button the build does not have, and understate permissions and data use. No demo account or demo video is attached.
- Nothing in the release flow checks any of this. Submitting is a hand-typed `asc review submit`, and `--copy-metadata-from` carries a dirty listing forward.
- `apps/ios/docs/app-store.md` is stale and contradicts itself.

## Scope

In: a listing lint with tests and a CI job; neutral iOS sample data; a corrected `app-store.md` with a pre-submission checklist; a submit script that runs the gates; a warning on the Expo screenshot harness doc; proposed clean copy for the owner.

Out: any change in App Store Connect (owner decides); Android listing screenshots (follow-up); the asc guard in the club apps repository (follow-up); the other 14 apps on the account (reported only); the privacy policy page and `PrivacyInfo.xcprivacy` (follow-up with the App Privacy label change).

## Acceptance Criteria

- [ ] AC-01: `node scripts/app-store-listing.mjs` fails with exit 1 and names the field and term when a third-party mark is planted in the name, subtitle, description, promotional text, keywords or What's New of an `asc metadata pull` directory or of the doc's text fences, and passes on the live 1.0.5 pull and on `apps/ios/docs/app-store.md`.
- [ ] AC-02: The lint allows Tailscale, Google and GitHub in the App Review notes fence only, allows Apple's own marks, and reports generic technical names such as `git` as warnings that fail only with `--strict`.
- [ ] AC-03: The lint fails when the iOS sample data that store visitors and App Review see names a third-party provider or model, and passes on the committed sample data.
- [ ] AC-04: The lint's tests and the doc lint run on pull requests that touch the listing doc, the sample data or the script, in their own job that feeds the PR Gate.
- [ ] AC-05: The sample data shown by "Explore with sample data" and used for store screenshots shows no third-party provider name, model name or logo; the provider list for picker tests stays available to tests; the focused Swift tests pass.
- [ ] AC-06: `apps/ios/docs/app-store.md` has one consistent set of answers: review notes that match the build, a screenshots rule, a What's New fence, the account and privacy answers in their own sections, and a pre-submission checklist (lint, notes match the build, demo account, demo video, URLs, same-day Resolution Center replies).
- [ ] AC-07: `make submit` in `apps/ios` runs the lint on the staged version, compares the staged review notes with the doc, checks the listing URLs, the demo account and the review attachment, and refuses to submit when one fails; `--dry-run` runs every check and submits nothing.
- [ ] AC-08: The Expo screenshot harness doc says its output is not store-ready.

## Approach

All code is in `repositories/anton-abyzov/specwithcode`.

1. `scripts/app-store-listing.mjs` and its test, modelled on `scripts/library-links.mjs`: no install needed, runs under `node --test` and Vitest. Inputs: `--metadata <asc metadata pull dir>`, `--doc <app-store.md>` (default), `--fixture <FixtureEngine.swift>` (default), `--notes <file>` for staged review notes, `--strict`. Doc fences are found by their `##` heading. The fixture is scanned outside `// listing-lint: off` and `// listing-lint: on` markers, which wrap test-only data.
2. `FixtureEngine.swift`: neutral thread identities and a short neutral model list for the sample scenario; the full provider list moves behind the markers and is used only by scenarios opened with launch arguments.
3. `app-store.md` rewritten; `Tools/submit.sh` and `make submit` added; harness doc warned.
4. `checks.yml`: a `listing` job with its own path trigger, added to the verdict job.

Rejected: linting the doc alone (the staged version is what Apple receives); banning Tailscale everywhere (the VPN paragraph answers a real rejection); putting the gate only in the local asc guard (three approved submissions bypassed it).

Risk: the Swift change touches fixtures many tests read. Tests are updated in the same task and run in the checks copy.

## Decisions

### Asked
- none before the build. One owner decision follows the merge: submit a new version with clean screenshots, notes, demo account, demo video and privacy label, or leave the live listing.
### Defaulted (change any before sw-do)
- D-01 `git`, `npm` and similar technical names are warnings, not failures → the live listing passes; the proposed keywords drop `git`.
- D-02 Sample threads show a neutral agent name and model "Default" with the app's own glyph → matches what the doc already promised.
- D-03 Tailscale, Google and GitHub are allowed in review notes only.
### Open
- none

## Tasks

### T-01 Listing lint, tests and CI job
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/scripts/app-store-listing.mjs, repositories/anton-abyzov/specwithcode/scripts/app-store-listing.test.mjs, repositories/anton-abyzov/specwithcode/package.json, repositories/anton-abyzov/specwithcode/.github/workflows/checks.yml | Test: cd repositories/anton-abyzov/specwithcode && node --test scripts/app-store-listing.test.mjs && node scripts/app-store-listing.mjs

### T-02 Neutral iOS sample data
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/FixtureEngine.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests | Test: swift test --package-path apps/ios/SWCKit --filter Fixture (in the checks copy)

### T-03 Listing doc, checklist and harness warning
- AC: AC-06, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/ios/docs/app-store.md, repositories/anton-abyzov/specwithcode/docs/operations/mobile-app-store-screenshots.md | Test: cd repositories/anton-abyzov/specwithcode && node scripts/app-store-listing.mjs

### T-04 Submit script with gates
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/ios/Tools/submit.sh, repositories/anton-abyzov/specwithcode/apps/ios/Makefile | Test: cd repositories/anton-abyzov/specwithcode/apps/ios && bash Tools/submit.sh --dry-run V=1.0.5

### T-05 Proposed listing for the owner
- AC: AC-06 | Files: .specweave/increments/2118-app-store-listing-lint/reports | Test: the report holds current and proposed review notes and the retaken screenshots, each viewed
