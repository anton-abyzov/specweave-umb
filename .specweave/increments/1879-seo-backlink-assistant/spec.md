# 1879 Boost SEO for Persi, SpecWeave and EasyChamp with a backlink acquisition assistant

## Problem

The December 14, 2026 X post promotes directory submissions, journalist requests and guest articles. Its Search Console chart gives no attribution. Increment 1788 listed one-off targets and 1875 improved how crawlers understand Persi. We still need a repeatable way to find stale listings, respond to relevant requests before they expire and measure earned links.

## Scope

Build a local, read-only assistant in the site repository for all three products. Check curated public sources, match authorized local request exports, draft specific contributions, keep prior dispositions, and document the live findings and EasyChamp pilot. No third-party submissions, posts, account changes, inbox access, pay-to-list schemes, unattended sends or deployment settings.

## Acceptance Criteria

- [ ] AC-01: A single command prepares ranked, source-linked opportunities for each product with a reason, suggested action and evidence. Only the intended product appears in a filtered run. Existing listings, corrections, candidates and uncertain results are distinguishable.
- [ ] AC-02: Live checks use bounded, read-only requests to known public sources. Missing evidence, duplicate input, lookalike hosts, product overlap and prior actions cannot turn into false placements or repeat pitches. Restricted submissions stay human-only.
- [ ] AC-03: Local reporter requests match by topic and deadline. Ineligible, expired and duplicate items never generate pitches. Input never determines a network destination. No channel sends, posts, spends or exposes old product names in generated copy.
- [ ] AC-04: A reproducible live run and a visual report separate screenshot evidence from claims, document time, the highest-priority actions and the EasyChamp rollout with outcome measurements.

## Approach

Keep scripts outside the Next.js app and public assets. Use fixed curated sources and first-party proof pages for each product. Prefer fixing existing entries over chasing new ones. Return a machine-readable queue with stable IDs for subsequent runs. Keep local reporter data and status files outside git. Exercise the CLI with offline fixtures, then sample the actual public sources. Use the existing site CI and independent review before merge.

## Decisions

### Asked
- None.

### Defaulted
- A free local workflow keeps every external action subject to separate approval. Restricted directories get their rules only.
- Support all three brands with one set of tools. Use the existing published guides and calculators for outreach. No changes to the other products or new landing pages.

### Open
- None.

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Build the read-only backlink queue and request monitor
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/persi-site/scripts/backlinks.mjs, repositories/anton-abyzov/persi-site/scripts/backlinks/catalog.mjs, repositories/anton-abyzov/persi-site/scripts/backlinks/inspect.mjs, repositories/anton-abyzov/persi-site/scripts/backlinks/requests.mjs, repositories/anton-abyzov/persi-site/tests/backlinks.test.ts, repositories/anton-abyzov/persi-site/README.md, repositories/anton-abyzov/persi-site/AGENTS.md, repositories/anton-abyzov/persi-site/CHANGELOG.md | Test: npm test -- tests/backlinks.test.ts

### T-02 Run the live pilot and document the decision
- AC: AC-04 | Files: .specweave/increments/1879-seo-backlink-assistant/reports/ | Test: node repositories/anton-abyzov/persi-site/scripts/backlinks.mjs --live

### T-03 Validate the queue result types and live observations
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/persi-site/tests/backlinks.test.ts, repositories/anton-abyzov/persi-site/scripts/backlinks.mjs, repositories/anton-abyzov/persi-site/scripts/backlinks/inspect.mjs, repositories/anton-abyzov/persi-site/scripts/backlinks/requests.mjs, repositories/anton-abyzov/persi-site/scripts/backlinks/catalog.mjs, repositories/anton-abyzov/persi-site/README.md | Test: npm test -- tests/backlinks.test.ts

### T-04 Hold ambiguous listings and reject invalid watcher startup
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/persi-site/scripts/backlinks/inspect.mjs, repositories/anton-abyzov/persi-site/scripts/backlinks.mjs, repositories/anton-abyzov/persi-site/tests/backlinks.test.ts, repositories/anton-abyzov/persi-site/README.md, .specweave/increments/1879-seo-backlink-assistant/reports/ | Test: npm test -- tests/backlinks.test.ts
