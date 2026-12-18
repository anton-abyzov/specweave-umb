# No vendor lock-in section on the SpecWithCode landing page

## Problem

The owner asked on November 30, 2026 for the landing page (specwithcode.com, `https://spec-weave.com/code/`) to explain that SpecWithCode has no vendor lock-in: open file formats (Excel and others), apps for Mac, Windows and Linux, several providers, your own data on your own machines. The page today says "Your accounts, your machines" once in the closing line, and nowhere says what format the work is saved in or how a person leaves with it.

The hook is the @ClaudeDevs launch of Projects in Claude Code (September 17, 2026, https://x.com/ClaudeDevs/status/2100633571543367691): a project is one conversation and Claude splits the work into parallel cloud threads. Agent apps now do projects; the question a buyer asks next is where the work lives and whether it can leave.

## Scope

In: one "No vendor lock-in" section on `/code/` with four claims, each checked in the app source at the released tag v1.1.4; one FAQ entry (also in the FAQPage structured data); strings in all 8 locales; guard tests. Out: the app README (PR anton-abyzov/specwithcode#1113 rewrites it and is open with conflicts, owned by another thread; the line goes to that thread), the download page, new screenshots.

## Acceptance Criteria

- [x] AC-01: `https://spec-weave.com/code/` shows a section with id `no-lock-in` whose heading says "No vendor lock-in", with four claims: open file formats, every major agent on your own sign-in (with each provider's own logo), Mac, Windows and Linux apps, and work kept on your machines and in your repo.
- [x] AC-02: Every format and platform the section names is backed by code in the released app (v1.1.4): `.xlsx` and `.csv` for sheets, `.docx` with PDF and Markdown export for documents, `.excalidraw` for whiteboards, `.pptx`, `.pdf`, `.svg`, `.png` and `.html` for design exports. The evidence is in `reports/claims.md`.
- [x] AC-03: The section keeps the claim limits: no savings or resale wording, the cloud-provider qualification stays, the Excel caveat (charts, pivot tables and comments are not kept on save) is on the page, no fork or T3 wording, no named competitor.
- [x] AC-04: A FAQ entry "Can I leave SpecWithCode and keep my work?" is on the page and in the FAQPage JSON-LD.
- [x] AC-05: Every new string exists in all 8 locale `code.json` files; `code-landing.test.ts` passes and the docs-site build succeeds.
- [x] AC-06: A reviewer from another model family checks each claim against the app source before merge; findings are fixed or answered.
- [x] AC-07: The change is merged, deployed, and verified live with headless before and after screenshots at 1440 and 375 width.

## Approach

1. `docs-site/src/components/code/NoLockIn.tsx` and `NoLockIn.module.css`: the section, four cards in the page's existing card style, provider marks from `static/img/studio/providers/` (the same files the page already uses), format chips as plain text.
2. `docs-site/src/pages/code.tsx`: render `<NoLockIn />` after the benefit rows and before the setup steps (the objection sits next to the decision to install), declare the anchor, add the FAQ entry.
3. `docs-site/i18n/*/code.json`: the new strings in de, es, fr, ja, ko, pt-BR, ru, zh-CN.
4. `docs-site/src/__tests__/code-landing.test.ts`: the section exists, names only formats the app writes, carries the Excel caveat and the cloud qualification, and has every string in every locale.

Rejected: naming Claude Code Projects on the page (the hook frames the section's intro without naming another product; the page stays respectful of every provider). Rejected: "everything you make opens without SpecWithCode": designs and thread history live in the app's own store, so only exported files are claimed.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 README: not touched here; PR anton-abyzov/specwithcode#1113 owns the README rewrite and is open with conflicts. Suggested line for it: "No vendor lock-in: documents are .docx, whiteboards .excalidraw, sheets export to .xlsx and .csv, and work runs on your own accounts and machines."
- D-02 Placement: after the benefit rows, before "Set it up in three steps".
### Open
- none

## Tasks

### T-01 No vendor lock-in section, FAQ entry and translations
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specweave/docs-site/src/components/code/NoLockIn.tsx, repositories/anton-abyzov/specweave/docs-site/src/components/code/NoLockIn.module.css, repositories/anton-abyzov/specweave/docs-site/src/pages/code.tsx, repositories/anton-abyzov/specweave/docs-site/i18n/, repositories/anton-abyzov/specweave/docs-site/src/__tests__/code-landing.test.ts | Test: `cd repositories/anton-abyzov/specweave/docs-site && npx vitest run src/__tests__/code-landing.test.ts`

### T-02 Cross-family claim review
- AC: AC-06 | Files: .specweave/increments/1586-no-vendor-lock-in-landing/reports/ | Test: `test -s .specweave/increments/1586-no-vendor-lock-in-landing/reports/review.md`

### T-03 Merge, deploy and live check
- AC: AC-07 | Files: .specweave/increments/1586-no-vendor-lock-in-landing/reports/ | Test: `curl -fsSL https://spec-weave.com/code/ | grep -q 'id="no-lock-in"'`
