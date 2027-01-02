# Persi branded search variants and product-intent discovery

## Problem

On December 18, 2026, a Google search for `per/si` returns an AI Overview explaining the Latin phrase `per se`, ACPL PERSI (genealogy), Idaho PERSI (public employee retirement), and retail/styling brands named Persi, with zero `persi.dev` results. A 17-query headless Google SERP baseline run on December 18, 2026 (building on the December 9-14, 2026 Search Console baseline of 82 impressions and 1 click across 20 indexed pages) shows:

- `site:persi.dev` lists ~62 results; `persi jarvis` ranks `persi.dev/` #2 behind the YouTube teaser; `persi.dev` ranks `persi.dev/` #3 behind Idaho PERSI and the Apple App Store listing.
- On `per/si app`, Persi's App Store and Google Play listings (`Persi: AI Agents & Assistant`) take #1-#4 and #6 while `persi.dev` is absent from the top 6; similarly on `persi ai` and `persi app`, store listings appear while `persi.dev/download/` and `persi.dev/` do not.
- On heard-name and slash-confusion queries (`per/si`, `per/si ai`, `perci`, `perci app`, `perci ai`, `per/se`, `per/se ai`, `per/sy`, `per/sy ai`, `persy app`, `percy ai coding`), `persi.dev` does not appear at all.
- Inside `persi-site` (`fa6c560`), four concrete on-site gaps remain after increment `1911`:
  1. `/about/` (across all 7 locales) addresses `Percy`, `Persy`, and `per/si`, but does not address people who heard "PUR-see" and searched `Perci`, or saw the `per/si` logo and typed `per/se` or `per/sy` or hit Latin `per se` results. Non-English `/about/` descriptions omit `per/si`, non-English FAQ Q8 omits Idaho PERSI and Periodical Source Index disambiguation, and English FAQ Q2 reads "The logo draws it per/si" instead of "The logo spells it per/si".
  2. `/llms.txt` (`src/site/llms.ts`) is out of sync with `SITE_SAME_AS` and `CHANGELOG_PUBLIC`: it omits LinkedIn and Threads under `## Official profiles`, omits `/changelog/` under `## Pages`, and does not disambiguate `Perci`, `Percy`, `Persy`, `per/se`, `per/sy`, Latin `per se`, or BrowserStack Percy for AI answer engines.
  3. `SoftwareApplication.disambiguatingDescription` (`src/site/jsonld.ts`) is only three words (`"AI coding agents"`), missing full product-intent disambiguation (free, open-source desktop app for AI coding agents and voice control, from the makers of SpecWeave) across all 7 locales.
  4. English `/download/` frontmatter (`src/content/download.md`) omits "AI coding" / "AI coding agents" from its `<title>` and `<meta name="description">`, unlike the 6 localized download pages and the App Store / Play Store titles.

## Scope

In:
- Legitimate, user-helpful brand-variant and heard-name disambiguation on `/about/` prose, frontmatter descriptions, and `FAQPage` JSON-LD across all 7 live locales (`en`, `de`, `es`, `fr`, `ja`, `ko`, `ru`), covering `Perci`, `Percy`, `Persy`, `per/si`, `per/se`, `per/sy`, and the Latin phrase `per se`, while keeping **Persi** canonical everywhere.
- Syncing `/llms.txt` (`src/site/llms.ts`) with `CHANGELOG_PUBLIC`, `PERSI_LINKEDIN_URL`, `PERSI_THREADS_URL`, and clear disambiguation for answer engines.
- Upgrading `SoftwareApplication.disambiguatingDescription` in `src/site/jsonld.ts` with localized copy across all 7 locales.
- Refining English `/download/` frontmatter (`src/content/download.md`) for product-intent clarity (`AI coding app`, `AI coding agents`, `Persi Jarvis`).
- Updating `src/app/sitemap.ts` comments, extending anti-leak / brand-guard tests (`tests/seo.test.ts`, `tests/locales.test.ts`, `tests/site.test.ts`, `scripts/lib.mjs`), running full build/lint/test/SEO/link checks, deploying to `persi.dev`, submitting IndexNow, and writing the verification report distinguishing site changes from unmeasured future ranking changes.

Out:
- Doorway pages, hidden text, keyword stuffing, or adding misspellings/unrelated brand names (`Perci`, `Percy`, `per se`, `per/se`, `per/sy`) to `SITE_ALTERNATE_NAMES`, `ABOUT_KEYWORDS`, page `<title>` tags, or non-About pages.
- Rewriting the home hero H1/pill/lead or altering `SITE_ALTERNATE_NAMES` (`["persi.dev", "per/si"]`).
- Paid ads, auth changes, external posts/outreach, or edits in other repositories (`spec-weave.com`, App Store / Play Store listings, Chrome Web Store).

## Acceptance Criteria

- [ ] AC-01: On `/about/` across all 7 live locales (`en`, `de`, `es`, `fr`, `ja`, `ko`, `ru`), visible copy and `FAQPage` JSON-LD keep **Persi** canonical while naturally helping visitors who searched `Perci`, `Percy`, `Persy`, `per/si`, `per/se`, `per/sy`, or hit results for Latin `per se`, Idaho PERSI, Periodical Source Index, or BrowserStack Percy; localized `/about/` meta descriptions include `per/si`; and non-About pages reject `Perci`, `Percy`, `Persy`, `per/se`, and `per/sy`.
- [ ] AC-02: `/llms.txt` lists all verified official profiles (including LinkedIn and Threads), lists `/changelog/` when `CHANGELOG_PUBLIC` is true, and includes plain-language disambiguation covering `PUR-see`, `per/si`, `Perci`, `Percy`, `Persy`, `per/se`, `per/sy`, Latin `per se`, Idaho PERSI, Periodical Source Index, and BrowserStack Percy without breaking any brand rule.
- [ ] AC-03: `SoftwareApplication.disambiguatingDescription` carries full localized product-intent disambiguation across all 7 live locales while `SITE_ALTERNATE_NAMES` remains strictly `["persi.dev", "per/si"]`, and English `/download/` title and meta description clearly state Persi is a free AI coding app (within the 50-200 character description bound).
- [ ] AC-04: All unit tests, lint, typecheck, production build, `scripts/check-seo.mjs`, and `scripts/check-links.mjs` pass cleanly, and a verification report records the December 9-14 Search Console baseline, December 18 headless SERP baseline, verified live production checks on `https://persi.dev/`, IndexNow submission receipt, and honest separation of shipped on-site changes vs. off-site authority required for ranking growth.

## Approach

1. `repositories/anton-abyzov/persi-site/src/content/about.md` and `src/content/{de,es,fr,ja,ko,ru}/about.md`: refine `## The name` to help visitors who heard `Perci`, `Percy`, `Persy` or typed `per/se`, `per/sy` or hit Latin `per se` results; ensure non-English descriptions include `per/si` and stay within 50-200 chars; keep identical Markdown structure (`mdStructure`) across all 7 locales and zero em dashes.
2. `repositories/anton-abyzov/persi-site/src/i18n/locales/{en,de,es,fr,ja,ko,ru}.ts`:
   - Update `about.faq` Q2 (fix "draws" to "spells" in `en.ts`, mention `Perci`, `per/se`, `per/sy`, and Latin `per se` confusion naturally) and Q8 (align all 7 locales to distinguish Persi from Idaho PERSI, Periodical Source Index, BrowserStack Percy, unrelated Persi/Perci apps, and Latin `per se`).
   - Add `jsonld.disambiguatingDescription` in all 7 locales.
3. `repositories/anton-abyzov/persi-site/src/site/jsonld.ts`: wire `disambiguatingDescription: getDict(locale).jsonld.disambiguatingDescription` on `SoftwareApplication`. Keep `SITE_ALTERNATE_NAMES = ["persi.dev", "per/si"]`.
4. `repositories/anton-abyzov/persi-site/src/site/llms.ts`: add `/changelog/` (gated by `CHANGELOG_PUBLIC`), LinkedIn, and Threads, and expand the entity disambiguation paragraph.
5. `repositories/anton-abyzov/persi-site/src/content/download.md`: refine English `title` and `description` to foreground "Persi AI coding app", "AI coding agents", and "Persi Jarvis".
6. `repositories/anton-abyzov/persi-site/src/app/sitemap.ts`: note increment `1945` in revision comment.
7. `repositories/anton-abyzov/persi-site/tests/{seo,locales,site}.test.ts` and `scripts/lib.mjs`: add positive assertions for `/about/`, `/llms.txt`, `disambiguatingDescription`, and localized leakage checks, plus extend non-About misspelling guards to reject `Perci`, `per/se`, and `per/sy`.

Rejected alternatives:
- Adding `Perci`, `Percy`, `Persy`, `per/se`, `per/sy`, or `per se` to `SITE_ALTERNATE_NAMES` or `<title>` / home copy: violates Google's Site Names and Structured Data guidelines (misleading/false alternate names) and dilutes the canonical **Persi** brand.
- Creating dedicated landing/doorway pages per spelling variant (`/perci/`, `/per-se/`): violates Google's doorway abuse spam policy.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01: Keep `SITE_ALTERNATE_NAMES` strictly `["persi.dev", "per/si"]` and confine heard-name / slash-confusion variants (`Perci`, `Percy`, `Persy`, `per/se`, `per/sy`, `per se`) to `/about/` prose + FAQ and `/llms.txt` → default (reversible, aligns with Google Spam Policies and Site Names guidance).
- D-02: Do not re-query Google Search Console Performance before post-December 17 indexing settles (~December 20-21); reuse the verified December 9-14 GSC baseline plus fresh December 18 headless SERP evidence → default (reversible).
- D-03: Leave localized `download.md` frontmatter untouched because all 6 non-English download descriptions already carry "AI coding agents" product intent; update English `download.md` frontmatter to match → default (reversible).

### Open
- none

## Tasks

### T-01 Implement brand-variant disambiguation, llms.txt sync, JSON-LD disambiguatingDescription, download metadata, and tests
- AC: AC-01, AC-02, AC-03 | Files: [repositories/anton-abyzov/persi-site/src/content/about.md, repositories/anton-abyzov/persi-site/src/content/de/about.md, repositories/anton-abyzov/persi-site/src/content/es/about.md, repositories/anton-abyzov/persi-site/src/content/fr/about.md, repositories/anton-abyzov/persi-site/src/content/ja/about.md, repositories/anton-abyzov/persi-site/src/content/ko/about.md, repositories/anton-abyzov/persi-site/src/content/ru/about.md, repositories/anton-abyzov/persi-site/src/content/download.md, repositories/anton-abyzov/persi-site/src/i18n/locales/en.ts, repositories/anton-abyzov/persi-site/src/i18n/locales/de.ts, repositories/anton-abyzov/persi-site/src/i18n/locales/es.ts, repositories/anton-abyzov/persi-site/src/i18n/locales/fr.ts, repositories/anton-abyzov/persi-site/src/i18n/locales/ja.ts, repositories/anton-abyzov/persi-site/src/i18n/locales/ko.ts, repositories/anton-abyzov/persi-site/src/i18n/locales/ru.ts, repositories/anton-abyzov/persi-site/src/site/jsonld.ts, repositories/anton-abyzov/persi-site/src/site/llms.ts, repositories/anton-abyzov/persi-site/src/app/sitemap.ts, repositories/anton-abyzov/persi-site/scripts/lib.mjs, repositories/anton-abyzov/persi-site/tests/seo.test.ts, repositories/anton-abyzov/persi-site/tests/locales.test.ts, repositories/anton-abyzov/persi-site/tests/site.test.ts] | Test: /Applications/Persi.app/Contents/Resources/cli/persi checks run --label verify-1945-t01 -- npm --prefix /Users/anton/.specwithcode/verify/persi-site test

### T-02 Ship, verify live persi.dev, submit IndexNow, and publish baseline and verification report
- AC: AC-04 | Files: [.specweave/increments/1945-persi-brand-search-variants/reports/brand-search-variants-seo-2026-12-18.md] | Test: test -s .specweave/increments/1945-persi-brand-search-variants/reports/brand-search-variants-seo-2026-12-18.md && curl -fsS https://persi.dev/llms.txt | grep -q 'Perci' && curl -fsS https://persi.dev/about/ | grep -q 'per/se'
