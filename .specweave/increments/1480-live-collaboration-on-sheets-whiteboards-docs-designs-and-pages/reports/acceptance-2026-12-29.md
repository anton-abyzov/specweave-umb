# Live sheets: acceptance after PR 2250, December 29, 2026

The closing review of December 1, 2026 said fix first. Its findings were checked again on app `main`: all but one were still real (editing outside a project was already refused, PR 1431). [PR 2250](https://github.com/anton-abyzov/persi/pull/2250) fixes them, reviewed in three rounds and merged as `a85c5a69ba` from head `5a0c1e5613`. The live-document, sheet and workspace file code is identical in both commits. Five of the new tests were run on the old source and all five fail there (`new-tests-on-old-source.log`).

The local tests and the two-window check ran on `5a0c1e5613` on M5. `tests-server.log`: 158 passed. `tests-web.log`: 173 passed. The full checks ran on `a85c5a69ba` in GitHub Actions run 52627062266 and passed on the third attempt. The first two attempts failed on one test that has nothing to do with sheets (`SavedVideoEdits.test.tsx`, which gives the video editor one second to load); it passed three times out of three on M5, on a later commit.

| Criterion | Result | Evidence | Not run |
|---|---|---|---|
| AC-01 | met | `two-windows.log`: two headless browser windows on a real server, ten edits in turn. The slowest was seen after 15 ms, no Conflict banner, all ten in the file. `DocumentSession.test.ts` "opens a sheet whose edits outgrew one message, for everyone on it" covers the large finding. | A long-edited sheet starting over in a real browser. |
| AC-02 | met by tests | `DocumentSession.test.ts`: "merges an agent's write with a window's unsaved edit, and shows the agent" and "resolves a window and an agent writing one cell to one value, both in the activity". | A real agent writing while a real window edits. |
| AC-03 | met | `window-1.png` and `window-2.png` show each window's flag in the other. `liveSheetView.test.tsx`: several people on one cell, and people past the drawn grid. The agent's flag before and during its write is covered in `DocumentSession.test.ts`. | An agent's flag in a real browser. |
| AC-04 | met except Microsoft Excel | `sheetYDoc.test.ts`: the file comes back byte for byte, the exported workbook is the same as one never edited live, the sidecar sits in a folder Git ignores and goes with the document. `handlers.test.ts`: `sheet_read`. `DocumentSession.test.ts`: edits never land in another workbook that takes the name. [1451](../../1451-office-in-specwithcode-editable-sheets-with-excel-import-and-export-and-an-excalidraw-compatible-whiteboard/reports/acceptance-2026-12-29.md) opened our exported `.xlsx` in LibreOffice the same day, on an earlier commit. | Opening a file in Microsoft Excel. |
| AC-05 | met | Server: `DocumentSession.test.ts` "refuses a view-only window's change on the machine that holds the file" and "refuses edits to a file its machine would not save"; `RpcAuthorization.documents.test.ts` refuses a read-only connection, another device and another machine's coordinator. Window: `liveSheetView.test.tsx` "offers a view-only window no way to edit". | |
| AC-06 | met in part | `window-1.png` shows kind, title, who is there, Comments, Versions and Share. `DocumentHeader.test.tsx`: Share lists access and offers nothing to change. | "The same as the design studio's header" does not hold in full, see below. |
| AC-07 | met | The new calls run over the existing connection and use the existing file read and file write permissions. The only change to authorization is a refusal: live sessions are closed to other devices and machines (`refusesRemoteDocumentSession`). PR 2250 touches no authorization, relay or route file. | |

## AC-06: what differs from the design studio

The two headers use the same icon buttons, order and Share button, but they are two components. The design studio shows no kind badge and nobody's presence. On a sheet Comments is switched off, and Version history lists only the changes of the open session. One shared header, comments and versions moved to [2119](../../2119-live-documents-later-slices/spec.md).

## Known limits

- Another tool saves the file unchanged by replacing it, a window edits, and the app crashes before saving: that edit is put aside in an `.unmerged-` file beside the sheet, not restored into it.
- On Windows, and after a server restart with unsaved edits, a replaced file always means the edits are put aside.
- When a long-edited document starts over, each window's Undo history starts over too.
- The Share label after a session ends has no test of its own.
- The test for tools that save by replacing the file has no guard for Windows, where it was not run.

## Left out

The title names whiteboards, documents, designs and pages. The scope of this increment was sheets only. Live whiteboards and documents and editing from the owner's other machines are in 2119. Sharing frozen copies with other people is planned in 1747, 1784 and 1785.
