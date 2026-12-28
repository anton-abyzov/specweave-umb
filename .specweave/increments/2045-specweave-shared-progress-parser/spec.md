# 2045 Slop audit of the whole codebase

## Problem

Progress comments, automatic closure and progress sync have three copies of the same acceptance criteria parser. Two copies of issue lookup also describe a retired frontmatter source.

## Scope

Share progress and issue link parsing in `specweave`. Preserve behavior, license grants and notices. Leave tests, workflows, hot paths and agent tool contracts to their owners.

## Acceptance Criteria

- [ ] AC-01: Progress comments and closure preserve checkbox state, numbering, simple and compound story IDs, metadata precedence, and the missing-metadata fallback. Existing public imports still work.

## Approach

Extract the core parser without importing the sync orchestrator into its own plugins. Re-export the existing public functions. Share the two identical metadata readers in the plugin, fix the stale comments and compare the old and new parsers on mixed inputs.

## Decisions

### Defaulted

- D-01 Keep one focused pull request per repository. Leave any file under active review alone.

### Open

- none

## Tasks

### T-01 Share progress and issue link parsing

- AC: AC-01 | Files: repositories/anton-abyzov/specweave/src/core/ac-progress-sync.ts, repositories/anton-abyzov/specweave/src/core/ac-state-parser.ts, repositories/anton-abyzov/specweave/plugins/specweave/lib/integrations/github/github-ac-comment-poster.ts, repositories/anton-abyzov/specweave/plugins/specweave/lib/integrations/github/github-us-auto-closer.ts, repositories/anton-abyzov/specweave/plugins/specweave/lib/integrations/github/github-issue-links.ts | Test: cd repositories/anton-abyzov/specweave && npx vitest run tests/unit/plugins/github/github-ac-comment-poster.test.ts tests/unit/plugins/github/github-us-auto-closer.test.ts tests/unit/plugins/github/github-ac-sync-integration.test.ts tests/unit/core/ac-progress-sync.test.ts tests/unit/core/ac-progress-sync-integration.test.ts tests/unit/sync/github-ac-comment-dedup.test.ts
