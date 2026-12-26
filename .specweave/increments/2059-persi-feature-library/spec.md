# Persi feature library: every feature with real pictures, short text and videos

## Problem

On December 26, 2026 Anton asked whether unattended viewing of a Linux computer can be set up remotely, and the docs gave no clear, visual answer. He asked for "the full library so that it's really clear which features we have", with "images, screenshots, maybe even some video tutorials", written "in a really promotive way".

What exists today:

- `repositories/anton-abyzov/specwithcode/docs`: 170 Markdown files, 0 images, 0 videos. User pages and maintainer notes are mixed (`docs/studio` holds both), so a reader cannot tell which features Persi has.
- `repositories/anton-abyzov/specweave/docs-site`: 14 Persi pages in `docs/studio` and 22 published guides in `src/data/tutorials.json` on spec-weave.com. Some recordings still show the old name SpecWithCode.
- `repositories/anton-abyzov/persi-site`: no docs section. The header links to spec-weave.com for docs.

## Scope

In (this increment, phase 1):

- One feature inventory taken from the shipped app (settings, screens, commands, release notes), with every feature mapped to its page, screenshot, video and status, and a disposition for all 170 + 14 + 22 existing files.
- Text corrections for existing user pages that the inventory proves wrong against the current app.
- A recommendation for the public home and the channel mix, with our own numbers.
- One complete sample, Shared Desktop: page, real screenshots, video draft, Short draft, on the proposed home.
- A capture rig that shows the real app on an isolated demo profile, reusable for the other features.

Out:

- The roll-out to every feature: a second increment, created when Anton accepts the sample.
- Any public video or social post, paid final render or HeyGen render. Each needs Anton's yes.
- Moving or redirecting the 14 spec-weave.com pages (stage 3 of the December 8 plan, tied to search clicks).
- Linux Shared Desktop results: the live proof belongs to increment 2018.
- App code changes. A bug found while reading is reported, not fixed here.

## Acceptance Criteria

- [x] AC-01: `reports/inventory/features.json` lists every user-facing feature with a plain name, one-line benefit, area, code evidence (path:line at a named commit), platforms, its current page, and status correct, outdated, missing or internal. Every Settings page, app route, CLI command and `CHANGELOG.md` heading is covered by a feature or listed as skipped with a reason.
- [x] AC-02: `reports/inventory/pages.json` holds one row for each of the 170 app docs, 14 public pages and 22 published guides: audience, accuracy verdict, evidence for each wrong claim, and disposition keep, update, merge, move or retire. A script checks that no file is missing or listed twice.
- [x] AC-03: Each claim found wrong in a user page is corrected in a merged pull request or listed as open with its reason. `docs/README.md` leads to every user page.
- [x] AC-04: `reports/recommendation.md` names one public home and one channel mix, each with reasons, sources and what would change the choice.
- [x] AC-05: The Shared Desktop sample page has at least 3 real screenshots from the current app on an isolated demo profile with no private data, leads with the benefit, then steps, then limits, and says plainly that the first approval on a Linux computer needs its administrator password and cannot be granted from a distance. It claims no Linux result that increment 2018 has not recorded.
- [x] AC-06: A 16:9 tutorial draft and a 9:16 Short draft for Shared Desktop exist with script, captions and a frame check. Every app screen in them is a real capture; diagrams are clearly drawn as diagrams. Nothing is published.
- [x] AC-07: The sample page renders on the proposed home at 1440 px and 390 px, light and dark, with working links and alt text, on a build that is not public until Anton accepts it.
- [x] AC-08: GPT-6.3 Astra has reviewed the inventory, the page corrections and the sample; every finding is checked against the code and fixed or answered.

## Approach

1. **Inventory from the app outwards.** Readers go through the shipped code by area (settings pages, routes, CLI, desktop, mobile, server features) and the changelog; other readers check each document against the code. Two independent passes meet in one list, and a completeness check compares it with machine-made lists of settings pages, routes and commands.
2. **One source.** `docs/user` in the app repository stays the source of the text, because it changes in the same pull request as the feature. The public library is built from it, not written twice.
3. **Capture rig.** A private server on its own data folder and port, an isolated home, a small demo repository, headless Chromium. Never the live data folder.
4. **Sample first.** Shared Desktop goes through the whole route. The pattern rolls out only after Anton accepts it; text corrections do not wait.

Rejected: writing the pages by hand on the public site (they drift from the app); mock-ups of app screens; generated pictures as proof.

Risks: the app releases every 6 hours, so a capture can age. Each picture records the version it came from.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Split: this increment ends with the accepted sample; the roll-out is a second increment (reversible).
- D-02 Reviewer: GPT-6.3 Astra, named by Anton for this work.
- D-03 First sample: Shared Desktop on a Mac, with Linux described from the docs only.

### Open
- Public home: recommendation in AC-04, Anton can overrule it.

## Tasks

### T-01 Feature inventory from the shipped app
- AC: AC-01 | Files: .specweave/increments/2059-persi-feature-library/reports/inventory/ | Test: python3 .specweave/increments/2059-persi-feature-library/reports/inventory/check.py features

### T-02 Check every existing page and guide against the app
- AC: AC-02 | Files: .specweave/increments/2059-persi-feature-library/reports/inventory/ | Test: python3 .specweave/increments/2059-persi-feature-library/reports/inventory/check.py pages

### T-03 Correct the wrong claims in the user docs
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/docs/, repositories/anton-abyzov/specweave/docs-site/docs/studio/ | Test: python3 .specweave/increments/2059-persi-feature-library/reports/inventory/check.py links
**Dependencies**: T-02

### T-04 Recommend the public home and channels
- AC: AC-04 | Files: .specweave/increments/2059-persi-feature-library/reports/recommendation.md | Test: test -s .specweave/increments/2059-persi-feature-library/reports/recommendation.md

### T-05 Capture rig on an isolated demo profile
- AC: AC-05 | Files: .specweave/increments/2059-persi-feature-library/reports/rig/ | Test: node .specweave/increments/2059-persi-feature-library/reports/rig/shoot.mjs --self-test

### T-06 Shared Desktop sample page on the proposed home
- AC: AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/docs/, repositories/anton-abyzov/persi-site/src/ | Test: npm --prefix repositories/anton-abyzov/persi-site test
**Dependencies**: T-05

### T-07 Shared Desktop tutorial draft and Short draft
- AC: AC-06 | Files: .specweave/increments/2059-persi-feature-library/reports/video/ | Test: ffprobe -v error .specweave/increments/2059-persi-feature-library/reports/video/shared-desktop/tutorial-draft.mp4
**Dependencies**: T-05

### T-08 GPT-6.3 Astra review and fixes
- AC: AC-08 | Files: .specweave/increments/2059-persi-feature-library/reports/reviews/ | Test: ls .specweave/increments/2059-persi-feature-library/reports/reviews/
**Dependencies**: T-01, T-02, T-03, T-06, T-07
