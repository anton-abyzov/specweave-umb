# 1692: Rename Percy to Persi everywhere

## Problem

On December 6, 2026 the owner repositioned the product face to **Persi** ("personal super intelligence", persi.dev; `decision_persy_brand.md` rev 7). The personal assistant is still called **Percy** in every user-visible surface: app UI in all locales, iPhone/Watch/CarPlay and Android clients, the assistant's default name, docs, the docs site (spec-weave.com/code) and project memory. BrowserStack holds the PERCY US mark (reg. 7335209), one more reason not to keep the old name. Never write Percy or Persy in new copy.

## Scope

- `repositories/anton-abyzov/specwithcode`: every user-visible "Percy"/"Persy" (UI strings, all i18n locales, iOS/Watch/CarPlay, Android, default assistant name constants, doc comments, docs/, READMEs, store listing text) becomes "Persi". Test expectations follow the renamed strings.
- `repositories/anton-abyzov/specweave`: docs-site code page (Benefits component + 8 i18n code.json locales).
- Umbrella: project memory index lines and the assistant/brand decision files (via memory API; file names keep their historical names).
- Out of scope / keep unchanged: install and storage identifiers (bundle id, signing publisher, update feed, `~/.specwithcode`), stored data (existing assistant project titles stay "Percy" in the database; renaming them would be a data migration needing owner approval), internal identifiers containing `percy` (setting ids, RPC/wire names, routes, file and class names such as `percy.ts`, `PercySharedSetting.tsx`, `FixtureOnePercy.swift`, `OnePercyTests`, `USE_MY_PERCY_PHRASE`, test ids, CSS classes, CLI command `percy`), historical records (increment specs, ledgers, old reports, CHANGELOG.md entries, docs/research), and `vskill` (zero hits). `maxItemsPerSync` and `wrapperSymbol` are case-insensitive false positives.

## Acceptance Criteria

- [ ] AC-01: No user-visible "Percy" or "Persy" remains in specwithcode (UI strings in every locale, iOS/Watch/CarPlay, Android, docs, READMEs, store listing) or on the specweave docs site; the display name everywhere is "Persi".
- [ ] AC-02: New personal assistants are created and displayed as "Persi" (`DEFAULT_PERSONAL_ASSISTANT_NAME`, `DEFAULT_SHARED_ASSISTANT_NAME`, client create paths, empty-title fallbacks), while existing stored titles and all internal identifiers keep working; no database value, setting id, wire name, RPC name, routine id or install identifier changes.
- [ ] AC-03: Voice recognition keeps working: spoken "percy"/"перси" map to the display text "Persi" in the Watch/iOS voice hint tables.
- [ ] AC-04: Assistant descriptions in user-facing copy match the Persi positioning: personal assistant AND software factory, never only an assistant; "super intelligence" explains the name only and is not claimed as a product property.
- [ ] AC-05: Affected test suites pass in both repos; PRs merge green.
- [ ] AC-06: An adversarial review on Gemini 4 Neon (Copilot Enterprise) independently confirms AC-01 and the identifier/compatibility handling; findings fixed.
- [ ] AC-07: Project memory (MEMORY.md index lines, `decision_personal_assistant_percy.md`, related entries) says Persi; the inventory with per-hit classification is saved under this increment's `reports/`.

## Approach

Word-boundary replace of `Percy` -> `Persi` (and `Persy` -> `Persi`) across source, docs and i18n; `\b` leaves camel-case identifiers (`PercyShared...`, `OnePercy...`) and all lowercase `percy` identifiers untouched. Verified beforehand: no production code compares a stored value against the literal "Percy" (only test fixtures, which follow the rename). i18n phrase keys are the English source strings, so key and usage rename together and stay consistent. Open PRs that still add "Percy" text (specwithcode #1360, #1354, #1365, #1368, #1369, #1370) get a message to their threads to use Persi.

## Review

Round 1 on Gemini 4 Neon (Copilot Enterprise), per the owner's explicit request.

## Tasks

### T-01: Inventory and classification
- AC: AC-07 | Files: .specweave/increments/1692-percy-to-persi-rename/reports/ | Test: inventory file lists every hit with a classification

### T-02: specwithcode rename
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps, repositories/anton-abyzov/specwithcode/packages, repositories/anton-abyzov/specwithcode/docs | Test: affected unit tests pass; rg finds no user-visible Percy/Persy

### T-03: specweave docs-site rename
- AC: AC-01, AC-05 | Files: repositories/anton-abyzov/specweave/docs-site | Test: docs-site builds; rg finds no Percy/Persy in docs-site

### T-04: Project memory updates
- AC: AC-07 | Files: project memory via studio_project_memory_write | Test: MEMORY.md index and assistant decision file read Persi

### T-05: Adversarial review and fixes
- AC: AC-06 | Files: PRs | Test: Gemini 4 Neon verdict recorded; findings fixed

### T-06: Merge and release
- AC: AC-05 | Files: PRs | Test: PRs merged green; docs site released through its normal process; app releases itself
