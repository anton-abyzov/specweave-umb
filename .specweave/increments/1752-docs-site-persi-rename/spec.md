# Rename SpecWithCode to Persi across the spec-weave.com docs site

## Problem

spec-weave.com (repo `anton-abyzov/specweave`, `docs-site/`, branch `develop`) is the only GitHub Pages site still saying SpecWithCode: `/code/`, the compare pages, the docs and the 8 locale `code.json` files, about 3,000 mentions in 200 files. Tests assert them. The app, README, repo metadata and social pages are moving to Persi (increments 1740, 1751). Left as is, `persi.dev` redirects to a page that says SpecWithCode. Source: increment 1740 `reports/remaining-work.md`.

## Scope

In: replace the product name in `docs-site/` text, locale files, compare pages and the tests that assert them; keep the `/code/` URL working (redirect or alias); update the status component label if still old. Out: the SpecWeave product name (stays), third-party notices and license text (stay), app code, persi.dev site, translated phrasing beyond the name swap.

## Acceptance Criteria

- [x] AC-01: No user-visible "SpecWithCode" remains in `docs-site/` output except in notices, license text and a single "formerly SpecWithCode" line.
- [x] AC-02: All 8 locales `code.json` use Persi and the docs-site build and its tests pass.
- [x] AC-03: Old `/code/` URLs still resolve, and persi.dev's target page says Persi.
- [x] AC-04: SpecWeave remains named correctly; the page never says Persi started from or was built on T3 Code.

## Approach

Inventory with grep, scripted replace on a branch of `specweave` `develop`, keeping notices. Update asserting tests in the same commit. Build the site and run its tests. Merge when required CI is green. Land after the app rebrand (1751) naming is final, but start now: the name is decided.

## Decisions

### Asked
- D-01 who owns the docs rename → new increment now (owner, recommended option).
### Defaulted (change any before sw-do)
- D-02 keep `/code/` URL as alias → yes (reversible).
### Open
- none

## Tasks

### T-01 Inventory and replace in docs-site
- AC: AC-01 | Files: repositories/anton-abyzov/specweave/docs-site/ | Test: grep -ri specwithcode docs-site/docs docs-site/src | wc -l shows only allowed lines

### T-02 Locales and tests
- AC: AC-02 | Files: repositories/anton-abyzov/specweave/docs-site/i18n/, repositories/anton-abyzov/specweave/tests/ | Test: npm --prefix repositories/anton-abyzov/specweave run test:unit:fast

### T-03 URL alias and verify
- AC: AC-03 | Files: repositories/anton-abyzov/specweave/docs-site/ | Test: build the site and fetch /code/ and persi.dev target headless
