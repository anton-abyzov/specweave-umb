<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=130df83dcf2a0e46de340b9a919f3fe1193d272b head=9dd7d032dae0cc7435336dfcfc3a63a69066ae4c at=2026-12-30T00:17:30.613Z -->
# Closing Review (Round 2): 1480 Live collaboration on sheets
Verdict: ship

Reviewed app commit: `9dd7d032dae0cc7435336dfcfc3a63a69066ae4c` (PR 2255 merged to `main` from head `4d077f9da34ebe09ab7aa61115a4c95bd2404a39`, on top of PR 2250 `a85c5a69baa5c66508401a5f2eb6e66b35d9699a`).
Reviewer context: fresh session (Gemini 4 Neon on Antigravity, reviewing work authored by Claude Opus 5.6).

## Findings

### [low] `apps/server/src/documents/DocumentSession.ts:1268-1269` `writeSheet` falls through on lock-wait replacement close

`if (session.closed) return Option.none<SavedSheet>()` returns `Option.none()` without distinguishing a last-window-left close (`"closed"` at `DocumentSession.ts:949`) from a replacement close (`DocumentSession.ts:604`).

What goes wrong and for whom: an agent calling `sheet_write` without `expectedRevision` while queued on `session.lock` at the moment the watcher or another concurrent `writeSheet` closes the session for file replacement gets `Option.none()` and falls through to `writeSheetArtifact` (`apps/server/src/project/OfficeArtifactService.ts:171-180`), writing into the replacement workbook instead of receiving the replacement conflict at `DocumentSession.ts:1276`. This is a narrow lock-wait slice of the already-disclosed post-session window (and was already present before PR 2255, when every replacement close in `writeSheet` returned `Option.none()`); callers passing `expectedRevision` still get a conflict from `writeSheetArtifact` (`apps/server/src/project/OfficeArtifacts.ts:579-590`).

### [low] `umb/.specweave/increments/1480-live-collaboration-on-sheets-whiteboards-docs-designs-and-pages/reports/acceptance-2026-12-29.md:30` Known limits omits server restart while a window has an unconfirmed edit

Bullet 4 of "Known limits" covers only "The only window loses its connection, the file is replaced before it is back, and it still had an edit to send." Both `sessions` and `outlived` (`apps/server/src/documents/DocumentSession.ts:269,272`) are in-memory only.

What goes wrong and for whom: if the server restarts while a window (even when multiple windows were open, or right after a replacement close before the `closed` event reached the window) has an unconfirmed edit and the file was replaced while the server was down, reconnecting receives a new-epoch snapshot of the replacement workbook and `LiveSheetStore` replays the unconfirmed edit onto it (`apps/web/src/components/documents/liveSheetStore.ts:291-314`). This was also present before PR 2255.

### [low] `apps/server/src/documents/DocumentSession.test.ts:632-667` replaced-file merge test still lacks a Windows guard

`HeldFile.hold` (`apps/server/src/documents/documentFile.ts:51`) is a no-op when `NodePath.sep === "\\"`. Unlike `apps/server/src/documents/DocumentSession.replaced.test.ts:33` (`itTells`), `"merges with a tool that saves by replacing the file"` runs unconditionally and would fail on Windows where replacing a file changes `stat.ino`. Already disclosed in `reports/acceptance-2026-12-29.md:41`; GitHub Actions server jobs run on Linux.

Nits: `reports/verify.md:75,82` says `47 passing checks` while GitHub Actions run `52640162777` (attempt 3, green) has 44 workflow jobs (41 passed, 3 skipped) and the commit check-runs API shows 46 passed and 19 skipped (65 total); `reports/tests-server.log` and `reports/tests-web.log` omit commit SHA and test file names (mitigated by green CI run `52640162777` on `9dd7d032dae0`).

## Answers to the round 2 brief

### 1. Is the round 1 medium finding fixed in the merged code?

Yes. In `9dd7d032dae0cc7435336dfcfc3a63a69066ae4c` (whose live-document, sheet, workspace, auth, and contract files have zero diff from PR 2255 head `4d077f9da3`):

- `HeldFile.elsewhere()` (`apps/server/src/documents/documentFile.ts:65-81`) reports whether the held file still has `nlink > 0` after another inode takes its path.
- `takeFile` (`apps/server/src/documents/DocumentSession.ts:586-611`) now sets `savedOver` to `false` whenever `held.elsewhere()` is true (even when `session.dirty` is `false` and the replacement workbook looks similar via `sheetContinues`), removes the clean sidecar if authorized and not `unmerged`, and ends the session with `"The sheet was replaced by another file. Open it again to edit that one."`
- `endSession` (`DocumentSession.ts:365`) records every window in `session.joined` into `OutlivedWindows` (`apps/server/src/documents/outlivedWindows.ts:17-43`) for every non-`"closed"` end reason.
- When an edit is still being typed and `documents.session.update` fails with `not_open` before `{ type: "closed" }` arrives, `LiveSheetStore` calls `restart(false)` (`apps/web/src/components/documents/liveSheetStore.ts:254-257`), `useLiveSheet` passes `continues: joined.current` (`apps/web/src/components/documents/useLiveSheet.ts:161-169, 201, 220`), and `DocumentSession.open` / `start` (`DocumentSession.ts:860, 1064-1068`) immediately emit `{ type: "closed", reason }` without joining the replacement workbook. Choosing "Open it again" calls `reopen()` -> `restart(true)` (`liveSheetStore.ts:425-439`), clearing `joined.current` so the new file opens fresh.
- For an agent, `writeSheet` (`DocumentSession.ts:1271-1278`) runs `takeFile(session)` and, when `session.closed` becomes true while another file exists at `absolutePath`, returns a conflict error (`Conflict: sheet ... was replaced by another file`) instead of falling through to `writeSheetArtifact`.
- If the window's edit reaches the server before the 1.5s watcher sees the swap, `flush` (`DocumentSession.ts:676-680`) checks the inode before calling `files.writeFile`, calls `takeFile`, sets aside the unsaved sidecar, and ends the session without writing to the replacement file.

### 2. AC-01 to AC-07: evidence, proof, and security (`continues`)

All files, logs, screenshots, and cited tests exist and match `reports/acceptance-2026-12-29.md`. The round 1 low wording overclaims were corrected (`handlers.test.ts` is now described as "`sheet_read` of a file" with the combined live-session + `sheet_read` check listed under "Not run", and `two-windows.log`'s edit-before-watcher order is explicitly noted under "Not run"). No AC claim goes further than its proof:

- **AC-01**: Verified `reports/two-windows.log` (run on `4d077f9da3`, 10 alternating edits across two headless windows on a real server, max 13 ms, 0 conflict banners, all 10 values in the file on disk) and `DocumentSession.test.ts:233` (compaction/restart past `DOCUMENT_SESSION_MAX_UPDATE_CHARS`).
- **AC-02**: Honestly marked `met by tests`. Verified `DocumentSession.test.ts:435-491` (agent merge with unsaved window edit; concurrent same-cell conflict resolving to one value with both entries in activity) and `OfficeArtifactService.ts:152-181`.
- **AC-03**: Verified `reports/window-1.png` and `reports/window-2.png` visually (mutual colored cell flags on `A3` and `B2` and header presence avatars `YO`/`W2`), `liveSheetView.test.tsx:174-189` (multi-user cell label and flags past data), and `DocumentSession.ts:1338-1385` + `DocumentSession.test.ts:456-464` (agent presence emitted before `keep`, `update`, and `save`, cleared on `keep` failure).
- **AC-04**: Honestly marked `met except Microsoft Excel`. Verified `sheetYDoc.test.ts:98-124, 195-231`, `DocumentSession.replaced.test.ts:45-120`, `liveSheetStore.test.ts:467-483`, `reports/two-windows.log`, `reports/window-replaced.png` (ended banner, `View only` pill, "Open it again" button, replacement file untouched, reopen loads `B2: 77` and saves `D3: "after"`), and increment `1451`'s `reports/acceptance-2026-12-29.md` (30/30 LibreOffice checks on December 29, 2026).
- **AC-05 (security)**: Met and not softened. `WsDocumentSessionRpcGroup` runs behind `RpcScopeAuthorization` (`apps/server/src/auth/RpcAuthorization.ts:703-709, 857-864`; `packages/contracts/src/clientRpcPermissions.ts:128-129, 585-590`), blocking coordinator principals and remote device connections and requiring `filesystem:read` for view and `[filesystem:read, filesystem:write]` for edit and updates. Inside `DocumentSession`, `open` (`:1009-1011`), `update` (`:1104-1112`), and `writeSheet` (`:1260-1267`) enforce subscriber access and `files.officeWriteRefusal` before any merge or sidecar write. Verified `DocumentSession.test.ts:140, 669`, `RpcAuthorization.documents.test.ts:47-115`, and `liveSheetView.test.tsx:227-244`.
- **AC-06**: Honestly marked `met in part` with exact differences documented (`reports/acceptance-2026-12-29.md:19-21`). Verified `reports/window-1.png` (Sheet badge, title, presence, disabled Comments, Versions, Share) and `DocumentHeader.test.tsx:52-104`.
- **AC-07 (security)**: Met and not softened. Neither PR 2250 (`a85c5a69ba`) nor PR 2255 (`9dd7d032da`) modifies any authorization, relay, or HTTP/WS route file.
- **Security review of `continues`**: `packages/contracts/src/documentSession.ts:24,121` adds `continues: Schema.optionalKey(sessionKey)` validated against `/^[A-Za-z0-9_-]{8,64}$/`. It is never stored in `outlived` (only verified joined `input.sessionKey` values are added at `DocumentSession.ts:1048`, with `OutlivedWindows` capped at `REMEMBERED = 1_000` entries), never used to grant access, never bypasses `RpcScopeAuthorization` or `officeWriteRefusal`, and is only queried by `outlived.reason(input)` (`outlivedWindows.ts:34-41`) to short-circuit `open` with `{ type: "closed", reason }`. Omitting `continues` performs a normal authorized fresh open; supplying an arbitrary string can only trigger a closed refusal. It adds no principal, credential, route, relay change, or link.

### 3. Are the "Known limits" true and complete, and were all remaining wrong-workbook paths there before PR 2255?

Every bullet in "Known limits" (`reports/acceptance-2026-12-29.md:25-41`) is true and matches the code:

- Bullet 1 (agent without `expectedRevision` after session ends): true (`OfficeArtifactService.ts:171-180`, `OfficeArtifacts.ts:579-590`, and the `DocumentSession.ts:1269` lock-wait case above). Was there before PR 2255.
- Bullet 2 (overwritten in place, or atomic replace deleting old copy): true (`DocumentSession.ts:579-590`; for `held.gone() === true`, PR 2255's `savedOver = !dirty || continues` matches pre-PR-2255 behavior in all reachable cases, and when `dirty && !continues` it still ends the session). Was there before PR 2255.
- Bullet 3 (Windows similar replacement): true (`documentFile.ts:51`, `DocumentSession.ts:590`; PR 2255 is actually stricter than before because an unlike replacement on Windows now ends the session even when clean). Was there before PR 2255.
- Bullet 4 (only window disconnects while file is replaced): true (`DocumentSession.ts:949` ends with `"closed"`, which `endSession:365` does not record in `outlived`; reconnecting replays unconfirmed edits via `liveSheetStore.ts:291-306`). Was there before PR 2255.
- Bullet 5 (disks with no file identity): true (`documentFile.ts:24-27`, `DocumentSession.ts:579-582`). Was there before PR 2255.
- Completeness: one pre-existing case is missing from bullets 1-5 — a server restart clearing in-memory `sessions` and `outlived` while any window holds an unconfirmed edit (noted as a `low` finding above). Every remaining way an edit can reach another workbook was indeed present before PR 2255; PR 2255 introduced no new wrong-workbook path (its only new trade-off is ending a clean session when an external editor keeps a backup file under another name, disclosed under "Others" at line 35).

### 4. Are the two accept-skips honest?

Yes, both `accept-skip` entries in `ledger.jsonl:18-19` are honest and accurately scoped:

- **AC-04 (`open a saved workbook in Microsoft Excel`)**: Verified `/Applications` has no Microsoft Excel installation on M5. The record clearly states Excel was never used and relies on `.xlsx` part-equality unit tests (`sheetYDoc.test.ts:105-124`) plus LibreOffice verification in increment `1451` (`reports/acceptance-2026-12-29.md`, 30/30 passing).
- **AC-06 (`the sheet header renders the same as the design studio's header`)**: Verified `apps/web/src/components/design/editor/DesignEditor.tsx:650-815` vs `apps/web/src/components/documents/DocumentHeader.tsx:120-140` and `reports/window-1.png`. They are two separate components sharing the ghost icon button and filled Share button pattern, while `DesignEditor` has no kind badge or presence and sheets disable Comments. The skip accurately cites `.specweave/increments/2119-live-documents-later-slices/spec.md` (which exists and tracks AC-03 shared header, AC-04 comments, and AC-05 versions).

## What was checked

- Read `closing-brief-r2.md`, `closing-review.md`, `pr2.md`, `review-pr2-r3.md`, `live/browser.mjs`, `live/run.sh`, and `live/gate3.sh` in `~/.specwithcode/m4/scratch/2026-12-29-1480-live-sheets`.
- Read `spec.md`, `ledger.jsonl`, `reports/acceptance-2026-12-29.md`, `reports/verify.md`, `reports/verify.json`, `reports/two-windows.log`, `reports/tests-server.log`, `reports/tests-web.log`, and `reports/new-tests-on-old-source.log` in `umb/.specweave/increments/1480-live-collaboration-on-sheets-whiteboards-docs-designs-and-pages/`.
- Visually inspected `reports/window-1.png`, `reports/window-2.png`, and `reports/window-replaced.png`.
- Read referenced increment docs: `umb/.specweave/increments/2119-live-documents-later-slices/spec.md` and `umb/.specweave/increments/1451-office-in-specwithcode-editable-sheets-with-excel-import-and-export-and-an-excalidraw-compatible-whiteboard/reports/acceptance-2026-12-29.md`.
- Inspected `app/` at `9dd7d032dae0cc7435336dfcfc3a63a69066ae4c`: `git show 9dd7d032da`, `git show --stat a85c5a69ba`, `git diff 4d077f9da3 9dd7d032da`, plus source and tests in `apps/server/src/documents/`, `apps/server/src/auth/`, `apps/server/src/project/`, `apps/web/src/components/documents/`, `apps/web/src/components/office/SheetFileView.tsx`, `apps/web/src/components/design/editor/DesignEditor.tsx`, and `packages/contracts/src/`.
- Verified GitHub Actions run `52640162777` on `anton-abyzov/persi` commit `9dd7d032dae0cc7435336dfcfc3a63a69066ae4c` via `gh`: attempt 3 `completed` / `success` (41 passed, 3 skipped, 0 failed across 44 jobs; `PR Gate` job `162909447141` passed); attempts 1 and 2 failed solely on `PR Gate (web 5/8)` in `src/components/chat/SavedVideoEdits.test.tsx:163:24`.
- Read-only review: nothing installed or edited in `app/` or `umb/`, and no `userdata/statev2.sqlite*` files opened.
