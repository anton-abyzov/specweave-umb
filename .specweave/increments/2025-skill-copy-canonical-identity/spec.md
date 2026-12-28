# Use the same skill version for page content and copy canonicals

## Problem

The public page for `jantoniofc/skillsbank/infinite-gratitude` points to `francostino/opencode-skills-collection/infinite-gratitude`. The audit reads 1,006 and 1,381 characters respectively. Version lookups by the catalog IDs found zero versions on both pages. The real IDs found one and three. The original's scanned commit matches the copy, but the original's GitHub HEAD has changed.

## Scope

Fix identity on the skill detail page. Keep public API identifiers, the public tenant filter, scan policy and candidate ranking intact. Use only read-only production queries. No data edits, migrations or rescans.

## Acceptance Criteria

- [ ] AC-01: The detail page and comparison use the same stored or pinned text. A version with no stored content and no valid commit cannot fall through to HEAD or name a copy. Public API IDs remain unchanged.
- [ ] AC-02: The reported URL names itself or a page with identical visible text. The webmaster audit reports zero problems on verified-skill.com.

## Approach

Use the database ID from the existing public lookup for the detail page's server reads, including the ranking tie-break. Keep the default returned ID for catalog and API callers. Test the mapping against distinct public and database IDs and cover both the canonical link and the note. Check both live URLs with the audit parser.

## Decisions

### Asked
- None.

### Defaulted
- Keep the approved version policy, including an absent excerpt when a version has neither text nor a usable commit.

### Open
- None.

## Tasks

### T-01 Use persisted skill IDs for content and ranking with regression coverage
- AC: AC-01 | Files: repositories/anton-abyzov/vskill-platform/src/lib/data.ts, repositories/anton-abyzov/vskill-platform/src/app/skills/[owner]/[repo]/[skill]/page.tsx, repositories/anton-abyzov/vskill-platform/src/lib/__tests__/skill-content.test.ts, repositories/anton-abyzov/vskill-platform/src/app/skills/[owner]/[repo]/[skill]/__tests__/page.readme.test.tsx | Test: npm --prefix repositories/anton-abyzov/vskill-platform test -- src/lib/__tests__/skill-content.test.ts page.readme.test.tsx --maxWorkers=4

### T-02 Check public canonicals and the webmaster audit
- AC: AC-02 | Files: .specweave/increments/2025-skill-copy-canonical-identity/reports/live.md | Test: python3 scripts/webmaster-audit.py https://verified-skill.com
