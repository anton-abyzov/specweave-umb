# Persi changelog page on persi.dev

## Problem

`https://persi.dev/changelog/` answers a 307 to GitHub Releases (`next.config.ts:10,33-38` in persi-site), whose notes are raw engineering commit lines under the old name. The curated changelog (48 approved entries, November 13 to December 13, 2026) lives only at `https://spec-weave.com/code/changelog/`. That page wears docs-site chrome, not persi.dev's. Every entry has the same weight, so 48 entries make about 11,000 px. The week rail does not stick, and fixes look like warnings. There is no kind filter, search, anchor or version per entry. Evidence: `~/.specwithcode/m4/scratch/2026-12-14-persi-changelog-page/research/` (`index-1440-fold.png`, `design.md`, `site-map.md`, `changelog-system.md`).

## Scope

In:
- A native, designed `/changelog/` index on persi.dev and one page per entry at `/changelog/<slug>/`.
- An RSS feed at `/changelog/rss.xml`.
- A sync script that copies the approved specweave entries into committed JSON.
- Launch-gated metadata (noindex, not in the sitemap or navigation) behind one flag.

Out:
- Making the page public (indexing, sitemap, nav and footer link). That waits for Anton's approval card.
- 301s from spec-weave.com.
- Entry screenshots.
- Translations: the page is English only.
- Changing the specweave daily routine.

## Acceptance Criteria

- [ ] AC-01: `node scripts/sync-changelog.mjs --repo <specweave checkout>` writes `src/content/changelog/entries.json` with every approved entry from `origin/develop`. It validates the entry schema and renders bodies with an escaping renderer that emits only `p h2 ul li strong code a`. It fails on an invalid entry.
- [ ] AC-02: `/changelog/` renders in the persi.dev shell (header, footer, theme switch). Entries are grouped by release week, with a sticky week rail showing the date range, versions and counts. Each week has three tiers: New entries as highlights, Improved as rows, Fixes as a compact rollup.
- [ ] AC-03: Kind filter (All, New, Improved, Fixed, with counts), topic filter and search. All three work client-side, live in the query string, collapse empty weeks, and show an empty state with "Clear filters". Without JavaScript every entry is visible.
- [ ] AC-04: Every entry has an `id` anchor and a copy-link control, and links to `/changelog/<slug>/`. That page shows the meta row (kind, date, version, platforms), the title, the summary, the rendered body, the PR link when present, earlier updates, and Download.
- [ ] AC-05: `/changelog/rss.xml` is valid RSS 2.0 with every approved entry, and both pages link it with `<link rel="alternate">`.
- [ ] AC-06: While `CHANGELOG_PUBLIC` is false, every changelog page carries `noindex` and is absent from `sitemap.xml`, the header and the footer. `/releases` and `/release-notes` still go to GitHub, and `/<locale>/changelog` goes 307 to `/changelog/`.
- [ ] AC-07: Tokens only (no hex in changelog CSS). It works in light and dark at 1440 and 390 px with no horizontal overflow or console errors, and has no glow shadows, gradients, emoji or pill radii. No visible "SpecWithCode".
- [ ] AC-08: `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass. The check scripts (`check-seo`, `check-links`, `check-headers`) pass against `next start`.

## Approach

Files, in persi-site (worktree `~/.specwithcode/m4/scratch/2026-12-14-persi-changelog-page/persi-site`, branch `1873-changelog-page`):
- `scripts/sync-changelog.mjs` and `scripts/changelog-lib.mjs`: front-matter parse (add `yaml` devDependency), validation and the escaping renderer, ported from specweave `docs-site/plugins/changelog-pages/{entries.js,markdown.js}`.
- `src/content/changelog/entries.json`: the committed snapshot.
- `src/site/changelog.ts`: types, loader, week grouping, `CHANGELOG_PUBLIC`.
- `src/app/(en)/changelog/page.tsx`, `src/app/(en)/changelog/[slug]/page.tsx` and `src/app/(en)/changelog/rss.xml/route.ts` (`force-static`).
- `src/views/Changelog*.tsx`, with a small client island for filters, search and copy link.
- `src/styles/changelog.css`.
- `next.config.ts` redirect changes, `tests/footer.test.ts` updates, and new `tests/changelog.test.ts`.

Key decisions:
- Committed JSON over a build-time fetch: deterministic, offline and reviewable.
- `/demo/`-style page outside `ROUTES`, so locales, OG and sitemap stay untouched.
- Week as the unit, because releases ship 3 to 6 times a day.

Risks:
- Redirects run before the filesystem, so the English `/changelog` rule must go.
- Footer test pins the redirects.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01: data source → committed JSON synced from specweave `origin/develop` (reversible).
- D-02: page stays noindex and unlinked until a separate approval card, per the 1725 launch gate.
- D-03: Fixes use the pass (green) colour with a check, not warn amber; Improved is neutral; New is iris.
- D-04: Entry slugs match spec-weave.com so a later 301 maps one to one.

### Open
- none

## Tasks

### T-01 Sync script and data
- AC: AC-01 | Files: repositories/anton-abyzov/persi-site/scripts/sync-changelog.mjs, repositories/anton-abyzov/persi-site/scripts/changelog-lib.mjs, repositories/anton-abyzov/persi-site/src/content/changelog/entries.json, repositories/anton-abyzov/persi-site/package.json, repositories/anton-abyzov/persi-site/tests/changelog.test.ts | Test: `npx vitest run tests/changelog.test.ts`

### T-02 Index, entry pages, feed and gate
- AC: AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/persi-site/src/site/changelog.ts, repositories/anton-abyzov/persi-site/src/app/(en)/changelog/, repositories/anton-abyzov/persi-site/src/views/Changelog*.tsx, repositories/anton-abyzov/persi-site/src/styles/changelog.css, repositories/anton-abyzov/persi-site/next.config.ts, repositories/anton-abyzov/persi-site/tests/footer.test.ts, repositories/anton-abyzov/persi-site/tests/changelog.test.ts | Test: `npm test && npm run build`

### T-03 Visual and gate verification
- AC: AC-07, AC-08 | Files: repositories/anton-abyzov/persi-site/scripts/gates.mjs, .specweave/increments/1873-persi-dev-changelog-page/reports/ | Test: `npm run typecheck && npm run lint && npm test && npm run build`, then the check scripts plus headless screenshots at 1440 and 390 px, light and dark.
