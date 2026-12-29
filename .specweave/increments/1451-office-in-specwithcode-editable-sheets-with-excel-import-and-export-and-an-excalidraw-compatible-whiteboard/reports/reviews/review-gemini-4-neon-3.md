<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=ae5ad315cd32e4ae33ed60b23073824544b14aae head=ae5ad315cd32e4ae33ed60b23073824544b14aae at=2026-12-29T14:02:49.087Z -->
# Review: 1451 Office in SpecWithCode (Sheets, Excel, Whiteboard, Word) — Closing Review
Verdict: fix first
Reviewer context: new session (Gemini 4 Neon on Antigravity, cross-family review of Claude Opus 5.6 closing evidence)

- **Commit reviewed:** `anton-abyzov/specwithcode` `ae5ad315cd32e4ae33ed60b23073824544b14aae` (checked in `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-office/umb/repositories/anton-abyzov/specwithcode`; round 1 `b0e3368f8006` and PR #1648 `9a429971fc` / `8cedead735` are ancestors; `dc8dc56cb9` differs from `ae5ad315cd` only in 4 `package.json` version bumps)
- **Scope audited:**
  1. Office code changed since `9a429971fc` (`9a429971fc..ae5ad315cd`) across `apps/web/src/components/office`, `apps/server/src/design/import`, `packages/shared/src/officeSheet`, `packages/shared/src/officeDocument`, `apps/server/src/mcp/toolkits/office`, plus `apps/server/src/project/OfficeArtifacts.ts` and `apps/web/src/components/studio/shell/ProjectArtifactShelf.tsx`.
  2. `reports/acceptance-2026-12-29.md` and `spec.md` ("Scope narrowed on December 29, 2026") verified against `reports/browser-2026-12-29/*`, `63546add68^:apps/web/tests/office-{sheets,whiteboard,document}/*`, and repository unit tests.
- **Findings:** 0 code findings; 6 acceptance-evidence findings (4 high, 2 medium) in `reports/acceptance-2026-12-29.md` and `spec.md`

## Code Changes Since `9a429971fc` (0 Findings)

No office code change between `9a429971fc` and `ae5ad315cd32e4ae33ed60b23073824544b14aae` breaks AC-01, AC-02, AC-03, AC-05, AC-06, AC-07, AC-08 or AC-11, and all 6 round-1 findings fixed in PR #1648 remain closed:

- `a1bb664e75` (`apps/web/src/components/office/whiteboard/frame/main.tsx`): wraps `<WhiteboardCanvas>` in a `FrameBoundary` error boundary forwarding errors to `host.onError`. Defensive improvement only.
- `a8410a39fd`, `135d71e39c` (`apps/server/src/project/OfficeArtifacts.ts`, `apps/server/src/mcp/toolkits/office/handlers.test.ts`): moves POSIX sheet lock files from shared `/tmp/specwithcode-sheet-locks` (`01777`/`0666`) to per-user `/run/user/<uid>/specwithcode-sheet-locks` (fallback `/tmp/specwithcode-sheet-locks-<uid>`) at `0700`/`0600` with owner checks. Sound and covered by tests.
- `459a2f08c8` (`OfficeDocumentEdit.test.ts`, `OfficePreview.test.ts`, `xlsxExport.test.ts`, `document.test.ts`): test-only `layerPrivateHome` isolation.
- `apps/web/src/components/studio/shell/ProjectArtifactShelf.tsx`: header label and `otherProject` badge changes; New menu entries untouched.

## Acceptance Evidence Findings

## [high] reports/acceptance-2026-12-29.md:9 and spec.md:69 — AC-01 claims `sheets.log` proved file persistence, but the fixture saves only in memory

- `reports/acceptance-2026-12-29.md:9` states "`sheets.log`: typing, Enter, Tab, Esc, F2, double-click, Delete and Backspace, recalculation and the saved file. The value lives in the file, so a restart reads it back." `spec.md:69` repeats "The value is saved in the file, which the app reads again when it starts."
- In `63546add68^:apps/web/tests/office-sheets/main.tsx:62-75` (`EditSheet`), `SheetView`'s `onSave` writes only to JS memory (`window.sheetSaved = contents; setText(contents); return true;`), and `63546add68^:apps/web/tests/office-sheets/editor.mjs:14,39` reads `window.sheetSaved`. `sheets.log` never wrote a `.sheet.json` file to disk or reloaded one from disk.
- Fix: State that `sheets.log` verifies the serialized `onSave` payload in memory (not disk persistence), cite `apps/server/src/mcp/toolkits/office/handlers.test.ts` (CI) for server-side `.sheet.json` compare-and-set disk writes, and record that saving from the browser through `SheetFileView` to disk and restarting the app were not run.

## [high] spec.md:70 and reports/acceptance-2026-12-29.md:10 — AC-02 claims "Still unverified: Nothing today", contradicting unrun `Ctrl+C`/`X`/`V` and an unasserted `PageUp`

- `spec.md:70` lists `Still unverified: Nothing today. A later break in a key would not be caught by a browser test.`
- That contradicts `reports/acceptance-2026-12-29.md:10` and `63546add68^:apps/web/tests/office-sheets/editor.mjs:11,134-146`: on macOS (`M5`), `clip = process.platform === "darwin" ? "Meta" : mod`, so Windows/Linux `Ctrl+C`, `Ctrl+X` and `Ctrl+V` never ran.
- In `63546add68^:apps/web/tests/office-sheets/editor.mjs:102-106`, `PageDown` asserts `row >= 10`, but `await press(page, "PageUp")` is immediately followed by `await press(page, "Mod+a")` with zero assertion on the resulting cell address. `apps/web/src/components/office/sheetKeyboard.test.ts:38` also covers `PageDown` only, not `PageUp`.
- Fix: Update `spec.md:70` and `reports/acceptance-2026-12-29.md:10` to name Windows/Linux `Ctrl+C`/`X`/`V` and `PageUp` (pressed without assertion in `editor.mjs:105`) as unverified.

## [high] reports/acceptance-2026-12-29.md:14 and spec.md:29,67-73 — AC-07 marks `met` with zero coverage of the New whiteboard button and a no-op Space-drag pan check

- AC-07 (`spec.md:29`) requires "A New whiteboard button creates `.specweave/artifacts/<name>.excalidraw`; it opens in the embedded Excalidraw editor". Both `whiteboard.log` (`63546add68^:apps/web/tests/office-whiteboard/main.tsx:79`) and `whiteboard-supplement.log` mount `<WhiteboardView>` directly without the Artifacts shelf, and `apps/web/src/components/office/whiteboard/newWhiteboard.ts` and `newWhiteboardEntry.tsx` have no unit tests in the repository (`whiteboardRequest.test.tsx:26` mocks `useCreateWhiteboard`). Neither `acceptance-2026-12-29.md:14` nor `spec.md:67-73` notes this was not run.
- `63546add68^:apps/web/tests/office-whiteboard/shoot.mjs:308-323` records `scrollBefore = JSON.stringify(canvas.getBoundingClientRect())`, runs Space-drag, and asserts only `(await saves(page)).length === savesBeforePan` and `typeof scrollBefore === "string"`. It never checks post-drag coordinates or canvas scroll state, so it passes even if panning does nothing.
- All `ControlOrMeta+...` shortcuts in `office-whiteboard/shoot.mjs:248-305,692-748` and `whiteboard-supplement.mjs:190` ran on M5 with `Meta` (Cmd) only; Windows/Linux `Ctrl` hotkeys (except toolbar `Ctrl+Y` at `whiteboard.log:76`) were not run and are not listed as not run.
- Fix: Disclose in `reports/acceptance-2026-12-29.md:14` and `spec.md:67-73` (and accepted skips if not running them) that the New whiteboard button, Space-drag viewport movement and Windows/Linux `Ctrl` whiteboard shortcuts were not verified.

## [high] reports/acceptance-2026-12-29.md:16 and spec.md:31,73 — AC-11 omits unrun Export Markdown UI, editor images/underline/italic, 12 of 19 Docs shortcuts, New document and `doc_write`/`doc_read`

- `reports/acceptance-2026-12-29.md:16` and `spec.md:73` name only Microsoft Word and desktop Export PDF as unrun.
- **Export Markdown:** `63546add68^:apps/web/tests/office-document/main.tsx:50-52` wires `onExportMarkdown`, but `63546add68^:apps/web/tests/office-document/shoot.mjs` never clicks Export Markdown or checks `fixture.markdown`, and no `DocumentEditor` test invokes `onExportMarkdown`. Unit coverage in `packages/shared/src/officeDocument/markdown.test.ts` (CI) is uncited.
- **Images, underline and italic in the editor:** `office-document/shoot.mjs:36-55,155-206` seeds no images and no underline, and edits only `h2`, `strong`, nested `ul`, undo/redo and opening/cancelling the link bar (`Mod+K` + `Escape`). Rendering/inserting images and editing italic/underline in the browser editor were not run (`documentModel.test.ts` is uncited).
- **Documented Docs shortcut set:** `apps/web/src/components/office/document/documentExtensions.ts:191-211` documents 19 shortcuts; `document.log` tests only 7 (`Mod+Alt+2`, `Mod+B`, `Mod+Shift+8`, `Tab`, `Mod+Z`, `Mod+Shift+Z`, `Mod+/`, plus `Mod+K` open-only), all with `Meta` (Cmd) on M5.
- **New document and MCP tools:** Neither `document.log` nor `libreoffice.log` runs them; their CI unit tests (`apps/web/src/components/studio/shell/newDocumentEntry.test.tsx`, `apps/server/src/mcp/toolkits/office/document.test.ts`) are uncited.
- Fix: Cite the CI unit tests for what they actually cover (`markdown.test.ts`, `documentModel.test.ts`, `newDocumentEntry.test.tsx`, `document.test.ts`) and state explicitly in `reports/acceptance-2026-12-29.md:16` and `spec.md:73` that Export Markdown UI, editor images/italic/underline editing, the remaining 12 documented Docs shortcuts (and Windows/Linux Ctrl variants) and the New document UI flow were not run in the browser.

## [medium] reports/acceptance-2026-12-29.md:13 — AC-06 claims `met` without citing `OfficeDocumentPreview.test.tsx` or disclosing unrun browser `.xlsx` edit/import flows

- `reports/acceptance-2026-12-29.md:13` cites `xlsxExport.test.ts`, `OfficePreview.test.ts`, `newSheetEntry.test.tsx` and "the review of PR 1648".
- `apps/web/src/components/office/newSheetEntry.test.tsx:38-54` mocks `useAtomCommand` on a probe hook without rendering the Artifacts shelf, and `office-sheets/shoot.mjs` never mounts `HostWorkbookEditor` and ran without `OFFICE_XLSX` (26 captures = 8 editor + 12 demo + 2 motion + 4 HTML export). `HostWorkbookEditor`'s UI wiring is unit-tested (with mocked `SheetView` and `useAtomCommand`) in `apps/web/src/components/files/OfficeDocumentPreview.test.tsx:156-220`, which is uncited.
- Fix: Replace "the review of PR 1648" with `OfficeDocumentPreview.test.tsx` (CI) and note that live browser `.xlsx` open-and-save-back and rendered Artifacts shelf `.csv`/`.xlsx` import were not run.

## [medium] reports/acceptance-2026-12-29.md:11-12 — Scope gaps on AC-03 formatting bar/undo and AC-05 LibreOffice visual checks

- **AC-03 (`reports/acceptance-2026-12-29.md:11`):** `editor.mjs:198-220` clicks bold, align-center, fill, currency, decimals-less and borders on the formatting bar; italic, underline, number and percent ran via hotkeys (`editor.mjs:122-133,221-229`) rather than bar buttons, `text` number format was not tested in `editor.mjs` or `edit.test.ts`, and undo/redo was tested only on a single cell value edit (`editor.mjs:109-121`, `edit.test.ts:286-297`), not formatting, row/column or tab edits.
- **AC-05 (`reports/acceptance-2026-12-29.md:12`):** `apps/server/src/design/import/xlsxExport.test.ts:143-201` converts `.xlsx` to CSV in LibreOffice headless, proving recalculated values and multi-tab output, while styles and column widths are verified only by our own importer round-trip (`xlsxExport.test.ts:104-141`). Also, `.csv` export is proven by `sheets.log` (`editor.mjs:274-280`), which is omitted from AC-05's Evidence column.
- Fix: Clarify AC-03's untested bar buttons / `text` format / non-cell undo and AC-05's `sheets.log` CSV proof and CSV-only LibreOffice check.

## Verified Capture Counts

- `sheets.log` (`26 captures in evidence/sheets`): matches all 26 non-optional shots in `63546add68^:apps/web/tests/office-sheets/shoot.mjs` (8 editor + 12 demo + 2 reduced-motion/animate-off + 4 HTML export) with 0 `editor-failed-*` captures.
- `document.log` (`8 captures in evidence/document`): matches all 8 shots in `63546add68^:apps/web/tests/office-document/shoot.mjs` with clean exit.
- `whiteboard.log` (`84 passed, 0 failed`) and `whiteboard-supplement.log` (`7 passed, 0 failed`, including `showOpenFilePicker` probe `pick: 1` for key `9`): match their scripts.
- `libreoffice.log` (`30 passed (30)`, 0 skipped, `LibreOfficeDev 26.8.0.0.alpha0`): all 3 LibreOffice tests (`xlsxExport.test.ts` recalc + `docxExport.test.ts` PDF/text and LibreOffice-authored round-trip) ran and passed.

Nits: `reports/acceptance-2026-12-29.md:15` (AC-08) used the repo's `lifecycle.excalidraw` plus an injected image rather than a file exported from excalidraw.com (already noted as not opened on excalidraw.com); `editor.mjs:80-108` omits standalone `ArrowLeft` and `ArrowUp` presses (`ArrowLeft` is in `sheetKeyboard.test.ts:36`).
