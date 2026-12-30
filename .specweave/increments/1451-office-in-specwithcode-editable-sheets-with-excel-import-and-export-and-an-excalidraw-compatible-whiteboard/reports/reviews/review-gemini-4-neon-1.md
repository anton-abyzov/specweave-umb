<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=1c78231e4038b08ad01f5177866034b3a01b3f0c head=b0e3368f8006265b87d0b4a4ea80dba9b74c66d6 at=2026-12-04T17:56:09.986Z -->
# Review: 1451 Office in SpecWithCode (Sheets, Excel, Whiteboard, Word)

Verdict: fix first
Depth: deep

- **Commit reviewed:** `anton-abyzov/specwithcode` `b0e3368f8006265b87d0b4a4ea80dba9b74c66d6` (PRs `anton-abyzov/specwithcode#848`, `anton-abyzov/specwithcode#852`, `anton-abyzov/specwithcode#853`)
- **Reviewer context:** Fresh cross-family session (Gemini 4 Neon reviewing Claude Opus 5.5 implementation)
- **Scope audited:** Kept ACs `AC-01`, `AC-02`, `AC-03`, `AC-05`, `AC-06`, `AC-07`, `AC-08`, `AC-11` (`AC-04`, `AC-09`, `AC-10`, `AC-12`, `AC-13`, `AC-14` explicitly deferred to increment 1638)
- **Findings:** 6 findings (0 critical, 2 high, 3 medium, 1 low)

## [high] apps/server/src/design/import/xlsxImport.ts:28-55, 203-235, 767-768 — Silent `.xlsx` data loss on save-back for date/datetime cells, 1904 workbooks, and hidden sheets

**AC-06 violation:** AC-06 requires that *"When a `.xlsx` uses features the editor does not model, the UI names them before saving back so nothing is lost silently."*

- `parseCachedCellValue` (`xlsxImport.ts:46-54`) converts numeric Excel date serials (`isDate === true`) into plain ISO text strings via `excelSerialToIsoDate` (`xlsxImport.ts:203-235`), which drops seconds and also wraps `23:59:30–23:59:59` backward to `00:00` on the *same* date (`Math.round(frac * 24 * 60) % (24 * 60)` without advancing `wholeDays`).
- `xlsxImport.ts:768` discards the cell's number format (`const fmt = isDate ? undefined : styles.xfFormat[styleIdx]`).
- Neither date/datetime cells (when no non-`XNPV`/`XIRR` live formula references them), nor `<workbookPr date1904="1"/>` (`xlsxImport.ts:482-483`), nor hidden worksheets (`<sheet state="hidden|veryHidden"/>` at `xlsxImport.ts:555-580`) are added to `unsupported`.
- `apps/web/src/components/office/HostWorkbookEditor.tsx:30-37, 74` gates the loss banner strictly on `preview.unsupportedFeatures.length > 0`. Opening a standard `.xlsx` containing date columns (e.g. invoice dates + `=SUM(B2:B10)`) opens immediately editable with zero warning. On the first edit, `WorkbookSave.ts` rewrites the workbook via `writeXlsxWorkbook`, silently turning every numeric Excel date cell into a shared string (`t="s"`, General format, no date serial, seconds dropped — breaking downstream Excel date formulas, sorting, and pivot grouping), resetting 1904 workbooks to 1900, and unhiding hidden tabs.

**Fix:** Record `"Date cells (saved as text)"` whenever any numeric date serial is converted to text (plus `"1904 date system"` when `date1904` is true and `"Hidden sheets"` when `sheetNode.attrs.state` is `"hidden"` or `"veryHidden"`), and fix `excelSerialToIsoDate` so `Math.round(frac * 1440) === 1440` increments `wholeDays` instead of wrapping to `00:00` on the previous day.

## [high] apps/server/src/design/import/xlsxImport.ts:272-298, 371-413, 795-817 — Empty-cell style bridging paints fills and borders onto blank cells on import and corrupts `.xlsx` on save-back

- `xlsxImport.ts:795-817` passes `isEmpty` as `mayCover` to `keep(styleMarks, cellStyles, isEmpty)` with the comment *"A number format, bold and alignment show nothing on an empty cell, so a range may run over one."*
- However `styles.xfStyle` (`xlsxImport.ts:272-298, 323-328`) includes styles that visibly render on empty cells: background fills (`fill`, `fillTone`) and borders (`topBorder`, `borderTop`, `borderRight`, `borderBottom`, `borderLeft`).
- Whenever two filled cells in the same column share a fill or border (such as two shaded section headers or two bordered total rows) separated by up to `MAX_BRIDGED_ROWS = 64` empty rows, `mergeCellMarks` (`xlsxImport.ts:371-413`) merges them into one contiguous range (e.g. `A2:A10`), painting that background fill or border onto every blank cell in between in `SheetView`.
- On save-back, `packages/shared/src/officeSheet/xlsxParts.ts:300-325` explicitly writes `<c r="..." s="..."/>` for every empty cell inside `tab.styles` ranges (up to area 2,000), permanently persisting the spurious fills and borders into the saved `.xlsx`.

**Fix:** Only pass `isEmpty` as `mayCover` for styles that contain no fill or border properties (or split fill/border marks from text-only style marks before calling `mergeCellMarks`).

## [medium] apps/web/src/components/office/useSheetDraft.ts:118-129 — "Keep my edits" conflict recovery deadlocks on external `.xlsx` metadata-only changes

- `apps/web/src/components/office/HostWorkbookEditor.tsx:55-68, 76-90` detects save conflicts via the `.xlsx` file revision (`expectedRevision`), calls `props.onReload()`, and updates `shown.revision` and `shown.text` (`preview.sheetJson`).
- Clicking **Keep my edits** calls `save(doc, { force: true })` in `useSheetDraft.ts:118-129`, which refuses whenever `incomingRevision === queue.base`, where `incomingRevision = sheetContentRevision(props.text)` (hash of `sheetJson`, not the `.xlsx` file revision).
- If Excel or another tool updates unmodeled metadata/formatting in the `.xlsx` (changing the file revision on disk without changing `sheetJson`), saving conflicts, reloading updates `preview.revision` while `incomingRevision` remains equal to `queue.base`, and **Keep my edits** stays permanently stuck at `"Waiting for the latest revision before overwriting."`.

**Fix:** Pass an explicit optional `externalRevision` prop from `HostWorkbookEditor` (`shown.revision`) into `SheetView` / `useSheetDraft` so conflict/force-save tracking uses the actual file revision rather than `sheetContentRevision(props.text)` alone.

## [medium] apps/server/src/design/import/xlsxImport.ts:125-177, 586-615 — `.xlsx` export → import round-trip silently drops `text` format (`@`), `thousands: false`, `negative: "parens"`, hidden columns, and `gridlines: false`

- `packages/shared/src/officeSheet/xlsxParts.ts:75-90, 326-339` writes `@` (`text` format), ungrouped numbers (`0` / `0.00`), parenthesized negatives (`...;(...)`), `<col ... hidden="1"/>`, and `<sheetView ... showGridLines="0"/>`.
- `xlsxImport.ts:125-177` (`classifyNumFmt`) does not recognize `numFmtId === 49` or `formatCode === "@"`, drops `thousands: false`, and ignores parenthesized negative formats; `xlsxImport.ts:586-615` ignores `col.attrs.hidden` and `sheetView.attrs.showGridLines`.
- Importing a SpecWithCode-exported `.xlsx` or saving back an `.xlsx` with hidden columns, hidden gridlines, or `@` text-formatted codes silently drops those properties without listing them in `unsupportedFeatures`.

**Fix:** Parse `numFmtId === 49` / `"@"` as `{ kind: "text" }`, preserve `thousands: false` and `negative: "parens"` in `classifyNumFmt`, and read `col.attrs.hidden` (`hiddenColumns`) and `sheetView.attrs.showGridLines === "0"` (`gridlines: false`).

## [medium] apps/server/src/design/import/docxExport.ts:897-904, 954-974 — Repeated saves of a `.docx` with lists grow `word/numbering.xml` unboundedly

- On every save of a `.docx` containing any list (`ctx.usesLists === true`), `buildDocx` allocates fresh `absBase` / `numBase` IDs (`maxAttr(...) + 1`) and appends two full 9-level `<w:abstractNum>` blocks (~3.2 KB, ~150 XML elements) plus new `<w:num>` definitions to `word/numbering.xml` without pruning prior unreferenced SpecWithCode numbering blocks.
- Because `DocumentEditor` autosaves every 1.2s (`autosaveMs = 1200`), editing a `.docx` with lists continuously bloats `word/numbering.xml` with dead list definitions until it eventually hits `XML_LIMITS.elements` / `xmlPartBytes` (`too_large`).

**Fix:** Mark SpecWithCode-generated `<w:abstractNum>` / `<w:num>` entries (or prune unreferenced numbering entries not referenced by `word/styles.xml`, headers/footers, or the rewritten `word/document.xml`) before inserting updated definitions.

## [low] apps/web/src/components/office/whiteboard/WhiteboardView.tsx:264-284, 309-329 — Disk update arriving before Excalidraw iframe `onReady` is silently dropped

- `WhiteboardView` captures initial `props.text` once in `useState` (`WhiteboardView.tsx:264-265`), and the external-update `useEffect` (`WhiteboardView.tsx:309-329`) returns early when `apiRef.current === null` while omitting `ready` from its dependency array (`[incomingRevision, parsed, props.text]`).
- If the `.excalidraw` file changes on disk while the iframe is still booting, the canvas never reloads the newer content after `onReady` and retains a stale `current.base`, causing the user's first edit to hit an avoidable conflict.

**Fix:** Add `ready` to the dependency array of the external-update `useEffect` at `WhiteboardView.tsx:329`.

## Lane & Verification Notes

- **Lane W (Whiteboard — AC-07, AC-08):** Offline Excalidraw font bundling, iframe CSP (`WHITEBOARD_FRAME_CSP`), desktop custom protocol serving, 16 MB read/write caps, and atomic saves verified solid aside from the low-severity pre-ready race above.
- **Lane D (Word Documents — AC-11):** Security and file-safety controls are strong (`OfficeDocumentEdit.ts` `O_NOFOLLOW`, inode/parent-directory re-check, per-inode write serialization, backup/rollback on partial write, CAS `expectedRevision`; `documentPdf.ts` sandboxed hidden `BrowserWindow` with JS disabled and `webRequest` lockdown; `docxEdit.ts` thorough loss-on-save detection and UI blocking banner). Only the `word/numbering.xml` growth issue survived audit.
- **Verification gap (process note):** `reports/verify.md` cites green CI `main` (`b0e3368f`) and PR runs, but `.github/workflows` does not install LibreOffice (so the LibreOffice recalc check in `packages/shared/src/officeSheet/xlsxExport.test.ts` is skipped in CI and unavailable on M5) and does not execute the Playwright office suites (`apps/web/tests/office-sheets/editor.mjs`, `apps/web/tests/office-whiteboard/shoot.mjs`); the M5 scratch checkout also has no `node_modules`, so findings were verified statically from source.

Nits: `docxExport.ts:624-627` `rootAttributes` regex skips single-quoted XML attributes on `<w:document>`; `docxExport.ts:922` drops old media using substring match `otherRels.includes(fileName)` instead of parsed targets.
