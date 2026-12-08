<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=7ed64679f79f42dcb59dd61897902b8f2dd412e4 head=dad4f8c367192217fbe0e5ce31bbe01a3b91187c at=2026-12-08T23:32:54.232Z -->
# Review: 1725 Persi changelog pages (Close Review)
Verdict: ship · risk: low · 59 files · 0 findings
Reviewer context: cross-model fresh session (Gemini 4 Neon on Gemini CLI reviewing Claude Opus 5.5)
Reviewed commit: `dad4f8c367192217fbe0e5ce31bbe01a3b91187c` (`anton-abyzov/specweave` `develop`, PR #2363 squash-merge; identical tree to round 3 `fdbf803f9640d3e0e4e61a505f1b5fcf77b1f695`)

## Evidence

- `reports/verify.md`: PASS (December 8, 2026 at 23:27 UTC). Umbrella checks passed (`fleet-project-sync.py --self-test` 13/13, `test_handoff_evidence.py` 46/46, `timing.py --self-test` 17/17) and `repositories/anton-abyzov/specweave` `npm run test:unit:fast` passed (548 files, 10,577 tests).
- Tree equivalence: `git diff fdbf803f9640d3e0e4e61a505f1b5fcf77b1f695 dad4f8c367192217fbe0e5ce31bbe01a3b91187c` in `/Users/anton/.specwithcode/m4/scratch/2026-12-08-persi-changelog/specweave` is empty (59 files changed, 2,104 insertions, 3 deletions).
- Changelog unit tests: `npx vitest run src/components/Changelog src/data/__tests__/englishOnlyPaths.test.ts` passed (3 files, 22 tests).
- Draft validation and CLI: `loadEntries` across all statuses validated all 40 backfilled drafts (`needsEdit: 0`, dates November 13, 2026 to December 7, 2026); `node scripts/changelog/review-entries.mjs list` printed `40 draft(s) awaiting approval`.
- PR #2363 CI (`fdbf803f9`): merged December 8, 2026 at 23:12 UTC with `Build Documentation`, `smoke`, `unit`, `e2e`, `results`, `windows-commit-hints`, `npm audit signatures`, and `Payload scan` all green.
- Post-merge Pages deploy (`dad4f8c36`): `Deploy Documentation to GitHub Pages` run `48184302117` succeeded (both `Build Documentation`, which runs `docusaurus build && node scripts/verify-seo.mjs`, and `Deploy to GitHub Pages`, completed December 8, 2026 at 23:25 UTC). `Supply-chain scan` run `48184301621` succeeded. Post-merge `Test & Validate` run `48184301709` failed in root CLI `unit` (`tests/unit`); because `dad4f8c36` only changes `docs-site/`, the identical tree passed `unit` on PR #2363, and `npm run test:unit:fast` passed locally in `reports/verify.md`, this is an unrelated root-suite flake rather than a regression from increment 1725.
- Live site (`spec-weave.com`, checked December 8, 2026 at 23:29 UTC):
  - `https://spec-weave.com/code/changelog/`: HTTP 200, `<meta data-rh="true" name="robots" content="noindex, follow">`, `<link data-rh="true" rel="canonical" href="https://spec-weave.com/code/changelog/">`, RSS alternate `/code/changelog/rss.xml`, empty state rendered (0 approved entries).
  - `https://spec-weave.com/de/code/changelog/`: HTTP 200, `noindex, follow`, canonical `https://spec-weave.com/code/changelog/`.
  - `https://spec-weave.com/code/changelog/rss.xml`: HTTP 200, `content-type: application/xml`, valid `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">` matching the 0 approved entries.
  - `https://spec-weave.com/sitemap.xml` and `https://spec-weave.com/de/sitemap.xml`: zero `/code/changelog` URLs (only pre-existing `/docs/reference/changelog/`).
  - `https://spec-weave.com/search-index.json` (HTTP 200, 4.70 MB) and `https://spec-weave.com/de/search-index.json` (HTTP 200, 4.84 MB): zero `/code/changelog` URLs.
  - `https://spec-weave.com/code/`: zero links to `/code/changelog`.
  - `https://spec-weave.com/blog/_playbook-template/`: HTTP 404; `/blog/` lists no playbook template post.

## Acceptance Criteria

- **AC-01 (met):** `docs-site/plugins/changelog-pages/entries.js:37-113` validates all required and optional front matter fields and limits, throwing file name and reason on any violation; `docs-site/plugins/changelog-pages/markdown.js:1-59` escapes HTML and restricts hrefs.
- **AC-02 (met):** `docs-site/scripts/changelog/draft-entries.mjs:37-118` and `docs-site/scripts/changelog/lib.mjs:1-160` blame `CHANGELOG.md`, paginate GitHub releases, match the first promoted release, deduplicate by bullet hash, and support `--check`.
- **AC-03 (met):** `docs-site/scripts/changelog/review-entries.mjs:27-56` supports `list`, `approve`, and `drop`, updating only named entries and re-validating before write.
- **AC-04 (met):** `docs-site/plugins/changelog-pages/index.js:114-148`, `ChangelogIndex.tsx`, `ChangelogEntry.tsx`, `docusaurus.config.ts:207,252`, `englishOnlyPaths.ts:9,19-20`, and `verify-seo.mjs:84-118` render approved entries only, enforce `noindex`, exclude changelog from sitemap, search index, and navigation, and serve canonical English content across locales.
- **AC-05 (met):** `docs-site/plugins/changelog-pages/index.js:64-96,150-155` generates RSS 2.0 at `/code/changelog/rss.xml` from the same approved views; verified HTTP 200 live.
- **AC-06 (met, as stated):** Daily routine "Persi changelog daily approval" with `--check` wake-up command and approval card for the 40 backfilled drafts accepted as stated per review scope.
- **AC-07 (met):** `docs-site/blog/_playbook-template.md` provides the playbook template and is excluded from the live build (HTTP 404); `docs-site/changelog/README.md` documents the workflow, X embed rule, and launch gate.
- **AC-08 (met):** Merged to `develop` as `dad4f8c36` (PR #2363), deployed by Pages run `48184302117`, and verified live (`noindex`, RSS HTTP 200, absent from `sitemap.xml`).

## Findings

None.

Nits: `docs-site/plugins/changelog-pages/index.js:80` emits `Thu, 01 Jan 1970 00:00:00 GMT` as `lastBuildDate` while 0 entries are approved; `docs-site/scripts/verify-seo.mjs:104-109` checks only root `build/sitemap.xml` and `build/search-index*.json`; `docs-site/src/data/__tests__/englishOnlyPaths.test.ts:10,16-24` does not yet assert `/code/changelog/`.

Verdict: ship
