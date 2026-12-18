# Saving over an Excel file with threaded comments warns before they are lost

## Problem

The Sheet editor saves an `.xlsx` by rebuilding the whole package from the sheet data (`apps/server/src/design/import/WorkbookSave.ts`, `packages/shared/src/officeSheet/xlsxParts.ts`). Parts it cannot write are listed before the first edit ("Saving here rewrites the file without: ...", `apps/web/src/components/office/HostWorkbookEditor.tsx`). The importer's check (`apps/server/src/design/import/xlsxImport.ts:486`) flags only legacy `xl/commentsN.xml`. Modern threaded comments live in `xl/threadedComments/threadedCommentN.xml` with authors in `xl/persons/person.xml`.

- A workbook written by Excel 365 also carries a legacy placeholder part, so today it shows "Cell comments", but nothing says the threads, replies and resolved state go too.
- A workbook with threaded comments and no legacy part (other producers, or a file whose legacy part was stripped) shows no warning, and a save silently drops every comment.

Found in the 1586 landing-page claims review (`.specweave/increments/1586-no-vendor-lock-in-landing/reports/review-r1-gpt-6.2-sol.md`, `responses-r1.md`).

## Scope

In: detect threaded comments in the xlsx loss check, so the editor stays read-only until the person accepts the loss; tests on a real Excel-written fixture and on a threaded-only variant of it.

Out: keeping comments through a save (see D-01); the landing-page wording (1586); the VML comment shapes being listed as "Embedded drawings/images".

## Acceptance Criteria

- [x] AC-01: Opening an `.xlsx` that has a threaded-comment part lists "Threaded comments" among the features a save does not keep, whether or not a legacy comments part is present.
- [x] AC-02: A workbook whose only comments are threaded (no `xl/commentsN.xml`) opens read-only in the editor until "Edit anyway", because its loss list is no longer empty.
- [x] AC-03: A persons part alone (no threaded comments) adds no warning, and a workbook without comments keeps its current loss list.
- [x] AC-04: The tests use a real Excel 365-written `.xlsx` with threads, replies and a resolved thread, with its source and license recorded next to it, and fail on the code before the fix.

## Approach

1. `apps/server/src/design/import/xlsxImport.ts`: add "Threaded comments" when a part sits under `xl/threadedComments/`, or when `[Content_Types].xml` declares the threaded-comments content type (`application/vnd.ms-excel.threadedcomments+xml`) for a part elsewhere.
2. `apps/server/src/design/import/fixtures/threaded-comments.xlsx`: Excel 365 output from JuliaData/XLSX.jl (MIT, `test/data/threaded_comments.xlsx`, commit `390662dfc`), with `threaded-comments.NOTICE.md` carrying the source and license.
3. `apps/server/src/design/import/xlsxThreadedComments.test.ts`: reads the fixture as-is, a variant with the legacy comments and VML parts removed, and a persons-only variant, through `readXlsxWorkbook` and through `previewWorkbook`, whose non-empty `unsupportedFeatures` is what keeps `HostWorkbookEditor` read-only until "Edit anyway".

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Warn instead of preserving. The save rebuilds every part from sheet JSON, and the editor can insert and delete rows and columns and rename or delete tabs (`packages/shared/src/officeSheet/edit.ts:607-690`). Grafting the original comment parts back would leave threads anchored to the wrong cells, which is worse than a disclosed loss. Legacy comments, charts and pivots are handled the same way.
- D-02: The label is "Threaded comments", next to the existing "Cell comments". Excel 365 files list both, which matches Excel's own split between notes and comments.
### Open
- none

## Tasks

### T-01 Detect threaded comments in the xlsx loss check
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/design/import/xlsxImport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/design/import/xlsxThreadedComments.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/design/import/fixtures/threaded-comments.xlsx, repositories/anton-abyzov/specwithcode/apps/server/src/design/import/fixtures/threaded-comments.NOTICE.md | Test: cd repositories/anton-abyzov/specwithcode/apps/server && corepack pnpm exec vp test run src/design/import/xlsxThreadedComments.test.ts
