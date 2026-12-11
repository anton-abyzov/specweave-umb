# persi.dev full localization for six non-English locales

## Problem

`persi.dev` currently ships English only (`LIVE_LOCALES = ["en"]` in `src/site/config.ts`), with all six non-English locale routes (`/de/`, `/es/`, `/fr/`, `/ja/`, `/ko/`, `/ru/`) redirecting to English and the footer language switch hidden until the home design was approved. Wave 5 (`fec361e`) finalized the English home page (3D planet hero, 8-thread coordinator, Linden Shop handoff card, artifacts, closing, and `#pricing`). We now need one complete, native-quality localization pass across all six non-English locales (`de`, `es`, `fr`, `ja`, `ko`, `ru`) with zero untranslated English leakage.

## Scope

In:
- Full native-quality translation of all user-visible copy on `persi.dev` into `de`, `es`, `fr`, `ja`, `ko`, `ru` from the approved English `main` (`fec361e`), covering:
  - Home page (`HomeStory`, all beats, SI pill and sub-line, CTA buttons, calm motion prompt, header nav/controls, Coordinator/Handoff/Artifacts/Agenda/Machines/Plan cards, `#pricing` band, and footer).
  - `/download/` and `/compare/` + `/compare/[slug]/` pages.
  - Metadata (`<title>`, `<meta name="description">`, JSON-LD), Open Graph images (`/og/[locale]/*`), and sitemap / `hreflang` alternates.
- `LIVE_LOCALES` parity across `src/site/config.ts` and `scripts/lib.mjs` (enable all 7 live locales: `en`, `de`, `es`, `fr`, `ja`, `ko`, `ru`; remove the temporary redirect-to-English shim for localized routes; unhide the footer language switch for all live locales).
- Fix `<main id="main" lang={...}>` / `Shell.tsx:147` `lang` attribute accuracy so localized pages never emit `lang="en"` on localized content.
- Brand & accuracy rules across every locale:
  - Keep **Persi** (`per/si`) and **SpecWeave** untranslated; keep "from the makers of SpecWeave" translated cleanly.
  - Explain "SI" as the two-word equivalent of "super intelligence" in each locale (never "personal super intelligence" or single-word compound where inappropriate).
  - Zero user-visible `"SpecWithCode"`, `"formerly SpecWithCode"`, `"Percy"`, `"Persy"`, or em-dashes `—` in any locale.
  - Official provider SVGs (`public/home/assets/logos/*.svg` and `tests/logos.sha256.json`) byte-for-byte unchanged.
  - Accurate pricing/subscription wording in every locale (never imply token resale; reflect both `$0` free tiers/local models and direct-billing subscriptions/API keys).
- Automated untranslated-English gate/test that renders every live non-English locale route (`/de/`, `/es/`, `/fr/`, `/ja/`, `/ko/`, `/ru/` plus `/download/` and `/compare/`) and fails on any untranslated English heading, CTA, card title, pricing label, metadata, or `<html lang>`/`<main lang>` mismatch.
- Full verification (`vitest`, `eslint`, `tsc --noEmit`, `next build`, `scripts/gates.mjs`, plus headless Chrome screenshots across locales at desktop `1440x900` and phone `390x844`), cross-family adversarial review, PR merge, production deploy to `https://persi.dev/`, and live verification of `/de/`, `/es/`, `/fr/`, `/ja/`, `/ko/`, `/ru/`.

Out:
- Changing English design geometry, 4K art layers, DNS/redirects, or cloud resources.

## Acceptance Criteria

- [ ] AC-01: Every visible string on `/<locale>/` (header, SI pill, hero, all story beats, interactive/recreated app cards including Coordinator, Handoff "Linden Shop", Artifacts, Agenda, Machines, Plan, `#pricing`, calm play prompt, and footer) is translated natively into `de`, `es`, `fr`, `ja`, `ko`, and `ru` with zero untranslated English sentences or labels (except brand/product/provider proper nouns and technical file extensions like `.md`, `.xlsx`).
- [ ] AC-02: `/<locale>/download/`, `/<locale>/compare/`, `/<locale>/compare/[slug]/`, page `<title>`, `<meta name="description">`, JSON-LD, and `/og/<locale>/*.png` Open Graph images are fully localized for all six non-English locales.
- [ ] AC-03: `LIVE_LOCALES` in `src/site/config.ts` and `scripts/lib.mjs` are in exact parity (`["en", "de", "es", "fr", "ja", "ko", "ru"]`); locale routes return HTTP 200 (no longer redirecting to English), appear in `sitemap.xml` with valid `hreflang` links, and the footer language switch lists all 7 locales cleanly.
- [ ] AC-04: `Shell.tsx` (line 147 and root `<html>`/`<main>` lang handling) emits the active locale's `lang` attribute on localized routes (never hardcoded `"en"` for localized pages).
- [ ] AC-05: Automated test in `tests/` (and gate in `scripts/gates.mjs`) checks every live non-English locale route and fails if any English fallback string, untranslated heading/CTA/card/pricing string, `"SpecWithCode"`, em-dash `—`, or wrong `lang` attribute leaks through.
- [ ] AC-06: No layout breakage, horizontal overflow, or clipped text on desktop (`1440x900`, `1280x720`) or phone (`390x844`) across longer locales (`de`, `ru`, `fr`, `es`) and CJK locales (`ja`, `ko`), verified headless with saved screenshots in `reports/`.
- [ ] AC-07: `npx vitest run`, `npm run lint`, `npx tsc --noEmit`, `npm run build`, `scripts/gates.mjs`, cross-family adversarial review (`SHIP`), PR merge, and live `https://persi.dev/<locale>/` verification all pass.

## Approach

Work on a fresh branch from `origin/main` (after Wave 5 `fec361e`) in `repositories/anton-abyzov/persi-site`. Audit every string source (`src/site/`, `src/home/design.json`, `src/home/PricingBand.tsx`, `src/home/cards/*`, `src/components/*`, `src/views/*`, `src/app/og/*`) so localized views pull from typed locale dictionaries cleanly without duplicating layout code or mutating official provider SVGs. Verify long-word wrapping (German/Russian/French) and CJK typography (Japanese/Korean) headlessly on desktop and 390px phone viewports.

## Decisions

### Asked
- D-01 Translate all 6 non-English locales (`de`, `es`, `fr`, `ja`, `ko`, `ru`) once from approved Wave 5 English copy in its own increment right after Wave 5 merges -> approved (owner, December 10, 2026)

### Defaulted
- D-02 Keep example project name `"Linden Shop"` or natural localized shop name per locale as long as it is consistent across Coordinator, Handoff, and Artifacts cards; keep provider names (`Claude`, `Codex`, `GitHub Copilot`, `Gemini CLI`, `Antigravity`, `OpenRouter`, `Ollama`, `LM Studio`, `DeepSeek`, `Kimi`, `Mistral`, `Qwen`) and product names (`Persi`, `SpecWeave`) in their official forms (reversible).

### Open
- none

## Tasks

### T-01 Audit all string sources and fix Shell/LIVE_LOCALES infrastructure
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/persi-site/src/site/config.ts, repositories/anton-abyzov/persi-site/scripts/lib.mjs, repositories/anton-abyzov/persi-site/src/components/Shell.tsx, repositories/anton-abyzov/persi-site/src/views/HomeStory.tsx, repositories/anton-abyzov/persi-site/src/home/PricingBand.tsx, repositories/anton-abyzov/persi-site/src/home/cards | Test: npm --prefix repositories/anton-abyzov/persi-site test

### T-02 Translate home story, cards, #pricing, header, and footer into de, es, fr, ja, ko, ru
- AC: AC-01, AC-06 | Files: repositories/anton-abyzov/persi-site/src/site, repositories/anton-abyzov/persi-site/src/home, repositories/anton-abyzov/persi-site/src/views, repositories/anton-abyzov/persi-site/src/components | Test: npm --prefix repositories/anton-abyzov/persi-site test

### T-03 Translate download, compare, metadata, JSON-LD, and OG images into de, es, fr, ja, ko, ru
- AC: AC-02 | Files: repositories/anton-abyzov/persi-site/src/site, repositories/anton-abyzov/persi-site/src/app, repositories/anton-abyzov/persi-site/src/views | Test: npm --prefix repositories/anton-abyzov/persi-site run build

### T-04 Add untranslated-English leakage tests, gates, headless screenshots, review, merge, and live deploy
- AC: AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/persi-site/tests, repositories/anton-abyzov/persi-site/scripts/gates.mjs, .specweave/increments/1782-persi-dev-six-locales/reports | Test: npm --prefix repositories/anton-abyzov/persi-site test && npm --prefix repositories/anton-abyzov/persi-site run lint && npm --prefix repositories/anton-abyzov/persi-site run build
