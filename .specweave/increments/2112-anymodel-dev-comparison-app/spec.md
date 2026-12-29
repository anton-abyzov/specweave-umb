# Build and verify a multi-model comparison app for anymodel.dev

## Problem

Developers need to know which model handles their actual tasks and why. A gateway price alone cannot answer that. The parked domain sends people straight to Persi. Increment 1511 saw one tagged landing and no tagged download clicks in a week with incomplete tracking. Increment 1512 retired the package and endpoint. There is no proven audience or permission to restore that service.

## Scope

In scope are a private competitive and infrastructure audit, a working standalone web app, real local inference, optional direct own-key comparison, Google sign-in and account storage, attributable Persi links, reproducible indexable resources, a local preview, verification, independent review and a launch decision.

Leave production routing, the API retirement, archived source, old package, shared databases and OAuth clients intact. No paid activation, production data changes, access changes, public posts or new spend. Live cutover and registration of a suitable Google web client require a separate owner decision after review. No subscription resale.

## Acceptance Criteria

- [ ] AC-01: A decision brief distinguishes observed prices, UX, acquisition and infrastructure from unproven traffic, supplier economics and legal assumptions. It compares a gateway, a redirect and an independent tool with measurable launch criteria.
- [ ] AC-02: A visitor can compare two distinct real models on the same prompt without an account or hosted inference charges. They can see download requirements first, cancel, recover from partial failure and compare supplied answers without downloading weights.
- [ ] AC-03: Optional external requests use a visitor's own API access with clear billing and consent. Keys go only to the selected provider, never to our server, saved records, reports or URLs.
- [ ] AC-04: A visitor can grade answers blind, reveal identities and timings, repeat a task, export a decision and carry a useful brief to Persi. Local records survive a refresh and can be removed.
- [ ] AC-05: Configured Google sign-in verifies the provider response and binds a revocable private session to the correct account. Explicitly saved comparisons persist in an isolated database. Other accounts cannot read or change them. Missing configuration fails closed.
- [ ] AC-06: Crawlable, canonical resources give developers original reproducible examples and a workload calculator. Persi links carry only approved campaign data. Private results never enter search, links or analytics.
- [ ] AC-07: Keyboard, phone and desktop visitors can complete the core workflows. The site explains EasyChamp Inc., privacy, pricing, local versus hosted processing and account deletion without legacy product branding.

## Approach

Audit in read-only mode, then build one self-contained app at `apps/anymodel-dev` in the umbrella. Use small instruction models in a browser worker and an opt-in direct provider path. Give the reviewer a real local database and signed identity integration tests with a test issuer outside the deployable entry point. Publish no user-generated content. Keep the domain's prior state recoverable. Capture headless evidence on m4 separately from the public repository. Require cross-family review of the exact implementation after verification.

## Decisions
### Asked
- None. The coordinator requires an offline or staged proof before a single activation decision.
### Defaulted
- Compare outcomes on repeatable tasks, with an optional bring-your-own-key path. Do not subsidize inference or compete on unverified wholesale discounts.
- Use a dedicated Worker with static assets and a local D1 binding for the preview. Share neither account credentials nor user tables with other products.
- Use fixed, reproducible public pages and private reports instead of publishing arbitrary prompts.
### Open
- None for the build. Live credentials, routing and any future billing are outside the preview.

## Review
- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Research the model business, product and reusable assets
- AC: AC-01 | Files: .specweave/increments/2112-anymodel-dev-comparison-app/reports/strategy.md, ~/.specwithcode/m4/evidence/anymodel-dev/research/ | Test: test -s .specweave/increments/2112-anymodel-dev-comparison-app/reports/strategy.md && test -s ~/.specwithcode/m4/evidence/anymodel-dev/research/observations.json

### T-02 Build the comparison workspace, identity, data and public resources
- **Dependencies**: T-01
- AC: AC-02, AC-03, AC-04, AC-05, AC-06, AC-07 | Files: apps/anymodel-dev/ | Test: npm --prefix apps/anymodel-dev run test:integration

### T-03 Prove the complete workflows and document the release boundary
- **Dependencies**: T-02
- AC: AC-02, AC-03, AC-04, AC-05, AC-06, AC-07 | Files: apps/anymodel-dev/, .specweave/increments/2112-anymodel-dev-comparison-app/reports/preview.md, ~/.specwithcode/m4/evidence/anymodel-dev/, README.md, CHANGELOG.md, AGENTS.md | Test: npm --prefix apps/anymodel-dev run test:e2e

### T-04 Preserve partial replies, improve sign-in and clarify the first visit
- **Dependencies**: T-03
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07 | Files: apps/anymodel-dev/, .specweave/increments/2112-anymodel-dev-comparison-app/reports/preview.md, .specweave/increments/2112-anymodel-dev-comparison-app/reports/strategy.md, ~/.specwithcode/m4/evidence/anymodel-dev/, README.md, CHANGELOG.md, AGENTS.md | Test: npm --prefix apps/anymodel-dev test
- The first review passed. Show usable text that reaches a token limit without grading it as complete. Explain provider route limits. Exercise sign-in through a restricted Google destination and a simulated company redirect. Protect focus and late saves, make a no-weight trial easy to find, show ownership at the first visit, and rerun the release checks.
