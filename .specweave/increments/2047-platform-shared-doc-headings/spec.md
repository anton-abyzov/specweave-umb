# 2047 Slop audit of the whole codebase

## Problem

Four JSX pages repeat the heading and paragraph markup already shared by the documentation site.

## Scope

Reuse headings and prose across four docs pages in `vskill-platform`. Preserve behavior, license grants and notices. Leave tests, workflows, hot paths and agent tool contracts to their owners.

## Acceptance Criteria

- [ ] AC-01: The same four pages emit unchanged heading IDs, copy, styles and paragraph markup, with all navigation anchors intact.

## Approach

Use the shared SectionHeading and Prose components and compare the server-rendered output for the current children. Preserve the local inline-code component because its font and radius differ.

## Decisions

### Defaulted

- D-01 Keep one focused pull request per repository. Leave any file under active review alone.

### Open

- none

## Tasks

### T-01 Reuse headings and prose across four docs pages

- AC: AC-01 | Files: repositories/anton-abyzov/vskill-platform/src/app/docs/getting-started/page.tsx, repositories/anton-abyzov/vskill-platform/src/app/docs/plugins/page.tsx, repositories/anton-abyzov/vskill-platform/src/app/docs/submitting/page.tsx, repositories/anton-abyzov/vskill-platform/src/app/docs/workflows/page.tsx | Test: cd repositories/anton-abyzov/vskill-platform && npx vitest run src/app/docs/__tests__/docs-nav.test.ts src/__tests__/mdx-components.test.tsx --maxWorkers=4
