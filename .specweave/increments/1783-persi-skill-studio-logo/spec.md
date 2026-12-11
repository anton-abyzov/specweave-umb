# Skill Studio vs Persi docs and Persi logo consistency

## Problem

The spec-weave.com Persi overview (`/docs/overview/studio/`) says only "Is Persi the same as Skill Studio? No." and gives no guide. Anton assumed Skill Studio is built into Persi. The code (specwithcode `origin/main` 51c0e5e23) shows it is not. Persi has its own Settings > Skills page (inventory, authoring, publish, fleet push), and its "Release in Skill Studio" button starts or reuses a separate `vskill studio` process and opens it in the external browser. Evals, A/B comparison and benchmarks exist only in Skill Studio.

Every spec-weave.com page also shows the old Persi app mark, a blue tile with a ">=" glyph: in the navbar logo, the favicons, the share images, the app icon on /code and the home family cards, and in the Studio page screenshot (which also shows the old app name). The app repository still ships the old mark in the in-app wordmark, the DMG background and the marketing OG image.

Audit evidence: `~/.specwithcode/m4/scratch/2026-12-11-persi-logo/audit.json`.

## Scope

In: the specweave docs site (the Studio overview, the Skill Studio page, cross-references, stale old-name strings, every Persi logo, favicon, OG image and the Studio screenshot), and the Persi app repository's prod-visible old marks. Out: dev and nightly channel icons (no Persi source art yet), store listings and social profiles (listed for Anton), and "SpecWithCode" text in vskill, vskill-platform and anymodel (listed as a follow-up).

## Acceptance Criteria

- [x] AC-01: `/docs/overview/studio/` and `/docs/skills/skill-studio/` state, as the code confirms, how Persi's Settings > Skills and Skill Studio (`npx vskill studio`) differ and connect, with step-by-step guides.
- [x] AC-02: No user-visible "SpecWithCode" or "formerly" copy remains in docs-site pages and data, except technical ids.
- [x] AC-03: Every Persi logo, favicon and share image on spec-weave.com is the current persi.dev asset; the SpecWeave brand stays.
- [x] AC-04: The Studio page screenshot shows the current app (Persi name and icon).
- [x] AC-05: The app's prod-visible old marks (StudioWordmark web and mobile, DMG backgrounds, logo SVGs, marketing icon) use the current Persi mark, with the brand audit updated.
- [x] AC-07: Tutorial pages use Persi in titles, text and slugs, old slugs redirect, and pages whose videos still show the earlier name carry a short note that new Persi recordings are coming (Anton's exception, December 11, 2026).
- [x] AC-06: A report lists each logo location, current versus correct and fixed or not, plus the store listings and social profiles for Anton.

## Approach

One PR per repository branch: specweave docs content, specweave logos, specweave screenshot recapture, specwithcode logos. Source assets come from persi-site `origin/main` `public/brand/*` and `public/icons/*`. Reviews: Gemini 4 Neon on Copilot, then Antigravity. Merge on green CI; the docs site deploys from develop.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 spec-weave.com's navbar logo and favicons were the old Persi mark since October 15, 2026 (`cd6dc7a97`); they become the current Persi mark rather than a new SpecWeave mark (reversible).
- D-02 dev and nightly app icons stay until Persi dev and nightly art exists.
### Open
- none

## Tasks

### T-01 Rewrite the Persi and Skill Studio docs
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specweave/docs-site/docs/overview/studio.mdx, repositories/anton-abyzov/specweave/docs-site/docs/skills/skill-studio.md, repositories/anton-abyzov/specweave/docs-site/docs/overview/studio-architecture.mdx, repositories/anton-abyzov/specweave/docs-site/src/data/tutorials.json | Test: npm --prefix repositories/anton-abyzov/specweave run lint:docs-refs

### T-02 Swap the Persi logos on spec-weave.com
- AC: AC-03 | Files: repositories/anton-abyzov/specweave/docs-site/static/img/logo.svg, repositories/anton-abyzov/specweave/scripts/brand/export-icons.py | Test: docs build

### T-03 Recapture the Studio window screenshot
- AC: AC-04 | Files: repositories/anton-abyzov/specweave/docs-site/static/img/studio/code-window-20261027-light.webp | Test: docs build

### T-04 Replace the old mark in the app
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/StudioWordmark.tsx, repositories/anton-abyzov/specwithcode/scripts/studio-brand-audit.mjs | Test: node scripts/studio-brand-audit.mjs

### T-05 Logo report
- AC: AC-06 | Files: .specweave/increments/1783-persi-skill-studio-logo/reports/persi-logo-audit.md | Test: file exists

### T-06 Rename Persi tutorials and note the old name in videos
- AC: AC-07 | Files: repositories/anton-abyzov/specweave/docs-site/src/data/tutorials.json | Test: npm --prefix repositories/anton-abyzov/specweave run lint:docs-refs
