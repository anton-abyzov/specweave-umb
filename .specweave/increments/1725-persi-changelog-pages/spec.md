# Persi changelog: short entries, generator, unlisted pages, RSS and daily approval

## Problem

Persi (formerly SpecWithCode) ships a build every six hours and promotes one to Latest about once a day, but users have no public place to see what changed. `specwithcode.com/changelog` ends at a 404 on `spec-weave.com/code/changelog`. The user-facing notes exist (259 bullets under Unreleased in `repositories/anton-abyzov/specwithcode/CHANGELOG.md`), but the median bullet is 704 characters, and GitHub release bodies are internal commit subjects with increment numbers. Research and the approved proposal: `.specweave/reports/threads/2026-12-08-persi-changelog-blog-research-proposal-49c7bc-9bed2a.md`. Anton approved building it on December 8, 2026 ("yes, start building, complete it all autonomously").

## Scope

In:

- a short entry format, one Markdown file per entry, validated at build time;
- a generator that turns `CHANGELOG.md` bullets shipped in a promoted (Latest) release into draft entries;
- an approve and drop script;
- unlisted index and entry pages at `/code/changelog/` on spec-weave.com, plus an RSS feed;
- the daily approval routine, which posts one decision card;
- a playbook-post template for the blog;
- a backfill of drafts.

Out:

- making the pages public (navigation link, sitemap, indexing). This waits for the final Orbit mark and Anton's approval card.
- any X post;
- the persi.dev move;
- screenshots of the app before it is renamed;
- in-app "What's new" changes.

## Acceptance Criteria

- [x] AC-01: An entry file under `docs-site/changelog/entries/` has front matter with `title` (70 characters max), `date`, `version`, `kind` (new, improved, fix or rollup), `tags`, `platforms`, `summary` (35 words max), `status` (draft, approved or dropped), `source` (PR, commit, bullet hash) and optional `image`, `docs` and `x`, followed by a body. The build fails with the file name and reason on any violation.
- [x] AC-02: `node docs-site/scripts/changelog/draft-entries.mjs --repo <specwithcode checkout>` writes one draft per Unreleased bullet whose commit is contained in a promoted (non-pre-release) GitHub release. It records that release as `version` and its date as `date`, never duplicates a bullet already captured, and with `--check` writes nothing and exits 0 only when new drafts are waiting.
- [x] AC-03: `node docs-site/scripts/changelog/review-entries.mjs approve|drop <slug…>` changes only the named entries, and `list` prints the drafts awaiting approval.
- [x] AC-04: The build renders `/code/changelog/` (entries grouped by week, with filter chips by tag) and `/code/changelog/<slug>/` (date, version, platforms, body, docs and PR links, a static X card only when `x` is set) from approved entries only, in English only. Each page carries `noindex`, is absent from the sitemap, the local search index and the navigation, and `verify-seo.mjs` asserts this.
- [x] AC-05: The build writes `/code/changelog/rss.xml` (RSS 2.0) from the same approved entries, with title, link, guid, date, description and categories. Its items and dates match the index.
- [x] AC-06: A daily SpecWithCode routine wakes only when `--check` finds new drafts. It polishes them in a pull request and asks Anton on one decision card. Only his answer approves or drops entries, and it never posts to X or makes the pages public.
- [x] AC-07: `docs-site/blog/_playbook-template.md` gives the playbook-post structure (problem, pattern, runnable skill with install line, evidence, related entries) and is excluded from the build. `docs-site/changelog/README.md` documents the workflow, the X embed rule and the launch gate.
- [x] AC-08: Merged to `develop` with CI green, deployed by the Pages workflow, and `https://spec-weave.com/code/changelog/` serves the unlisted page with `noindex` and is not in the live sitemap.

## Approach

**Plugin:** a local Docusaurus plugin, `docs-site/plugins/changelog-pages/`, modelled on `plugins/tutorial-pages`.

- `loadContent` reads and validates the entry files, using `gray-matter` (already in the lockfile).
- Routes are created only for the default locale.
- `postBuild` writes `rss.xml`.

**Body renderer:** a small, escaped Markdown subset (paragraphs, `##`, bullets, bold, code, links), so entries cannot inject HTML. It is unit-tested.

**Components:** `src/components/Changelog/` renders the pages with the Weave tokens already in `custom.css`.

**Keeping the pages unlisted:**

- `Head` sets robots to `noindex, follow`.
- Sitemap `ignorePatterns` gains `/code/changelog/**`.
- The search-local `ignoreFiles` option gains `/^code\/changelog/`.

**Generator:** `docs-site/scripts/changelog/` (`lib.mjs`, `draft-entries.mjs`, `review-entries.mjs`).

- It blames `CHANGELOG.md` once to find each bullet's commit.
- It takes the first promoted release containing that commit, from `gh release list --json tagName,isPrerelease,publishedAt` and `git tag --contains`.
- It drafts a title from the bold lead or the first clause, and a summary from the first sentences, capped at 35 words.
- The routine's agent rewrites both before the card.

**Rejected alternatives:**

- A second Docusaurus blog instance: its theme layout is a blog, its feed has no version or platform fields, and drafts would need `draft: true` handling per locale.
- A separate site: the persi.dev move is not ready.

**Risks:**

- The nine-locale build: routes are English-only.
- `verify-seo` strictness: assertions are extended, not loosened.

## Decisions

### Asked
- D-01 Build the proposal end to end → yes (Anton, December 8, 2026, via the coordinator).

### Defaulted (change any before sw-do)
- D-02 Host at `spec-weave.com/code/changelog/` and move to `persi.dev/changelog` with the stage 2 301s → default (reversible).
- D-03 Backfill lands as drafts; the first daily card asks Anton to approve it → default.
- D-04 Brand: the heading reads "What's new in Persi" with "formerly SpecWithCode"; no logo until the Orbit mark is final → default.

### Open
- none

## Review
- Track: project default (Gemini 4 Neon on Copilot first, then on Gemini CLI).

## Tasks

### T-01 Entry format, validation and body renderer
- AC: AC-01 | Files: repositories/anton-abyzov/specweave/docs-site/plugins/changelog-pages/entries.js, repositories/anton-abyzov/specweave/docs-site/plugins/changelog-pages/markdown.js, repositories/anton-abyzov/specweave/docs-site/src/components/Changelog/changelog.test.ts | Test: cd /Users/anton/.specwithcode/m4/scratch/2026-12-08-persi-changelog/specweave/docs-site && npx vitest run src/components/Changelog

### T-02 Generator and review scripts
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specweave/docs-site/scripts/changelog/lib.mjs, repositories/anton-abyzov/specweave/docs-site/scripts/changelog/draft-entries.mjs, repositories/anton-abyzov/specweave/docs-site/scripts/changelog/review-entries.mjs, repositories/anton-abyzov/specweave/docs-site/src/components/Changelog/generator.test.ts | Test: cd /Users/anton/.specwithcode/m4/scratch/2026-12-08-persi-changelog/specweave/docs-site && npx vitest run src/components/Changelog

### T-03 Unlisted pages and RSS
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specweave/docs-site/plugins/changelog-pages/index.js, repositories/anton-abyzov/specweave/docs-site/src/components/Changelog/ChangelogIndex.tsx, repositories/anton-abyzov/specweave/docs-site/src/components/Changelog/ChangelogEntry.tsx, repositories/anton-abyzov/specweave/docs-site/src/components/Changelog/changelog.module.css, repositories/anton-abyzov/specweave/docs-site/docusaurus.config.ts, repositories/anton-abyzov/specweave/docs-site/scripts/verify-seo.mjs | Test: curl -s https://spec-weave.com/code/changelog/rss.xml | grep -q '<rss version="2.0"'

### T-04 Backfill drafts, template and workflow docs
- AC: AC-02, AC-07 | Files: repositories/anton-abyzov/specweave/docs-site/changelog/entries/, repositories/anton-abyzov/specweave/docs-site/changelog/README.md, repositories/anton-abyzov/specweave/docs-site/blog/_playbook-template.md | Test: cd /Users/anton/.specwithcode/m4/scratch/2026-12-08-persi-changelog/specweave/docs-site && node scripts/changelog/review-entries.mjs list

### T-05 Daily approval routine
- AC: AC-06 | Files: repositories/anton-abyzov/specweave/docs-site/changelog/README.md | Test: test -f /Users/anton/.specwithcode/m4/scratch/2026-12-08-persi-changelog/specweave/docs-site/changelog/README.md

### T-06 Review, merge, deploy and verify
- AC: AC-08 | Files: .specweave/increments/1725-persi-changelog-pages/reports/ | Test: curl -s https://spec-weave.com/code/changelog/ | grep -q noindex
