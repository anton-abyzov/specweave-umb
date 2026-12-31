# Office editors: acceptance on current main, December 29, 2026

First run on app commit `dc8dc56cb98dd75825de712fc30dba1cb7a7fd9a` (release 1.3.52) on M5, headless. The scratch copy also held the commit of PR 2230, which changes only two update scripts.

The Playwright checks for sheets, whiteboards and documents were removed from the app on December 9, 2026 (PR 1457, increment 1744). They were restored from `63546add68^` into a scratch copy only and run against current main. They are not back in the repository.

The closing review (round 1) found that this record claimed more than its checks proved. The missing checks were then run, and what still was not run is named below. One new check found a real fault: after a Sheet's fill, border or number format menu, or after adding, renaming or deleting a tab, no key reached the sheet until a cell was clicked. PR 2236 fixes it, merged as `a36acd3bdb`. Its review ended with ship and one medium finding left as is: right-click a tab again within the 90 ms fade after picking a row, press Esc, and focus lands in the sheet instead of on the tab. `sheets-keys-before-fix.log` shows the fault and `sheets-supplement.log` shows it gone.

| Criterion | Result | Evidence | Not run |
|---|---|---|---|
| AC-01 | met, restart not run | `sheets.log`: typing, Enter, Tab, Esc, F2, double-click, Delete, Backspace, recalculation, and the text handed to Save. That fixture saves in memory. `handlers.test.ts` ("viewer saves via writeSheetFileCompareAndSet") covers the write to disk. | Saving from the browser to a file on disk in one go, and restarting the app. |
| AC-02 | met after PR 2236 | `sheets.log` and `sheets-supplement.log`: every listed key with Cmd and with Ctrl, Page Up and single arrows included, plus the shortcuts list. | Ctrl+C, Ctrl+X and Ctrl+V. On a Mac the browser copies with Cmd only. No permanent Playwright test remains. |
| AC-03 | met after PR 2236 | Same runs: every formatting button, all three alignments, number, currency, percent, text, decimals, fill, an outside border, rows, columns and tabs. Undo is checked for a cell value, a style, a number format, inserting and deleting rows and columns, and adding, renaming and deleting a tab. `edit.test.ts` covers references and history. | The other six border choices, one by one. |
| AC-05 | met in LibreOffice | `libreoffice.log`: LibreOffice turns our `.xlsx` into CSV with the recalculated values of every tab. Formulas, formats, styles and widths are checked by reading the file back with our own importer. `sheets.log`: `.csv` export gives one tab's values. | Styles and widths as LibreOffice shows them. Microsoft Excel. |
| AC-06 | met by unit tests | `OfficeDocumentPreview.test.tsx`: an edit is saved to the same `.xlsx`, a conflict is reported, and it asks before dropping parts. `xlsxExport.test.ts`, `OfficePreview.test.ts`, and `newSheetEntry.test.tsx` for import. | Opening, saving and importing in a real browser, end to end. |
| AC-07 | met | `whiteboard.log` (84 checks), `whiteboard-supplement.log`, and `whiteboard-supplement-2.log`: Space-drag moves the view by exactly the drag, and select all, duplicate, undo, redo, group and zoom work with Cmd and with Ctrl. `new-whiteboard.log`: the New menu's Whiteboard item writes an empty drawing in `.specweave/artifacts/` and hands it to the shelf (component test, file write replaced by a stand-in). | The New menu inside the running app. |
| AC-08 | met by round trip | The repository's `lifecycle.excalidraw`, and the same file with a picture added, keep every element, the picture bytes and grid state. | A file made on excalidraw.com, and opening ours there. |
| AC-11 | met in LibreOffice | `libreoffice.log`: our file converts to PDF and text with the same content, and an edit saved over a LibreOffice file reads back. `document.log`: headings, lists, links, tables, autosave, conflicts. `document-supplement.log` (118 checks): the documented shortcuts with Cmd and with Ctrl, italic, underline and a picture surviving the `.docx`, and Export Markdown. `newDocumentEntry.test.tsx` covers New document and `document.test.ts` covers `doc_write` and `doc_read`. | Microsoft Word, Export PDF from the desktop app, and New document inside the running app. |

The sheet checks in `sheets-supplement.log` ran on the reviewed head of PR 2236 (`7494e089b6`). The document and whiteboard supplements ran before it on `7a8c5df339`; PR 2236 changes only Sheet files.

Ctrl on a Mac means the page was told it runs on Windows, in Chromium. No Windows or Linux machine was used.

LibreOffice was the build bundled with Codex on M5: `LibreOfficeDev 26.8.0.0.alpha0`. Nothing was installed. 30 of 30 tests passed with it, none skipped.
