# Send folders and large files between Persi machines

## Problem

Moving a tree requires individual calls. A lost connection leaves the caller unsure which files arrived.

On December 5, 2026 an agent on m1 asked the owner to turn on macOS Remote Login so it could copy about 200 GB of folders to another of his machines over SSH. Increment 1670 forbade that request and fixed Settings search, but left the copy itself impossible: `studio_file_transfer` is the only allowed path and it cannot do the job.

Measured on December 9, 2026 (app 1.1.67, M5 to m1, a 2 GB random file): 2.9 to 4.6 MB/s. At that rate 200 GB takes 12 to 19 hours. From the code (`apps/server/src/fleet/fileTransfer/files.ts`, `offers.ts`, `apps/server/src/mcp/toolkits/fileTransfer/handlers.ts` at `217ec1b40`):

- One regular file only; a folder is refused ("archive it first").
- 4 GB cap per file (`MAX_FILE_BYTES`), so a movie or an archive of a folder is refused.
- No resume: the job is an in-memory map, any failure deletes the staged partial, and a server restart loses the transfer.
- One 2 MiB chunk in flight at a time; a dropped link is retried 4 times, 2 seconds apart, then the file fails.
- The whole file is hashed inside one 5-minute call before the first byte moves, and again inside the last chunk call.
- A file bound for another volume is staged on the internal disk first, so an external drive needs the same room free on the internal disk and every byte is written twice.
- Progress is "N MB moved so far": no total, no file count, no rate.

Folder copy (`apps/server/src/fleet/folderTransfer/`) does not fit either: it copies a registered project, packs the whole folder into one file on the source disk first (m1 has 130 GB free for a 200 GB move), needs an empty target, and a network gap over about 62 seconds discards everything.

Settings search still misses the plain words for this job: "copy files" leads with Data & privacy, "move files to another machine" with Storage, and "external drive" never reaches Machines.

## Scope

### First phase, T-01 and T-02

Send ordinary files recursively to an explicit destination through the existing granted fleet connection. Keep project setup, secret approval and the 4 GB per-file limit unchanged.

### Full scope, T-03 through T-08

In: `studio_file_transfer` takes a folder or a file of any size, in both directions, as one durable job: per-file SHA-256, resume after a dropped link or a restart of either machine, several pieces in flight, small files batched, staging on the destination volume, and progress with totals. The agent instructions and tool description say so. Settings search routes "copy files", "move files", "external drive" and similar to Machines.

Out: opening the folder copy LAN path (`FOLDER_COPY_LAN_GATE` stays closed; it has its own review gate). A transfer panel in the web app. Sending `.git` folders, secrets or app folders in a folder job (they are skipped and named). Any new permission: destinations stay inside the folders the grant already reaches, and an external volume is reached by the owner adding its folder to the project. Deleting anything from the source machine.

The first phase retains the 4 GB limit and resumes at file boundaries. Full acceptance also requires larger files and recovery within a file. The first two tasks retain the M4 ledger IDs. The six M5 tasks and eight M5 criteria move up by two in their original order. No completion carries over to those tasks.

## Acceptance Criteria

- [ ] AC-01: A full-access thread can send a nested folder with multi-chunk files. Reject links, protected files and secrets. Never replace a different file. The limits of the single-file path hold for every file of a job: only the grant-holding machine drives it, sources and destinations stay inside the folders the thread and the grant reach, credential and app folders, `.git`, symlinks and secret-like files never move (each is counted as skipped with its reason), a chosen destination needs a full-access thread and a full-access grant of the owner's own machine, and a machine on an older version answers with "update it".
- [ ] AC-02: Repeating a transfer verifies completed files by SHA-256 and sends missing files. Demonstrate interruption and integrity with synthetic data on two machines through Persi.
- [ ] AC-03: `studio_file_transfer` with a folder path, in either direction, copies every regular file under it to `destinationPath/<relative path>` (or a new inbox folder), creates the folders, and ends with `status: "done"` and counts of files and bytes copied, already there, skipped and failed. A single file over 4 GB moves the same way.
- [ ] AC-04: Every file is published only after the receiving machine's SHA-256 of what it wrote equals the SHA-256 of the source file; a mismatch keeps nothing under the final name and marks that file failed. A file whose size or modification time changed during the job is failed, not copied half old.
- [ ] AC-05: Nothing is overwritten. A destination file that already exists with the same size and SHA-256 counts as already there; one that differs is reported as a conflict and left alone.
- [ ] AC-06: A job survives a dropped link and a restart of either machine: calling again with the same `transferId`, or the same arguments, continues it, sends no file that is already verified, and continues a partly received file from its last saved piece. Partial data waits beside the final name on the destination volume, never on the internal disk for a path on another volume, and is removed when the job is finished or abandoned.
- [ ] AC-07: A running job reports `filesDone`, `filesTotal`, `bytesDone`, `bytesTotal`, `bytesPerSecond` and the file in flight; a finished or interrupted one lists up to 20 failures and skips with their reasons.
- [ ] AC-09: The `studio_file_transfer` description and the shipped orchestration instructions say that folders and large files go through it, how to continue a job, and that a folder outside the project (an external drive included) is reached by the owner adding it under the project's folders, never by SSH or an OS sharing setting. Settings search for "copy files", "move files to another machine", "external drive", "transfer folder" and "big file" returns the Machines row first, and the 1670 queries keep their first row.

## Scope narrowed on December 29, 2026

Anton asked, through the board owner, to see which criteria can be omitted or accepted as they are. The agent that fixed the closing review's findings chose this one clause.

- Accepted as it is, not verified: in AC-02, showing an interruption between two real machines. No link was dropped and no machine was restarted during the real copy between M5 and m4 on December 29, 2026.
- What is shown instead: the real copy arrived whole with matching SHA-256, and its second pass sent only the 2 new files (`reports/fleet-proof.md`). Automated tests cover a dropped link that is reported and continued from the saved piece, a link that comes back within minutes, a restart, and an abandoned copy.
- Also not done: the 200 GB copy to m1 from the Problem section, and a real copy to an external volume. No criterion names them.
- Accepted limitation: a fault that shows only on a real broken connection would not be known yet.
- Where it lives now: nowhere, dropped. If a real copy does not continue after a drop, open a new increment.
- Not accepted, fixed instead: the three findings of the closing review at `0b4a909` (pull request 2217, merged as `43bb3f01`).

## Approach

### First phase

Use a sorted inventory and existing chunk transport. Resume at verified file boundaries. Keep the single-file API compatible.

- Resume a partial file from its beginning. Preserve completed files. Reject unsupported entries explicitly.

### Full scope

All new server code lives in new files so it does not collide with the open work in `handlers.ts` and `workGrantPolicy.ts` (PR 1427); `handlers.ts` gets one branch.

1. `apps/server/src/fleet/fileTransfer/bulkFiles.ts` (new): the receiving and serving side of one job.
   - `walkFolder(root)`: regular files only, depth first, sorted; symlinks, special files, `.git`/`.specwithcode`/`.specweave-studio` segments, secret-like names and credential locations are returned as skipped with a reason. Cap 200,000 files.
   - `ResumableIncoming`: the partial file is `<dir>/.<name>.<jobKey>.swcpart` beside the final name with a sidecar `.swcpart.json` (`sizeBytes`, `mtimeMs` of the source, contiguous pieces saved, written every 32 pieces and on close). Opening it again with the same key, size and source mtime returns the saved piece count; anything else starts from zero. `finish(sha256)` hashes the partial, sniffs it for a credential, then publishes with `link()`, falling back to an exclusive-create claim plus rename where the volume has no hard links (exFAT). Pieces are index addressed, 2 MiB, as today.
   - `BulkOffers` (per state folder, like `FileOffers`): offers owned by the calling machine, idle expiry, `prepare`, `list`, `openReceive`, `write`, `writeSmall`, `finish`, `status`, `openServe`, `read`, `hash`, `close`. Finishing and hashing run in the background and are polled, so no call waits on a full-file hash.
2. `apps/server/src/mcp/toolkits/fileTransfer/bulkTools.ts` and `bulkRemote.ts` (new): one internal tool `studio_file_bulk` (`action` plus fields), on `REMOTE_TOOL_ALLOWLIST` and `REMOTE_WORK_TOOLS`, behind the same `offerCaller` check as `studio_file_offer`.
3. `apps/server/src/fleet/fileTransfer/bulkJob.ts` (new): the driving side. A job record `<stateDir>/transfers/jobs/<transferId>.json` (thread, machine, direction, source, destination, per-file state, totals), written atomically on each finished file and at most every 5 seconds. A pool of 4 calls in flight. Files under 256 KiB go in batches of up to 2 MiB with their hashes. Calls retry on `machine_unreachable` with backoff up to 10 minutes; after that the job stops as `interrupted` with everything kept. A `get` job lists the remote folder page by page and pulls each file; the source hash comes from the remote `hash` action.
4. `apps/server/src/mcp/toolkits/fileTransfer/handlers.ts`: after the existing access checks, a folder, a file over 64 MiB that is not a secret, or a `get` the other machine reports as either, starts or continues a bulk job; `transferId` alone reads a bulk job, continuing it when it is not running. Small single files and secrets keep the current path. `tools.ts`: result gains the progress fields and `status: "interrupted"`; description rewritten.
5. `apps/server/src/provider/StudioOrchestrationInstructions.ts`: one line on folders, large files, resume and external drives.
6. `apps/web/src/components/settings/settingsSearchModel.ts` and `settingsSearchItems.ts`: synonyms and Machines terms for copy, move, files, folder, drive, volume, external.

Rejected: extending folder copy to arbitrary folders (source pack needs the folder's size free on the source disk, empty target only, no resume across a network gap); opening the LAN gate here (separate security review); raising the cap alone (a 60 GB file would still restart from zero on any drop).

Risks: throughput stays bounded by the Connect tunnel; 4 calls in flight is expected to give 3 to 4 times the current rate, measured after release. Both machines must run the new version.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: One tool for agents (`studio_file_transfer`), not a second one → agents already know it and 1670's instructions point at it.
- D-02: `.git` folders are skipped in a folder job and named in the result → a written `.git` can run code on the receiving machine (existing rule in `landingPath`); a repository moves with `studio_project_add_to_machine` or as an archive file, which now fits.
- D-03: Secret-like files in a folder job are skipped and listed, with no approval card per file → one card per secret stays the rule; send each with a single-file call.
- D-04: An existing destination folder is allowed and merged without overwriting → this is what makes resume and a second pass safe.
- D-05: No new permission surface for external volumes → the owner adds the folder to the project's folders, as for any other folder.
- D-06: December 29, 2026: the 10 criteria are regrouped into 8, because the verify gate refuses more than 8. AC-08 is now part of AC-01 and AC-10 part of AC-09. Every clause is kept word for word.
### Open
- none

## Review

- Risk: high (fleet file writes across machines). Reviewer: Gemini 4 Neon, up to 4 rounds.

## Tasks

### T-01 Send and resume a folder with per-file verification
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fileTransfer/folder.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fileTransfer/offers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/fileTransfer/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/fileTransfer/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/fileTransfer/handlers.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/fileTransfer/handlers.test.ts apps/server/src/fleet/fileTransfer/files.test.ts

### T-02 Verify transfer recovery between two machines
- AC: AC-02 | Files: .specweave/increments/1758-fleet-bulk-file-transfer/reports/verification.md | Test: Verify the two-machine receipts and compare the original and returned file hashes.

### T-03 Receiving and serving side of a bulk job
- AC: AC-04, AC-05, AC-06, AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fileTransfer/bulkFiles.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fileTransfer/bulkFiles.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/fileTransfer/bulkFiles.test.ts

### T-04 Internal tool between machines
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/fileTransfer/bulkTools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/fileTransfer/bulkRemote.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/fileTransfer/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/RemoteStudioMcpClient.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/typescript/bin/tsc --noEmit --project apps/server/tsconfig.json

### T-05 Durable job that drives folders and large files
- AC: AC-03, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fileTransfer/bulkJob.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fileTransfer/bulkJob.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/fileTransfer/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/fileTransfer/bulkHandlers.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/fileTransfer/bulkJob.test.ts apps/server/src/mcp/toolkits/fileTransfer/bulkHandlers.test.ts apps/server/src/mcp/toolkits/fileTransfer/handlers.test.ts

### T-06 Agent instructions and tool description
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/fileTransfer/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/StudioOrchestrationInstructions.test.ts

### T-07 Settings search words for moving files
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearchModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearchItems.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearchModel.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/settingsSearchModel.test.ts apps/web/src/components/settings/settingsSearch.test.ts

### T-08 Two-machine proof and the m1 copy
- AC: AC-03, AC-06, AC-07 | Files: .specweave/increments/1758-fleet-bulk-file-transfer/reports/fleet-proof.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/fileTransfer/bulkHandlers.test.ts
