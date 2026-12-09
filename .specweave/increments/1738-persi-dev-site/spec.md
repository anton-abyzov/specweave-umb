# persi.dev Next.js site with full SEO, ready for Vercel

## Problem

Persi (formerly SpecWithCode) has a domain, persi.dev, that only answers a 302 to `https://spec-weave.com/code/`. The staged move approved on December 8, 2026 (project memory `decision_persy_brand.md`, stage 2) needs a real site on persi.dev that can take over the 8 `/code/*` pages with page-to-page 301s. Today there is no repository, no site and nothing to deploy. The scroll home page is being designed by another worker as a static prototype in `~/.specwithcode/m4/evidence/persi-brand/home-layout/`; on December 9, 2026 that folder had only `VIDEO-FINDINGS.md` and reference keyframes (no `beats.json`, layers or `NOTES.md`).

## Scope

In: a new private repository `anton-abyzov/persi-site` (Next.js App Router, TypeScript, static generation), cloned to `repositories/anton-abyzov/persi-site`; SEO (metadata, generated OG images, sitemap with hreflang, robots, JSON-LD, manifest, icons, 404); locale routing for en, de, es, fr, ja, ko, ru; the home page built from a beats-shaped data file so the design port is a data and asset drop; the 8 `/code/*` equivalents with content ported from spec-weave.com; a download page linked to the real release; security headers; `DEPLOY.md`; CI; local quality gates with evidence; a PR with a Gemini 4 Neon review round.

Out: any DNS or redirect change; any Vercel account, project or production deploy (a preview only if the owner signs in first); final translations (non-English copy is marked for translation); the final scroll art (waits on the design source); the 301s on spec-weave.com; moving docs (they stay on spec-weave.com); pt-BR and zh-CN (spec-weave.com has them, the task lists 7 locales).

## Acceptance Criteria

- [ ] AC-01: `anton-abyzov/persi-site` exists as a private GitHub repository, is cloned at `repositories/anton-abyzov/persi-site`, and no commit in it carries an AI attribution or trailer.
- [ ] AC-02: `npm run build` (Next.js current stable, Node 22), `npm run typecheck` and `npm run lint` pass, every route is statically generated, and `npm run build:export` produces a static `out/` folder with the same pages.
- [ ] AC-03: The URL map is `/code/` → `/`, `/code/download/` → `/download/`, `/code/compare/` → `/compare/`, `/code/compare/<x>/` → `/compare/<x>/` for t3-code, orca, bb, claude-code-desktop and codex-app, with trailing slashes; English is unprefixed and the other six locales live under `/<locale>/`.
- [ ] AC-04: Every route has a title, description, self-canonical, Open Graph and Twitter metadata and a generated 1200x630 OG image per page and locale; `sitemap.xml` lists indexable pages with hreflang alternates and x-default; `robots.txt` points to it.
- [ ] AC-05: A page whose locale copy is not translated shows English with a visible notice, carries `noindex, follow`, and is left out of the sitemap and of every hreflang set; a test fails if an untranslated page is indexable.
- [ ] AC-06: JSON-LD on the home page has Organization and SoftwareApplication for Persi, with price 0 USD and the operating systems the download page states; it validates as JSON and matches the visible page.
- [ ] AC-07: The download page links to the current release of `anton-abyzov/specwithcode` without a hardcoded version in the Mac link, states the signing status as the source does, and every download URL answers 200 after redirects at check time.
- [ ] AC-08: Provider logos are copied from `apps/web/src/components/ProviderLogoMarks.tsx` at a recorded commit; Weave tokens come from `design/weave/weave.css` at a recorded commit with a checksum test; gold is used for no text.
- [ ] AC-09: Headless Lighthouse 13 on home and `/compare/orca/` at mobile and desktop against `next start`: SEO 100, Accessibility 100 (or at least 95 with the gaps listed), Best Practices at least 95, Performance at least 90 on mobile; LCP, CLS and INP (or TBT where INP is not measured in the lab) are recorded.
- [ ] AC-10: With JavaScript off and with `prefers-reduced-motion: reduce` the home page shows every section's text and art; there are zero console errors at 1440 and 390; screenshots at both widths are in `reports/`.
- [ ] AC-11: First-load JS per route is recorded, and GSAP is not in the initial chunks of any route (it loads only inside the scroll island after hydration and idle).
- [ ] AC-12: Security headers (CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors) are served by `next start` and declared for Vercel; `DEPLOY.md` covers linking the repository, the Cloudflare DNS records with proxy off, and the later 301 table.
- [ ] AC-13: A PR is open with CI (build, typecheck, lint, tests) green, one review round by Gemini 4 Neon is run, blockers are fixed and the PR is merged.
- [ ] AC-14: Every page has a light and a dark theme built from the Weave tokens: the system setting decides by default, a header switch saves the choice, a saved choice is applied before the first paint, and Lighthouse passes its thresholds in both themes (owner decision, December 9, 2026).
- [ ] AC-15: The home page is the round 2 design prototype, ported from its data and engine by one re-runnable sync (night-to-day layered sky, metal glyph, orbit, harness and long-tail beats, machines constellation, Mac and iPhone pair, round 2 copy, gold accent on active markers), without the prototype's review switches; icon variant E is the header mark, favicon and OG mark, swappable with one command; mobile Lighthouse Performance on the home page is at least 95 in both themes (owner, December 9, 2026).

## Approach

Repository layout (all paths under `repositories/anton-abyzov/persi-site/`):

1. `src/app/(en)/` and `src/app/[locale]/` are two root layouts (`<html lang>` set per locale). `[locale]` uses `generateStaticParams` for de, es, fr, ja, ko, ru with `dynamicParams = false`. No middleware and no locale negotiation, so the site stays exportable. Both trees render the same page components from `src/views/`.
2. `src/site/` holds the route table (`routes.ts`), locales, the per-page `translated` flag and the builders for metadata, hreflang, sitemap and JSON-LD. One table drives pages, sitemap, hreflang and the 301 plan in `DEPLOY.md`.
3. `src/content/` holds English copy as typed data (`home.ts` in the shape of the designer's `beats.json`, `download.ts`, `faq.ts`) and the compare pages as Markdown ported from `docs-site/src/pages/code/compare/*.md`, rendered on the server.
4. `src/styles/weave.css` is copied unchanged from the Weave source; `persi.css` adds the Persi gold exception and page styles on Weave variables only.
5. The scroll scene is one client island (`src/islands/ScrollScene.tsx`) that enhances server-rendered sections: it imports GSAP and ScrollTrigger dynamically after idle and never owns content. Layer art is pre-encoded to AVIF and WebP by `scripts/encode-layers.mjs` (sharp) so `next/image` works with `images.unoptimized` under export.
6. OG images come from `next/og` routes that are static at build time.
7. Release data: the Mac link is GitHub's version-free `releases/latest/download/SpecWithCode-arm64.dmg`, as on spec-weave.com; versions and sizes are read from the GitHub API at build time with a committed fallback.

Naming: copy says Persi, with "formerly SpecWithCode" where a reader could be lost (titles, download file names, release links). Comparison claims are ported as written and keep their "Last verified" date.

Rejected: `next-intl` with middleware (needs a server for negotiation); a single `[locale]` tree with an `/en/` prefix (does not match spec-weave.com's unprefixed English); MDX (six Markdown pages do not need a compiler plugin chain).

Risks: the design source may not land in time (home ships with provisional beats and its scores are reported as provisional); `next/og` under `output: export` (checked by the export gate); OG fonts for Cyrillic and CJK (checked by rendering ru, ja and ko images).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Untranslated locale pages → `noindex, follow`, English text with a notice, outside sitemap and hreflang (reversible per page by setting `translated`).
- D-02 URL map → `/code/x` becomes `/x`, English unprefixed, trailing slashes (matches Docusaurus, keeps the 301 table one-to-one).
- D-03 Icon → variant D from `icon-caret/variant-d` (no variant E exists on December 9, 2026).
- D-04 pt-BR and zh-CN → not shipped; listed in the report.
- D-05 Published translations in `docs-site/i18n/*/code.json` → not imported in this increment; a rename inside translated marketing strings needs a native read first.
### Open
- none

## Tasks

### T-01 Repository and scaffold
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/persi-site/package.json, repositories/anton-abyzov/persi-site/next.config.ts, repositories/anton-abyzov/persi-site/tsconfig.json, repositories/anton-abyzov/persi-site/eslint.config.mjs, repositories/anton-abyzov/persi-site/.github/workflows/ci.yml, repositories/anton-abyzov/persi-site/README.md | Test: cd repositories/anton-abyzov/persi-site && npm run typecheck && npm run lint && npm run build

### T-02 Design system, icons and provider logos
- AC: AC-08 | Files: repositories/anton-abyzov/persi-site/src/styles/, repositories/anton-abyzov/persi-site/src/components/, repositories/anton-abyzov/persi-site/public/, repositories/anton-abyzov/persi-site/tests/ | Test: cd repositories/anton-abyzov/persi-site && npm test

### T-03 Routes, locales and SEO
- AC: AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/persi-site/src/app/, repositories/anton-abyzov/persi-site/src/site/, repositories/anton-abyzov/persi-site/tests/ | Test: cd repositories/anton-abyzov/persi-site && npm test && npm run build && node scripts/check-seo.mjs

### T-04 Pages: home, compare, download, 404
- AC: AC-03, AC-07, AC-10 | Files: repositories/anton-abyzov/persi-site/src/views/, repositories/anton-abyzov/persi-site/src/content/, repositories/anton-abyzov/persi-site/src/islands/, repositories/anton-abyzov/persi-site/scripts/ | Test: cd repositories/anton-abyzov/persi-site && npm run build && node scripts/check-links.mjs

### T-05 Export build, security headers and DEPLOY.md
- AC: AC-02, AC-12 | Files: repositories/anton-abyzov/persi-site/next.config.ts, repositories/anton-abyzov/persi-site/vercel.json, repositories/anton-abyzov/persi-site/DEPLOY.md | Test: cd repositories/anton-abyzov/persi-site && npm run build:export && node scripts/check-headers.mjs

### T-06 Quality gates with evidence
- AC: AC-09, AC-10, AC-11 | Files: repositories/anton-abyzov/persi-site/scripts/, .specweave/increments/1738-persi-dev-site/reports/ | Test: cd repositories/anton-abyzov/persi-site && node scripts/gates.mjs

### T-07 Port the scroll home from the design source
- AC: AC-09, AC-10, AC-15 | Files: repositories/anton-abyzov/persi-site/src/home/, repositories/anton-abyzov/persi-site/src/views/, repositories/anton-abyzov/persi-site/src/app/, repositories/anton-abyzov/persi-site/src/islands/, repositories/anton-abyzov/persi-site/public/home/, repositories/anton-abyzov/persi-site/public/brand/, repositories/anton-abyzov/persi-site/public/icons/, repositories/anton-abyzov/persi-site/scripts/ | Test: cd repositories/anton-abyzov/persi-site && npm test && npm run build && node scripts/gates.mjs

### T-08 PR, review round and merge
- AC: AC-13 | Files: repositories/anton-abyzov/persi-site/ | Test: GH_TOKEN="$(gh auth token --user anton-abyzov)" gh pr view --repo anton-abyzov/persi-site --json state,statusCheckRollup

### T-09 Light and dark themes on every page
- AC: AC-14 | Files: repositories/anton-abyzov/persi-site/src/site/theme.ts, repositories/anton-abyzov/persi-site/src/components/, repositories/anton-abyzov/persi-site/src/styles/persi.css, repositories/anton-abyzov/persi-site/scripts/gates.mjs | Test: cd repositories/anton-abyzov/persi-site && npm test && node scripts/gates.mjs
