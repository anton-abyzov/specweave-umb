# Live sheets: acceptance after PRs 2250 and 2255, December 29, 2026

The closing review of December 1, 2026 said fix first. Its findings were checked again on app `main`: all but one were still real (editing outside a project was already refused, PR 1431). [PR 2250](https://github.com/anton-abyzov/persi/pull/2250) fixes them, reviewed in three rounds and merged as `a85c5a69ba`.

The closing review after that said ship, with one medium finding: an edit still being typed could land in a different workbook that took the open sheet's file name. That is the wrong file, so it was fixed and not accepted. [PR 2255](https://github.com/anton-abyzov/persi/pull/2255) fixes it for a browser window and for an agent, reviewed in three rounds and merged as `9dd7d032da` from head `4d077f9da3`. The live-document, sheet and workspace file code is identical in both commits.

The local tests and the two-window check ran on `4d077f9da3` on M5. `tests-server.log`: 162 passed. `tests-web.log`: 174 passed. Seven of the new tests were run on older source and all seven fail there (`new-tests-on-old-source.log`). The full checks ran on `9dd7d032da` in GitHub Actions run 52640162777 and passed on the third attempt. The first two failed on one test that has nothing to do with sheets: `SavedVideoEdits.test.tsx` gives the video editor one second to load. It failed the same way on `a85c5a69ba`, and that test needs a fix of its own.

| Criterion | Result | Evidence | Not run |
|---|---|---|---|
| AC-01 | met | `two-windows.log`: two headless browser windows on a real server, ten edits in turn. The slowest was seen after 13 ms, no Conflict banner, all ten in the file. `DocumentSession.test.ts` "opens a sheet whose edits outgrew one message, for everyone on it" covers the large finding. | A long-edited sheet starting over in a real browser. |
| AC-02 | met by tests | `DocumentSession.test.ts`: "merges an agent's write with a window's unsaved edit, and shows the agent" and "resolves a window and an agent writing one cell to one value, both in the activity". | A real agent writing while a real window edits. |
| AC-03 | met | `window-1.png` and `window-2.png` show each window's flag in the other. `liveSheetView.test.tsx`: several people on one cell, and people past the drawn grid. `DocumentSession.test.ts`: the agent is shown while its write is applied, before the change is sent out and saved. | An agent's flag in a real browser. |
| AC-04 | met except Microsoft Excel | `sheetYDoc.test.ts`: the file comes back byte for byte, the exported workbook is the same as one never edited live, the sidecar sits in a folder Git ignores and goes with the document. `handlers.test.ts`: `sheet_read` of a file. `DocumentSession.replaced.test.ts` and `two-windows.log`: a file swapped while one window is typing stays untouched, and both windows say so (`window-replaced.png`). What is left is under Known limits. [1451](../../1451-office-in-specwithcode-editable-sheets-with-excel-import-and-export-and-an-excalidraw-compatible-whiteboard/reports/acceptance-2026-12-29.md) opened our exported `.xlsx` in LibreOffice the same day, on an earlier commit. | Opening a file in Microsoft Excel. `sheet_read` right after a real live session, in one test. In the browser the edit reached the server before it saw the swap; the other order is covered by tests only. |
| AC-05 | met | Server: `DocumentSession.test.ts` "refuses a view-only window's change on the machine that holds the file" and "refuses edits to a file its machine would not save"; `RpcAuthorization.documents.test.ts` refuses a read-only connection, another device and another machine's coordinator. Window: `liveSheetView.test.tsx` "offers a view-only window no way to edit". | |
| AC-06 | met in part | `window-1.png` shows kind, title, who is there, Comments, Versions and Share. `DocumentHeader.test.tsx`: Share lists access and offers nothing to change. | "The same as the design studio's header" does not hold in full, see below. |
| AC-07 | met | The new calls run over the existing connection and use the existing file read and file write permissions. The only change to authorization is a refusal: live sessions are closed to other devices and machines (`refusesRemoteDocumentSession`). PRs 2250 and 2255 touch no authorization, relay or route file. PR 2255 adds one optional field to the open call: the window's previous key, which can only refuse a window, never admit one. | |

## AC-06: what differs from the design studio

The two headers use the same icon buttons, order and Share button, but they are two components. The design studio shows no kind badge and nobody's presence. On a sheet Comments is switched off, and Version history lists only the changes of the open session. One shared header, comments and versions moved to [2119](../../2119-live-documents-later-slices/spec.md).

## Known limits

An edit can still reach another workbook in these cases. All of them were there before.

- An agent writes by the sheet's name, without the revision it read, after the live session has already ended: the write goes to the file that has the name now. With the revision it gets a conflict.
- The file is overwritten in place, or replaced in one step while its old copy is deleted: that is how tools save, so it is taken as a new version of the same sheet.
- On Windows the system does not tell what became of a replaced file. A workbook that reads much like the open sheet is taken as a save of it.
- The only window loses its connection, the file is replaced before it is back, and it still had an edit to send.
- The server restarts while a window still has an edit to send, and the file is replaced before it is back.
- On disks that give files no identity (FAT32, exFAT, some network drives) a replaced file is not noticed.

Others:

- An editor that keeps the old file as a backup under another name ends the live session at each save. The window offers to open the sheet again.
- Switching between two sheets in one viewer has no test of its own.
- Another tool saves the file unchanged by replacing it, a window edits, and the app crashes before saving: that edit is put aside in an `.unmerged-` file beside the sheet, not restored into it.
- On Windows, and after a server restart with unsaved edits, a replaced file always means the edits are put aside.
- When a long-edited document starts over, each window's Undo history starts over too.
- The Share label after a session ends has no test of its own.
- The test for tools that save by replacing the file has no guard for Windows, where it was not run.

## Left out

The title names whiteboards, documents, designs and pages. The scope of this increment was sheets only. Live whiteboards and documents and editing from the owner's other machines are in 2119. Sharing frozen copies with other people is planned in 1747, 1784 and 1785.
