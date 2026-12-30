<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=openai depth=standard repo=repositories/anton-abyzov/specwithcode base=e9fbd64224950e369a21d212e1013b1aef86768c head=db89da976737abcb66dc938b62390a6f3b66671c at=2026-12-29T05:42:01.455Z -->
# Review: 1758 PR #2217 — Report failed files and abandon bulk transfers
Verdict: fix first · risk: high · 8 files · 3 findings (1 high, 2 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity)
Reviewed commit: `db89da976737abcb66dc938b62390a6f3b66671c` (base `origin/main` `e9fbd64224`)

## [high] apps/server/src/fleet/fileTransfer/bulkFiles.ts:603-606 and apps/server/src/fleet/fileTransfer/bulkFiles.ts:850-856 `action: "abandon"` deletes an open session's partial files before checking current grant/root scope and undercounts removed files

**Input or state:** A bulk receive opens a partial file in a granted folder (for example `/projB/out`) and the sender disconnects or restarts before `close` completes, leaving `session.incoming` in `BulkOffers.sessions` (kept up to 1 hour). Before `abandon` arrives, the owner removes `/projB` from the grant's `roots` or downgrades the grant ceiling (`scope.canChoose` becomes `false`), or a caller sends `action: "abandon"` for that `id` with an ungranted `path`.

**Result:** `BulkOffers.call` at `bulkFiles.ts:603-606` creates a new session stamped with the new `roots` hash and attaches the prior session as `ending`, bypassing the `session.roots !== roots` guard at `bulkFiles.ts:607`. In `execute` (`bulkFiles.ts:850-856`), line 855 runs `await ending?.incoming?.close(true).catch(() => {})` before line 856 calls `removePartials(scope, r.id, r.path, r.name)`. `ResumableIncoming.close(true)` (`bulkFiles.ts:419-422`) immediately unlinks both `.swcpart` and `.swcpart.json` inside the no-longer-granted `/projB/out` folder, and only afterward does `removePartials` reject the request with `"A chosen destination requires full access."` or `"The path is protected or outside the granted folders."` (verified by direct execution: both files were deleted from `projB/out` even though `abandon` rejected with `"A chosen destination requires full access."`). In addition, when `ending.incoming` is still open in an authorized folder, line 855 unlinks it before `removePartials` scans, causing `abandon` to return `{ count: 0 }` and report `"Removed 0 partial files"` after deleting 1 file (also verified by direct execution).

**Fix:** Do not pass `true` (and do not write a new checkpoint into a potentially revoked folder) when releasing `ending.incoming` at `bulkFiles.ts:855`. Release only the open file handle and `active` set entry (awaiting `this.serial`, closing `this.handle`, and deleting `this.final` from `active`, without writing or unlinking on disk — the sidecar from `open()` already records `key`, `job`, and `ino`), then let `removePartials(scope, r.id, r.path, r.name)` enforce `scope.canChoose`, `allowed(scope, base)`, `realpath(top) === top`, and `allowed(scope, top)` before removing and counting any partials. Add tests in `bulkFiles.test.ts` for `abandon` with an open `ending.incoming` after grant/root narrowing and for the returned `count`.

## [low] apps/server/src/fleet/fileTransfer/bulkFiles.ts:164-166 and apps/server/src/fleet/fileTransfer/bulkFiles.ts:184-189 `removePartials` misses older-version partials for inbox folder copies

**Input or state:** An inbox folder copy (`args.destinationPath === undefined`) interrupted on an older server version (so `.swcpart.json` lacks the `job` field) is abandoned after upgrading. `destination` (`bulkFiles.ts:780-786`) stores inbox folder files at `<stateDir>/transfers/<id>/<scan.name>/<relative>`.

**Result:** For `path === undefined`, `removePartials` sets `base = Path.join(inboxFolder(state), id)` (`bulkFiles.ts:166`) and computes `last = Path.join(base, ...current.split("/"))` (`bulkFiles.ts:187`), omitting `<scan.name>`. Because `known` does not include `<scan.name>` and the older sidecar has no `job` field, `mine` evaluates to `false` (`bulkFiles.ts:213`), returning `{ count: 0 }` and leaving both partial files on disk (verified by direct execution). Partials written by this version include `job` and are removed properly.

**Fix:** When `path === undefined` and `current` is provided, derive `known` inside the top-level directory under `transfers/<id>` (or include the inbox folder basename from `record.target` in the `abandon` request).

## [low] apps/server/src/fleet/fileTransfer/bulkFiles.ts:207-220 `partial === known` bypasses inode verification when a sidecar exists but fails to parse

**Input or state:** A file exists at `partial === known` and a sidecar exists at `partial + ".json"` (`meta !== null`) that is corrupt JSON, larger than 4096 bytes, or a symlink, so `record` evaluates to `null` (`bulkFiles.ts:207-212`).

**Result:** Line 215 checks `if (!mine || (data && record && record.ino !== data.ino)) continue;`. Because `record` is `null`, the inode guard is skipped and lines 216-220 unlink `partial` (and `sidecar` if it is a regular file) without verifying `ino`.

**Fix:** When `meta` exists alongside `data`, require a valid `record` with matching `ino` before unlinking: `if (!mine || (data && meta && (!record || record.ino !== data.ino))) continue;`.

## Verification and requirements check

- **Focused tests:** `TMPDIR=/tmp node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/fileTransfer apps/server/src/fleet/fileTransfer` passed (5 files, 89/89 tests; note `TMPDIR` defaults to an `.specwithcode` path inside this harness, which triggers `isCredentialLocation`). `StudioOrchestrationInstructions.test.ts` passed (15/15). `tsc --noEmit --project apps/server/tsconfig.json` reported 0 errors in `fileTransfer/` files.
- **Requirement 1 (finished result, failed list, no restart on `transferId`, fatal error after 45s):** Verified fixed in `handlers.ts:135-155, 481-500, 589-608` and `bulkJob.ts:120-133`. Completed jobs remain in `jobs` until an uninterrupted read carries their outcome (`!Exit.hasInterrupts(exit)`), and subsequent `transferId` reads return `finished(...)` whenever `record.complete` is true (including `failed > 0`). Fatal errors after 45s stay in `job.done` until read once and are then evicted from `jobs`.
- **Requirement 2 (abandon safety and races):** `Fiber.interrupt` (`handlers.ts:730`) awaits `runBulk`'s uninterruptible `save()` (`bulkJob.ts:232`) and `closing()` before `abandonBulk` writes `abandoned: "cleaning"`; `abandonBulk` re-reads `record.complete` (`bulkJob.ts:174`) so a copy finishing just before abandon keeps its result; unreachable or older peers fail with `abandoned: "cleaning"` preserved so a plain `transferId` read finishes cleanup once reachable; abandoning twice joins an in-flight abandon (`active.abandoning`) or returns `status: "abandoned"` from disk. Blocked only by the `high` finding in `bulkFiles.ts:603-606, 850-856`.
- **Requirement 3 (dropped link and `transferId` resume, AC-06):** Verified fixed and covered with `TestClock` in `handlers.test.ts:1022-1049`; all 5 new tests in `handlers.test.ts` and 1 in `bulkFiles.test.ts` exercise real code paths and fail without the fix.
- **AC-01 through AC-07 regressions:** None found beyond the `high` grant-boundary issue in `action: "abandon"` above.

Nits: `handlers.test.ts:1003-1106` and `bulkFiles.test.ts:157-191` have no tests for a fatal error after 45s, symlink rejection or inode mismatch during `abandon`; `bulkJob.ts:131` always names `destinationPath` in the retry hint even for inbox copies; `bulkFiles.ts:603-606` does not enforce the 64-session cap on `action: "abandon"`.
