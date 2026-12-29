# Office editors: acceptance on current main, December 29, 2026

Checked app commit `dc8dc56cb98dd75825de712fc30dba1cb7a7fd9a` (release 1.3.52; the full CI proof in `verify.md` is on `ae5ad315cd`, which differs only in version numbers) on M5, headless. The scratch copy also held the commit of PR 2230, which changes only two update scripts.

The Playwright checks for sheets, whiteboards and documents were removed from the app on December 9, 2026 (PR 1457, increment 1744). They were restored from `63546add68^` into a scratch copy only and run against current main. They are not back in the repository.

| Criterion | Result | Evidence |
|---|---|---|
| AC-01 | met | `sheets.log`: typing, Enter, Tab, Esc, F2, double-click, Delete and Backspace, recalculation and the saved file. The value lives in the file, so a restart reads it back. The restart itself was not run. |
| AC-02 | met | Same run: every listed key, once with Cmd and once with Ctrl, plus the shortcuts list. Copy, cut and paste use the operating system's key, so on M5 they ran with Cmd only. No permanent Playwright test remains. |
| AC-03 | met | Same run (bold, fill, currency, decimals, borders, rows, columns, tabs, undo) and `edit.test.ts` (styles, formats, references, history). |
| AC-05 | met in LibreOffice | `libreoffice.log`: wrong saved values are recalculated to ours, formulas and formats read back. Not opened in Microsoft Excel. |
| AC-06 | met | `xlsxExport.test.ts`, `OfficePreview.test.ts`, `newSheetEntry.test.tsx`; the review of PR 1648. |
| AC-07 | met | `whiteboard.log` (84 checks) and `whiteboard-supplement.log`: zoom out, and key 9 opens the picture picker. |
| AC-08 | met by round trip | An Excalidraw file and one with a picture keep every element, the picture bytes and grid state. Not opened on excalidraw.com. |
| AC-11 | met in LibreOffice | `libreoffice.log`: our file converts to PDF and text with the same content, and an edit saved over a LibreOffice file reads back. `document.log`: headings, bold, lists, links, tables, shortcuts, autosave, conflicts. Not opened in Microsoft Word. Export PDF from the desktop app was not run. |

LibreOffice was the build bundled with Codex on M5: `LibreOfficeDev 26.8.0.0.alpha0`. Nothing was installed. 30 of 30 tests passed with it, none skipped.
