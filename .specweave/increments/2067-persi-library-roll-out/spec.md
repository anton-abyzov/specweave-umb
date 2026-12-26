# Persi feature library roll-out: guides, pictures and videos for every main feature

## Problem

On December 26, 2026 Anton accepted `persi.dev/docs` as the home of Persi's docs and Shared Desktop as the pattern for every other feature ("Open it now, then roll out"). The library lists 511 features. What a reader still misses:

- 45 of the 128 main features have no guide at all, among them the built-in browser, sheets, slides, designs, project memory, Slack, Google and the phone and watch apps.
- Only Shared Desktop has pictures. 56 guides are text only.
- 18 pages stand in the wrong folder and 17 repeat another page, so a reader does not find them from the library.
- Three spec-weave.com tutorials still teach buttons that no longer exist (12 open corrections in increment 2059).

## Scope

In:

- Guides for the 45 main features without one: from the existing `docs/studio` text where it exists, new where it does not.
- Real pictures for the 12 features in the video list of increment 2059, then for the other main features.
- The 18 moves, 17 merges and 8 retirements listed in `2059-persi-feature-library/reports/inventory/pages.json`. Every old address keeps working or redirects.
- A tutorial draft and a Short draft for each of the 12 features, and a final Shared Desktop tutorial once Anton has recorded his voice.
- A check that stops the library from going out of date when the app changes.

Out:

- Publishing any video or post, paid final renders and HeyGen renders without Anton's yes for each.
- Moving the 14 Persi pages off spec-weave.com (they wait for the search check, at the end of February 2027).
- App code changes. A bug found while writing is reported.
- Linux Shared Desktop results before increment 2018 has recorded them.

## Acceptance Criteria

- [ ] AC-01: Every feature marked `lead` in `docs/library.json` links to a guide that exists on `persi.dev/docs`, leads with what it does for the reader, then steps, then limits.
- [ ] AC-02: Each of the 12 features in the video list has at least 2 real pictures on its page, from the current app on an isolated demo profile, with alt text and no private data.
- [ ] AC-03: The 18 moves, 17 merges and 8 retirements are done or listed with a reason, no link in the docs or in the app points to a missing page, no guide is missing from the library page (`keyboard-focus`, `thread-migration` and `workflow-capabilities` are today), and no public address answers 404.
- [ ] AC-04: Tutorial and Short drafts exist for the 12 features, each with script, captions and a frame check. Nothing is published without Anton's yes.
- [ ] AC-05: The 12 open corrections in the spec-weave.com tutorials are made or their pages are retired with a redirect.
- [ ] AC-06: A pull request in the app repository that removes or renames a settings page, route or command named in `docs/library.json` gets a failing or advisory check that names the entry.
- [ ] AC-07: GPT-6.3 Astra has reviewed each batch of guides against the code; no high finding is open.

## Approach

1. **Structure before writing.** Move and merge first, so each guide has its final address before it gets pictures.
2. **Write in batches by area**, each its own pull request: browser and devices; pages, sheets, slides and designs; reviews and code; assistant, Google, Slack and Telegram; skills, mods and MCP servers; phone and watch. A writer reads the code, a second reader checks each statement, Astra reviews the batch.
3. **Publish after each batch**: merge in the app repository, sync, merge and deploy persi-site.
4. **Pictures and films** use the capture tools in `2059-persi-feature-library/reports/rig/`. One feature at a time, in the order of the video list.

Rejected: writing all pages in one pull request (nobody can review it, and pages wait for each other).

Risks: the app releases every 6 hours, so labels change while pages are written. Every guide names no version, and AC-06 catches removed names.

## Decisions

### Asked
- Home and pattern accepted by Anton on December 26, 2026.

### Defaulted (change any before sw-do)
- D-01 Order: guides first, then pictures, then films. Text helps every reader; a film helps one feature.
- D-02 Reviewer: GPT-6.3 Astra, as Anton named for this work.

### Open
- Who speaks in each film: proposal in `2059-persi-feature-library/reports/recommendation.md`, asked film by film.

## Tasks

### T-01 Move, merge and retire pages, with redirects
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/docs/, repositories/anton-abyzov/persi-site/next.config.ts | Test: node repositories/anton-abyzov/persi-site/scripts/sync-docs.mjs --repo repositories/anton-abyzov/specwithcode --check

### T-02 Guides: browser, apps and devices; pages, sheets, slides and designs
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/docs/user/, repositories/anton-abyzov/specwithcode/docs/library.json | Test: npm --prefix repositories/anton-abyzov/persi-site test
**Dependencies**: T-01

### T-03 Guides: reviews, code and threads; project memory and instructions
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/docs/user/, repositories/anton-abyzov/specwithcode/docs/library.json | Test: npm --prefix repositories/anton-abyzov/persi-site test
**Dependencies**: T-01

### T-04 Guides: assistant, Google, Slack, Telegram; skills, mods and MCP servers; phone and watch
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/docs/user/, repositories/anton-abyzov/specwithcode/docs/library.json | Test: npm --prefix repositories/anton-abyzov/persi-site test
**Dependencies**: T-01

### T-05 Real pictures for the 12 features of the video list
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/docs/images/, repositories/anton-abyzov/specwithcode/docs/user/ | Test: npm --prefix repositories/anton-abyzov/persi-site test
**Dependencies**: T-02, T-03, T-04

### T-06 Tutorial and Short drafts
- AC: AC-04 | Files: .specweave/increments/2067-persi-library-roll-out/reports/video/ | Test: ls .specweave/increments/2067-persi-library-roll-out/reports/video/
**Dependencies**: T-05

### T-07 Fix or retire the outdated spec-weave.com tutorials
- AC: AC-05 | Files: repositories/anton-abyzov/specweave/docs-site/src/data/tutorials.json | Test: npm --prefix repositories/anton-abyzov/specweave/docs-site run build

### T-08 Check that names in the library still exist in the app
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/scripts/, repositories/anton-abyzov/specwithcode/.github/workflows/ | Test: node repositories/anton-abyzov/specwithcode/scripts/check-library.mjs

### T-09 Reviews and fixes, batch by batch
- AC: AC-07 | Files: .specweave/increments/2067-persi-library-roll-out/reports/reviews/ | Test: ls .specweave/increments/2067-persi-library-roll-out/reports/reviews/
**Dependencies**: T-02, T-03, T-04, T-05, T-06
