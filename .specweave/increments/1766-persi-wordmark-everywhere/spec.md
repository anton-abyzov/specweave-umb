# Persi final wordmark and tagline in the app and its distribution

## Problem

Anton approved the final Persi brand on December 10, 2026 (`decision_persi_wordmark_and_tagline.md`): wordmark B "Signal slash" ("per/si"), tagline "One SI for all your work.", hero "One SI for your day and your code.". The same day he ruled that Persi is a new product (`decision_persi_clean_break.md`): no user-visible "SpecWithCode", "Spec With Code" or "formerly SpecWithCode" anywhere.

Today the wordmark exists only as a browser prototype set in live SF Pro text (`~/.specwithcode/m4/scratch/2026-12-10-brand-page/wm.html`), which cannot ship: Apple's licence forbids outlining SF Pro into artwork. The app shows the name as plain text beside the icon, has no tagline, and `origin/main` of the app repository still holds about 7,000 lines that mention SpecWithCode, an unknown share of them visible to users (App Store subtitle "Formerly SpecWithCode", store keyword, About, window titles, CLI help, installers, docs).

## Scope

In:

- A master wordmark kit of outlined vector paths at `~/.specwithcode/m4/evidence/persi-brand/wordmark-final/` (dark, light, mono, "/si" tab mark at 16/32/180/512, lockup with the E-rise icon, contact sheet, README), with the masters committed in the app repository's `assets/brand/`.
- App repository `repositories/anton-abyzov/specwithcode`, one PR: wordmark in the sidebar header, About, onboarding and splash, docs pages that show the logo, tab favicons; tagline and hero strings; installer art and metadata (macOS DMG, Windows installer, Linux package description, CLI banner); iPhone, Android and Expo in-app wordmark; store listing sources (App Store and Google Play subtitle, short description, description, keywords, screenshots that show the old name).
- Clean break: every user-visible "SpecWithCode" / "Spec With Code" / "formerly SpecWithCode" removed from the app, installers, docs shipped with the app and both store listings; a guard in `scripts/studio-brand-audit.mjs` (or a test) that fails on a new user-visible mention, with an allowlist for technical ids; a before/after count.
- Store resubmission of the iPhone and Android apps from the machine that holds signing (m1), as one submission together with the open App Review fix.

Out: bundle ids, app id, signing publisher, update feed, `~/.specwithcode`, repository name, npm package names, past release notes, third-party notices and licence grants; the app icon (stays E-rise); persi.dev and public social surfaces (other threads, they take the kit); Facebook and LinkedIn renames; any public post; Elena's iPhone.

## Acceptance Criteria

- [ ] AC-01: The kit folder holds outlined SVGs (no `<text>`, no stroke, no raster) for dark, light and mono wordmarks, the "/si" tab mark at 16, 32, 180 and 512 px, and a lockup with the E-rise icon, plus `contact-sheet.png` and a `README.md` listing each file and its use; the typeface is licensed for logo use and the contact sheet shows it beside the SF prototype.
- [ ] AC-02: The app repository keeps the wordmark masters in `assets/brand/`, the generator writes the wordmark components from them, and the brand audit checks the components carry the master's path data. Also (was AC-03, folded in word for word on December 29, 2026): The desktop and web app show the per/si wordmark in the sidebar header, About and onboarding, in the right colours for light and dark themes; the browser tab shows the "/si" tile; the dock, launcher and store icons are unchanged.
- [ ] AC-04: The tagline "One SI for all your work." and the hero "One SI for your day and your code." appear where the app, its marketing pages and package metadata state a tagline; no copy spells SI out, says "personal superintelligence" or claims Persi is smarter than its models.
- [ ] AC-05: Installers carry the wordmark and tagline (DMG background, Windows installer images, Linux package description, CLI banner) and install ids, bundle ids and data folders are byte-identical to before; the release check added in #1502 still passes.
- [ ] AC-06: The iPhone, Android and Expo apps show the wordmark in-app, and the listing sources in the repository carry the new subtitle, short description, description and keywords with no "SpecWithCode".
- [ ] AC-07: No user-visible "SpecWithCode", "Spec With Code" or "formerly SpecWithCode" remains in the app, installers, shipped docs and store listing sources; "from the makers of SpecWeave" stays; a guard fails when one is added and passes on the allowlisted technical ids; the report gives the before and after count.
- [ ] AC-08: The PR is reviewed by Gemini 4 Neon at extra high effort, blockers are fixed, required CI is green and the PR is merged.
- [ ] AC-09: The App Store and Google Play updates with the new wordmark and listing are submitted from m1 in one submission with the open review fix, or the report names what blocks it.

## Scope narrowed on December 29, 2026

Anton asked, through the M5 project coordinator, to see whether some criteria can be omitted or accepted as they are. The board agent chose the items below. Anton did not name them one by one. None of them counts as verified.

- Criterion AC-01, accepted as-is. The lockup files contain strokes, because they embed the E-rise app icon. The wordmark, "/si" and tab files have none. Nothing is deferred. Lives nowhere, dropped.
- Criterion AC-04, the clause "no copy spells SI out", omitted. The owner replaced it on December 10, 2026 with the rule to explain SI once per surface (`decision_persi_wordmark_and_tagline.md`). PR 1521 follows the new rule in the README, the app and the store texts. The old page `apps/marketing` does not explain SI. No workflow deploys it, and its home page address on specwithcode.com and specwithcode.dev redirects to persi.dev, which does. Lives nowhere, dropped.
- Criterion AC-05, the clauses "Windows installer images" and "CLI banner", omitted, and the tagline on the DMG background accepted as missing. The Windows installer has no image. The CLI prints no banner, and the install scripts print a plain "Persi" heading without the tagline. Both DMG backgrounds show the wordmark but not the tagline. Lives nowhere, dropped.
- Criterion AC-07, accepted as-is. A chat made from the command line before the rename can still show its saved label "SpecWithCode CLI". Saved labels stay as they were recorded. The label of a browser paired from the terminal still reads "specwithcode (opened from the terminal)" (`apps/server/src/cli/server.ts:91`), and the guard does not look for the lowercase command name. Lives nowhere, dropped.
- Criterion AC-08, the clause "at extra high effort", accepted as-is. Gemini 4 Neon reviewed all three pull requests and said ship, but the review files do not record that effort level. It stays unconfirmed. Lives nowhere, dropped.
- Criterion AC-09, the clause "in one submission", accepted as-is. Apple approved 1.0.0 first, so 1.0.1 was a separate submission. The commit of the Android build is not established. Receipt: `reports/store-submission.md`.

AC-03 was folded into AC-02 word for word, because a close allows eight criteria. Its text did not change.

## Approach

1. Kit: `build.mjs` with opentype.js outlines "per", the slash (a round-capped line converted to a filled stadium, leaning 14 degrees, the E-rise ring's `rot`) and "si" from Inter Display Bold 4.1 (OFL). Prototype geometry kept: 100-unit type, baseline 90, tracking -3, slash 7 wide from 92 to 14, "si" 30 after "r". Fitted 16 and 32 px tab cuts with a heavier slash.
2. App: a new `PersiWordmark` component (web and mobile) generated from `assets/brand/persi-wordmark.json` by the existing icon exporter; `StudioWordmark` (a square tile used in icon slots) stays as it is. Tab favicons move to the "/si" tile; app icons do not change.
3. Clean break: inventory every mention on `origin/main`, classify each as user-visible or technical, replace the visible ones with "Persi", and encode the classification as the guard's allowlist (paths and patterns for ids, imports, package names, data folders, past release notes, third-party notices).
4. Mobile and stores: code and listing sources in the same PR; the build and submission run on m1 in the thread that owns the open App Review issue, so there is one resubmission.

Rejected: outlining SF Pro (licence); widening `StudioWordmark` (it sits in 16 px icon slots); a second PR for the clean break (one PR per repository).

Risks: the release pins installer header strings (#1502); renaming a visible string that is also an id (window class, protocol, keychain service) would orphan installs, so every hit in an id position stays and is allowlisted.

## Decisions

### Asked
- D-01 Wordmark, tagline, hero, SI rules → approved by Anton on December 10, 2026 (`decision_persi_wordmark_and_tagline.md`).
- D-02 Remove every user-visible SpecWithCode mention; technical ids stay → Anton, December 10, 2026 (`decision_persi_clean_break.md`).
- D-03 Resubmit the store apps → approved by Anton (task brief).
### Defaulted (change any before sw-do)
- D-04 Typeface is Inter Display Bold (OFL), because SF Pro may not be outlined; Schibsted Grotesk Bold is the shown alternative → default (reversible; Anton sees both on the contact sheet).
- D-05 The tab tile uses the E-rise tile gradient (`#8E72E6`, `#5E3FB6`, `#28106A`) instead of the prototype's near-identical `#7b5cf0`, `#2a1a7a` → default.
- D-06 Store submission is handed to the m1 thread that holds signing and the open App Review fix → default.
### Open
- none

## Tasks

### T-01 Master wordmark kit
- AC: AC-01 | Files: .specweave/increments/1766-persi-wordmark-everywhere/reports/** | Test: `ls ~/.specwithcode/m4/evidence/persi-brand/wordmark-final/contact-sheet.png && ! grep -lE '<text|<image' ~/.specwithcode/m4/evidence/persi-brand/wordmark-final/svg/*.svg`

### T-02 Wordmark masters, generator and components in the app
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/assets/**, repositories/anton-abyzov/specwithcode/scripts/**, repositories/anton-abyzov/specwithcode/apps/web/**, repositories/anton-abyzov/specwithcode/apps/desktop/**, repositories/anton-abyzov/specwithcode/docs/** | Test: `node scripts/studio-brand-audit.mjs` and the affected web tests

### T-03 Tagline, hero, installers and CLI banner
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/**, repositories/anton-abyzov/specwithcode/packages/**, repositories/anton-abyzov/specwithcode/scripts/**, repositories/anton-abyzov/specwithcode/package.json | Test: the release self-checks and affected suites

### T-04 Mobile in-app wordmark and store listing sources
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/**, repositories/anton-abyzov/specwithcode/apps/android/**, repositories/anton-abyzov/specwithcode/apps/mobile/** | Test: affected mobile unit tests; listing files contain no "SpecWithCode"

### T-05 Clean break: remove user-visible SpecWithCode and add the guard
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/** | Test: `node scripts/studio-brand-audit.mjs` (guard) and the before/after count in reports/

### T-06 Review, CI and merge
- AC: AC-08 | Files: .specweave/increments/1766-persi-wordmark-everywhere/reports/** | Test: `gh pr checks` green and the PR merged

### T-07 Store resubmission from m1
- AC: AC-09 | Files: .specweave/increments/1766-persi-wordmark-everywhere/reports/** | Test: submission ids recorded in reports/

### T-08 Record the store receipt
- AC: AC-09 | Files: .specweave/increments/1766-persi-wordmark-everywhere/reports/store-submission.md | Test: `grep -q c997dcc3-70e8-48f4-a2ea-2cd3a4a47a72 .specweave/increments/1766-persi-wordmark-everywhere/reports/store-submission.md`
