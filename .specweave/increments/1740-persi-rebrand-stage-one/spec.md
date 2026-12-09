# Persi rebrand stage 1: rename the app's visible text and prepare the repository rename

## Problem

The owner renamed the product to **Persi** (memory `decision_persy_brand.md`; December 9, 2026: "make sure to rebrand everything ... Everything should be shifted into Persi's direction"). The assistant is already called Persi inside the app (increments 1692, 1706, 1712, 1730), but the app around it still says SpecWithCode. Checked on `origin/main` of `anton-abyzov/specwithcode` on December 9, 2026 (commit `9a8abdc95`, app 1.1.66), counting lines outside test files:

- `apps/web/src` 4,415 mentions in 393 files, `apps/server/src` 1,173 in 431, `apps/desktop/src` 248 in 66, `packages` 229 in 83, `scripts` 619 in 141, `docs` 948 in 129.
- `apps/desktop/package.json` has `"productName": "SpecWithCode"`; the window title, About panel and macOS usage descriptions follow it.
- No screen says "formerly SpecWithCode".

The GitHub repository is to be renamed `anton-abyzov/specwithcode` to `anton-abyzov/persi`. Installed desktop apps read releases from `api.github.com/repos/anton-abyzov/specwithcode/...` and would depend on GitHub's redirect for good. The repository name in a build comes from `GITHUB_REPOSITORY` or the checkout's origin at build time, so there is no code today that knows both names.

## Scope

In:

- an inventory of every old-brand string in the app repository, each classed (a) visible text, (b) identifier or path, (c) legal or third-party notice;
- the rename of class (a) to Persi in the web UI, desktop menus, window titles, About panel, notifications, CLI help and errors, onboarding, agent-facing prompts and tool descriptions, and docs text;
- the "formerly SpecWithCode" note in About and on the first-run screen only;
- the `productName` decision with evidence, and the display name;
- an updater that reads releases from `anton-abyzov/persi` when that repository serves them and from `anton-abyzov/specwithcode` otherwise;
- the repository rename runbook.

Out: renaming the repository itself (owner's decision card); bundle ids, app id, signing publisher, update feed identity, `~/.specwithcode`, npm package names, the `specweave-studio` and `specwithcode` commands; `apps/ios`, `apps/android`, `apps/mobile` and the store listings (increment 1720); `apps/marketing` and the websites (stage 2); `specwithcode.com` URLs; SpecWeave where it names the spec framework; past changelog entries.

## Acceptance Criteria

- [ ] AC-01: `reports/inventory.md` lists the count of old-brand strings per area and class, and a machine-written full list (file, line, class, reason) is saved beside it; the count is reproduced by one command.
- [ ] AC-02: The desktop updater on macOS, Windows and Linux reads releases from `anton-abyzov/persi` when it lists a usable release and from the repository the build names otherwise; a missing, empty, unreachable or rate-limited `persi` never shows an error and never stops the old feed; assets download from the repository that listed them; tests cover each case.
- [ ] AC-03: Other release readers that ship to users (`packages/shared/src/cliRelease.ts`, `scripts/studio-fleet/update_agent.py`, `scripts/install.sh`, `scripts/install.ps1`) either have the same fallback or are listed in the runbook as redirect-dependent with the check that proves the redirect.
- [ ] AC-04: Class (a) strings read Persi; a brand audit fails the build when a new user-visible "SpecWithCode" appears outside the keep list; "formerly SpecWithCode" appears in About and on the first-run screen and nowhere else in the UI.
- [ ] AC-05: No install identifier changes: bundle ids, app id, userData folder name, Keychain item name, release asset names, manifest product, URL scheme, launch agent labels, `~/.specwithcode`, npm names (checked by the existing identity tests and `scripts/studio-brand-audit.mjs`).
- [ ] AC-06: `reports/product-name-decision.md` records what a `productName` change does on each platform, what was tested in a scratch build, the choice, and what still reads SpecWithCode after it.
- [ ] AC-07: `reports/repository-rename-runbook.md` gives the condition (days a release with the new updater has been Latest), the command, the checks afterwards and the rollback.
- [ ] AC-08: Full checks pass through `specweave-studio checks run`; headless screenshots of the renamed UI in light and dark are saved in `reports/`.
- [ ] AC-09: Each pull request passed a Gemini 4 Neon review round with no open blocker and merged with required CI green; commits carry no AI attribution.

## Approach

Two pull requests, in this order.

1. **Updater pull request** (small, reviewed closely, ships first so the "days as Latest" clock starts). A resolver picks the release repository before any feed is built: candidates are `anton-abyzov/persi`, then the repository baked into the build. `persi` wins only when it answers 200 with a release that carries this platform's manifest. Every other answer (404, empty, offline, rate limit, 5xx) keeps the baked repository and is silent. The choice is cached for the session so a check costs no extra anonymous API call after the first. Used by `ElectronMacSwapUpdater` (macOS), `resolveUpdateFeed` (Windows, Linux) and the CLI release reader.
2. **Text pull request.** A codemod in `scripts/brand/` renames class (a) and writes the inventory, so a rebase is a re-run. It has an explicit keep list (identifiers, paths, asset names, userData folder, manifest product, protocol client names, recorded transcripts, notices, `specwithcode.com`). Tests are updated by the same run. `scripts/studio-brand-audit.mjs`, `AGENTS.md` and `docs/studio/naming.md` change in the same pull request. The display name ships here, so one release flips the brand.

`productName`: the 1.0.0 rename (`apps/desktop/src/updates/macBundleName.ts`, `LEGACY_BUNDLE_SUCCESSORS`, `apps/desktop/resources/windows/installer.nsh`, `docs/studio/naming.md`) is the prior evidence. A scratch macOS build decides whether a display name alone shows Persi in the menu bar, Dock, Finder, Spotlight and Launchpad. Windows and Linux cannot be run on M5; they are proven by the CI workflows or left unchanged with a proof limit.

Rejected: one pull request (the updater change would wait on a 1,000-file review); renaming the repository first (old installs would then depend on the redirect with no fallback in any released build); falling back on 404 only (a placeholder `persi` repository would then stop updates).

Risks: the text pull request conflicts with every other open pull request (mitigated by the re-runnable codemod and a fast merge); a literal used as a key or compared value gets renamed (mitigated by the keep list, the full test run and the identity tests).

## Decisions

### Asked
- D-01 Product name → Persi for the app and the assistant, never "Persi Studio" (owner, December 7 and 9, 2026).
- D-02 Staged move, stage 1 renames text in place; titles carry "(formerly SpecWithCode)" for 90 days (owner, December 8, 2026).
- D-03 Install identifiers never change (owner, December 6, 2026).
- D-04 Repository rename only after a release whose updater knows the new name; never create a new `specwithcode` repository (owner, December 8, 2026). The rename itself needs the owner's go on a decision card.
### Defaulted (change any before sw-do)
- D-05 Two pull requests, updater first.
- D-06 Keep `productName` unless a scratch build proves the rename safe on every platform; otherwise set the display name only.
- D-07 "SpecWithCode Connect" becomes "Persi Connect"; increment 1720's listing text follows.
### Open
- none

## Tasks

### T-01 Updater resolves the release repository
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/releaseRepository.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/releaseRepository.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/platformFeed.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/platformFeed.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/githubReleaseFeed.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/DesktopUpdates.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/electron/ElectronMacSwapUpdater.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/updates/releaseRepository.test.ts apps/desktop/src/updates/platformFeed.test.ts

### T-02 Other release readers
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/cliRelease.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/cliRelease.test.ts, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/update_agent.py, repositories/anton-abyzov/specwithcode/scripts/install.sh, repositories/anton-abyzov/specwithcode/scripts/install.ps1 | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/shared/src/cliRelease.test.ts

### T-03 Updater pull request reviewed and merged
- AC: AC-09 | Files: .specweave/increments/1740-persi-rebrand-stage-one/reports/review-updater.md | Test: gh pr view <number> --repo anton-abyzov/specwithcode --json state,mergedAt shows MERGED

### T-04 Repository rename runbook
- AC: AC-07 | Files: .specweave/increments/1740-persi-rebrand-stage-one/reports/repository-rename-runbook.md | Test: the runbook names the condition, the command, the checks and the rollback, and each command in it was dry-checked

### T-05 productName decision
- AC: AC-06 | Files: .specweave/increments/1740-persi-rebrand-stage-one/reports/product-name-decision.md, repositories/anton-abyzov/specwithcode/scripts/build-desktop-artifact.ts, repositories/anton-abyzov/specwithcode/apps/desktop/package.json | Test: a scratch macOS build's Info.plist and `mdls` output are quoted in the report

### T-06 Inventory and codemod
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/scripts/brand/persi-rename.mjs, repositories/anton-abyzov/specwithcode/scripts/brand/persi-rename.test.mjs, .specweave/increments/1740-persi-rebrand-stage-one/reports/inventory.md, .specweave/increments/1740-persi-rebrand-stage-one/reports/inventory.tsv | Test: cd repositories/anton-abyzov/specwithcode && node scripts/brand/persi-rename.mjs --report prints the counts in inventory.md

### T-07 Rename visible text
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src, repositories/anton-abyzov/specwithcode/apps/server/src, repositories/anton-abyzov/specwithcode/apps/desktop, repositories/anton-abyzov/specwithcode/apps/chrome-extension, repositories/anton-abyzov/specwithcode/packages, repositories/anton-abyzov/specwithcode/scripts, repositories/anton-abyzov/specwithcode/docs, repositories/anton-abyzov/specwithcode/AGENTS.md, repositories/anton-abyzov/specwithcode/README.md | Test: cd repositories/anton-abyzov/specwithcode && node scripts/studio-brand-audit.mjs

### T-08 Formerly note in About and first run
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopAppIdentity.ts, repositories/anton-abyzov/specwithcode/apps/web/src | Test: the focused tests for the About panel and the first-run screen pass and a grep finds "formerly SpecWithCode" in those two places only

### T-09 Full checks and screenshots
- AC: AC-08 | Files: .specweave/increments/1740-persi-rebrand-stage-one/reports/checks.md, .specweave/increments/1740-persi-rebrand-stage-one/reports/screenshots | Test: specweave-studio checks run exits 0 for lint, typecheck and tests; light and dark screenshots exist

### T-10 Text pull request reviewed and merged
- AC: AC-09 | Files: .specweave/increments/1740-persi-rebrand-stage-one/reports/review-text.md | Test: gh pr view <number> --repo anton-abyzov/specwithcode --json state,mergedAt shows MERGED

### T-11 Hand-over notes for 1720 and the website
- AC: AC-01 | Files: .specweave/increments/1740-persi-rebrand-stage-one/reports/remaining-work.md | Test: the report lists the mobile, store and website strings left, with counts
