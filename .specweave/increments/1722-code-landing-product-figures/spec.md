# Replace the Codex usage figures on the SpecWithCode landing page with product figures

## Problem

The figures band under the hero of https://spec-weave.com/code/ reads "The Codex millions use. Free on your account." with tiles "5M+ people use Codex every week (OpenAI, June 2026)", "$0 Codex on a free ChatGPT account (OpenAI, for a limited time)" and "99% where SpecWithCode hands off by default". The first two are OpenAI's numbers about OpenAI's product. They came from a social post, say nothing about SpecWithCode, and the second depends on an OpenAI promotion that can end. Anton (December 8, 2026): the Codex numbers have no direct connection to the product; use figures that relate to it.

## Scope

In: the heading and the three tiles of the figures band on `/code/` (`docs-site/src/pages/code.tsx`), its CSS, and its strings in the 8 locale files `docs-site/i18n/*/code.json`. Out: the hero headline and lead, the setup steps (Codex on a free ChatGPT account stays as a setup route), the closing call to action, the app itself. No other page reuses these tiles (`git grep` over all nested repositories, December 8, 2026).

## Acceptance Criteria

- [x] AC-01: The band shows no Codex usage figure and no OpenAI promotion; every figure describes SpecWithCode and links to or states its source: 9 supported harnesses (`docs/studio/harnesses.md` table), $0 for SpecWithCode under the MIT license (`LICENSE` in `anton-abyzov/specwithcode`), 99% default handoff point settable from 50% to 100% (`DEFAULT_PROVIDER_LIMIT_SWITCH_AT_PERCENT = 99`, `PROVIDER_LIMIT_SWITCH_AT_PERCENT_MIN = 50` in `packages/contracts/src/settings.ts`).
- [x] AC-02: Copy says subscriptions and API keys bill the user directly and that SpecWithCode resells no tokens; nothing calls SpecWithCode a fork; agent marks use the official logos already in `static/img/logos`.
- [x] AC-03: All 8 locales carry translated strings for the new keys and none for the removed keys; `npm run build` in `docs-site` passes.
- [x] AC-04: Headless screenshots at 1440 px and 390 px, light and dark, show the band legible and unclipped; saved in `reports/`.

## Approach

`code.tsx`: new heading "Your agents, your plans. SpecWithCode adds no bill."; tile 1 "9 coding agents built in, each with its own sign-in" with a row of official marks and a link to the harness docs; tile 2 "$0 for SpecWithCode, MIT-licensed. Your plans and API keys bill you directly; no tokens resold." with a link to the license; tile 3 keeps the 99% handoff figure and its keys. Remove `code.stats.weeklyUsers.*` and `code.stats.free.*` from every locale and add `code.stats.agents.*` and `code.stats.price.*`. Rejected: keeping 5M+ as "the agents you already use are popular" (still OpenAI's figure, not ours); GitHub stars or download counts (they move daily and need a live source).

## Decisions

### Asked
- D-01 Do the Codex usage numbers have an honest place in the marketing? → No (Anton, December 8, 2026: no direct connection).
### Defaulted (change any before sw-do)
- D-02 Harness count is hard-coded to 9 with a comment pointing at the docs table → reversible.
- D-03 The $0 Codex promotion stays only in setup step 2, where it is a route, not a headline figure.
### Open
- none

## Tasks

### T-01 Rework the figures band
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specweave/docs-site/src/pages/code.tsx, repositories/anton-abyzov/specweave/docs-site/src/components/code/FreeLanding.module.css | Test: grep -c "Codex every week\|constellationr" docs-site/src/pages/code.tsx returns 0

### T-02 Translate the new strings
- AC: AC-03 | Files: repositories/anton-abyzov/specweave/docs-site/i18n/de/code.json, repositories/anton-abyzov/specweave/docs-site/i18n/es/code.json, repositories/anton-abyzov/specweave/docs-site/i18n/fr/code.json, repositories/anton-abyzov/specweave/docs-site/i18n/ja/code.json, repositories/anton-abyzov/specweave/docs-site/i18n/ko/code.json, repositories/anton-abyzov/specweave/docs-site/i18n/pt-BR/code.json, repositories/anton-abyzov/specweave/docs-site/i18n/ru/code.json, repositories/anton-abyzov/specweave/docs-site/i18n/zh-CN/code.json | Test: npm --prefix docs-site run build

### T-03 Screenshots, review, merge and deploy
- AC: AC-04 | Files: .specweave/increments/1722-code-landing-product-figures/reports/ | Test: headless screenshots at 1440 and 390 px, light and dark

## Evidence

- PR https://github.com/anton-abyzov/specweave/pull/2362 merged as `5b026c8a3` on December 8, 2026; all 8 required checks green on `dc72fdda3`.
- Deploy run https://github.com/anton-abyzov/specweave/actions/runs/48170842764 succeeded; https://spec-weave.com/code/ serves the new band.
- Reviews: Gemini 4 Neon on Copilot and on Gemini CLI, round 1 fix first (OpenCode plate, German du, Korean tone, locale test), round 2 ship; `reports/reviews/`.
- Screenshots: `reports/before-*`, `reports/after-*` (local), `reports/live-*` (production), desktop 1440 px and phone 390 px, light and dark.
