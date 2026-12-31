<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=../../../.specwithcode/worktrees/specweave-umb/specweave-studio-88fdb8f6/repositories/anton-abyzov/specwithcode base=50c1b2e7126088064f291c0c09e3b2645f4d7557 head=8cedead735495148ca6664b668a9e61b6a3c098f at=2026-12-13T08:11:17.554Z -->
# Review: 1451 Office in SpecWithCode (Sheets, Excel, Whiteboard, Word) — Round 2
Verdict: ship
Depth: deep

- **Commit reviewed:** `anton-abyzov/specwithcode` `8cedead735495148ca6664b668a9e61b6a3c098f` (PR #1648, diff against `50c1b2e7126088064f291c0c09e3b2645f4d7557`; round 1 commit `b0e3368f8006265b87d0b4a4ea80dba9b74c66d6` is an ancestor)
- **Reviewer context:** Fresh cross-family session (Gemini 4 Neon on Antigravity reviewing GPT-6.3-Astra on Codex)
- **Scope audited:** PR #1648 delta (11 files, +255 / -40) and resolution of all 6 December 4 findings from `reports/reviews/review-gemini-4-neon-1.md`
- **Findings:** 0 findings (0 critical, 0 high, 0 medium, 0 low)

## Round 1 Findings Verification

| Round 1 finding | Status | Verified evidence |
| --- | --- | --- |
| [high] Date/1904/hidden-sheet silent loss & midnight carry | Closed | `apps/server/src/design/import/xlsxImport.ts:216-247` carries `roundedMinutes === 1440` into `wholeDays` (`roundedMinutes % 1440`); `xlsxImport.ts:508-511` adds `"1904 date system"` and `"Hidden sheets"`; `xlsxImport.ts:762-764` adds `"Date cells (saved as text)"` for numeric/date cells (`cellType === "n" \|\| "d" \|\| ""`) without falsely flagging text headers. Tested in `apps/server/src/design/import/OfficePreview.test.ts:370-442`. |
| [high] Empty-cell style bridging paints fills and borders | Closed | `apps/server/src/design/import/xlsxImport.ts:390-416, 811-824, 835-860` marks all 7 blank-visible style keys (`fill`, `fillTone`, `topBorder`, `borderTop`, `borderBottom`, `borderLeft`, `borderRight`) in `visibleOnBlank` and prevents `mergeCellMarks` from bridging empty rows for those styles. Tested in `apps/server/src/design/import/xlsxExport.test.ts:83-100`. |
| [medium] Metadata-only `.xlsx` conflict recovery deadlock | Closed | `apps/web/src/components/office/HostWorkbookEditor.tsx:63, 95, 111, 162-166` tracks `rejectedRevision` independently of `sheetJson` and sets `workbookRefreshed` once `shown.revision !== rejectedRevision`, resetting `rejectedRevision` on a subsequent conflict or successful save; `apps/web/src/components/office/SheetView.tsx:149, 173, 666` and `apps/web/src/components/office/useSheetDraft.ts:74-75, 125` unblock fenced force-save when `serverConflict && props.workbookRefreshed`. Tested in `apps/web/src/components/office/SheetView.test.tsx:379-405`. |
| [medium] `.xlsx` round-trip drops `@` text, `thousands: false`, `negative: "parens"`, hidden columns, `gridlines: false` | Closed | `apps/server/src/design/import/xlsxImport.ts:130, 166-191` classifies `numFmtId === 49` / `"@"` as `{ kind: "text" }` and preserves `thousands: false`, `negative: "parens"`, and zero-decimal custom formats; `xlsxImport.ts:607-632, 869-870` reads `showGridLines` (`gridlines: false`) and `col.attrs.hidden` (`hiddenColumns`) even without `width`. Tested in `apps/server/src/design/import/xlsxExport.test.ts:83-100`. |
| [medium] Repeated `.docx` saves grow `word/numbering.xml` unboundedly | Closed | `apps/server/src/design/import/docxExport.ts:263-309, 995-997, 1009, 1075-1086` writes `<!--persi-lists <bulletAbstract> <bulletNum>-->`, verifies the marker, abstract blocks, and contiguous `<w:num>` block before reusing, skips rewriting `word/numbering.xml` when list count does not grow, appends only new `<w:num>` entries when ordered lists grow, and falls back to fresh IDs if foreign or Word-modified numbering is detected. Tested in `apps/server/src/design/import/docxExport.test.ts:104-121`. |
| [low] Whiteboard disk update before iframe `onReady` dropped | Closed | `apps/web/src/components/office/whiteboard/WhiteboardView.tsx:326, 332` guards on `!ready \|\| api === null` and includes `ready` in the external-update `useEffect` dependency array. Tested in `apps/web/src/components/office/whiteboard/WhiteboardView.test.tsx:1-39`. |

## Automated Checks Run (Targeted, Read-Only)

- `pnpm --filter specweave-studio exec vp test run src/design/import/OfficePreview.test.ts src/design/import/docxExport.test.ts src/design/import/xlsxExport.test.ts` — 3 files passed, 46 passed, 3 skipped (optional LibreOffice recalc checks).
- `pnpm --filter @specweave-studio/web exec vp test run src/components/office/SheetView.test.tsx src/components/office/whiteboard/WhiteboardView.test.tsx` — 2 files passed, 32 passed.

Nits: `apps/server/src/design/import/xlsxImport.ts:138-149` built-in Excel `numFmtId` 1/2 and 5-8/37-40 still omit `thousands: false` / `negative: "parens"` (Persi exports custom codes with `numFmtId >= 164` which round-trip); `apps/server/src/design/import/xlsxImport.ts:627-631` relies on `validateSheetDocument` (`packages/shared/src/officeSheet/model.ts:512`) which silently caps `hiddenColumns` at 200 entries on sheets hiding more than 200 columns.
