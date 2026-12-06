# Search engine webmaster alerts: canonical fixes and a daily check

## Problem

The owner's Gmail keeps receiving webmaster alerts (his words, December 5, 2026: "I keep receiving a lot of those messages ... have maybe some kind of scheduled routine which verifies and checks that we fix or apply the best approach to this").

Alerts in the last 90 days:

- Bing Webmaster Tools, "Large number of pages pointing to the same canonical URL for domain verified-skill.com": 7 times, about weekly, October 11 to November 29, 2026.
- Google Search Console, anymodel.dev: "Blocked due to other 4xx issue" (November 9), "Blocked due to unauthorized request (401)" and "Not found (404)" (November 26).
- Google Search Console, jobweave.ai: "Duplicate without user-selected canonical" (October 26), "Blocked by robots.txt" (November 9).

A live audit of verified-skill.com on December 5 (5,994 sitemap URLs, 215 pages fetched as bingbot) found the earlier fixes holding (PR #70, 0941: no site-wide or section canonical, 155 of 155 plain pages self-canonical, http and www redirect to `https://verified-skill.com`). Two many-to-one patterns remain:

1. Filtered listing views. Every `/skills?category=...&tier=...&sort=...` and `/publishers?sort=...` combination is `noindex, follow` and also declares the bare listing as its canonical. The pages differ in content, are linked from every listing page, and all claim one URL. This is the pattern Bing's alert describes, and a canonical on a noindex page is a contradictory signal.
2. Byte-identical skill copies point at the most-starred copy (PR #222). That is a correct use of canonical and stays.

Bing also still holds pages crawled before the October fixes, and the site has no IndexNow, so Bing learns of changes only by slow recrawl.

anymodel.dev: `/bench` (in the sitemap) has no canonical tag. jobweave.ai: the home, pricing, privacy and terms pages have no canonical tag; its repository is not part of this project.

## Scope

In: verified-skill.com filtered views stop claiming the listing as canonical; IndexNow key for verified-skill.com and a submit script; anymodel.dev `/bench` canonical; a daily routine on M5 that reads new alerts, audits the live sites and fixes or reports.

Out: the duplicate-copy canonical (kept). jobweave.ai code (repository not in this project; reported). Anything that needs the owner's Bing or Google sign-in.

## Acceptance Criteria

- [ ] AC-01: A filtered or searched listing view (`/skills?category=security`, `/publishers?search=x`) is `noindex, follow` and has no canonical link; plain and paginated listings keep their own canonical.
- [ ] AC-02: On the live site after deploy, a sample of filtered views shows no canonical tag, and plain pages still show their own URL.
- [ ] AC-03: verified-skill.com serves an IndexNow key file, and one command submits the sitemap URLs to IndexNow.
- [ ] AC-04: `https://anymodel.dev/bench` declares its own canonical URL.
- [ ] AC-05: A daily routine on M5 checks Gmail for new webmaster alerts, audits the live sites, opens a fix for anything new and posts a short result.
- [ ] AC-06: The report lists every alert found and what only the owner can do.

## Approach

1. `src/lib/public-seo.ts` in vskill-platform: `catalogMetadata` drops the canonical when filters are present. Test in `src/lib/__tests__/public-seo.test.ts`.
2. `public/<key>.txt` and `scripts/indexnow-submit.mjs` (reads the live sitemap, posts in batches to `api.indexnow.org`).
3. `site/bench/index.html` in anymodel: canonical and description.
4. `scripts/webmaster-audit.py` in the umbrella: the live audit the routine runs.
5. `schedule_task`, daily.

Rejected: a self-referencing canonical on filtered views (a noindex page needs none, and parameter order would need normalising); `Disallow` for filter parameters in robots.txt (crawlers could then no longer read the noindex).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Filtered listing views carry no canonical at all.
- D-02: IndexNow is added so Bing recrawls after a fix; the key is public by design, not a secret.
- D-03: The routine runs daily at 08:30 on M5 in its own thread.
### Open
- none

## Tasks

### T-01 Filtered listing views carry no canonical
- AC: AC-01 | Files: [repositories/anton-abyzov/vskill-platform/src/lib/public-seo.ts, repositories/anton-abyzov/vskill-platform/src/lib/__tests__/public-seo.test.ts] | Test: npx vitest run src/lib/__tests__/public-seo.test.ts src/lib/__tests__/canonical-inheritance.test.ts

### T-02 IndexNow key and submit script
- AC: AC-03 | Files: [repositories/anton-abyzov/vskill-platform/public, repositories/anton-abyzov/vskill-platform/scripts/indexnow-submit.mjs] | Test: node scripts/indexnow-submit.mjs --dry-run

### T-03 anymodel.dev bench canonical
- AC: AC-04 | Files: [repositories/anton-abyzov/anymodel/site/bench/index.html] | Test: curl -s https://anymodel.dev/bench | grep -c 'rel="canonical"'

### T-04 Live audit script, deploy proof and report
- AC: AC-02, AC-06 | Files: [scripts/webmaster-audit.py, .specweave/increments/1674-webmaster-alerts-canonical-routine/reports/2026-12-06-webmaster-alerts-found-fixed-59d9fe-8f9b5e.md] | Test: python3 scripts/webmaster-audit.py

### T-05 Daily routine on M5
- AC: AC-05 | Files: [.specweave/increments/1674-webmaster-alerts-canonical-routine/reports/2026-12-06-webmaster-alerts-found-fixed-59d9fe-8f9b5e.md] | Test: grep -c "Routine" .specweave/increments/1674-webmaster-alerts-canonical-routine/reports/2026-12-06-webmaster-alerts-found-fixed-59d9fe-8f9b5e.md
