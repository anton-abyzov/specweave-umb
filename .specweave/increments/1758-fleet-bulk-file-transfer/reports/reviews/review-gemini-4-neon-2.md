<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=openai depth=standard repo=repositories/anton-abyzov/specwithcode base=e9fbd64224950e369a21d212e1013b1aef86768c head=cced3fd83ec38bcb72438f4a18c0992537156654 at=2026-12-29T05:47:36.411Z -->
# Review: 1758 PR #2217 - Report failed files and abandon bulk transfers (Round 2)
Verdict: ship · risk: high · 8 files · 0 findings
Reviewer context: new session (Gemini 4 Neon on Antigravity)
Reviewed commit: `cced3fd83ec38bcb72438f4a18c0992537156654` (last reviewed `db89da976737abcb66dc938b62390a6f3b66671c`, base `origin/main` `e9fbd64224`)

## Round 1 findings verification

- **High (closed) — `action: "abandon"` deleted an open session's partial before grant checks and undercounted:** Fixed in `apps/server/src/fleet/fileTransfer/bulkFiles.ts:419-428` and `apps/server/src/fleet/fileTransfer/bulkFiles.ts:866-873`. `ResumableIncoming.release()` waits for `this.serial`, closes `this.handle`, and clears `active.delete(this.final)` without touching disk. `execute("abandon")` awaits `ending?.pending?.settled` and calls `ending?.incoming?.release()`, leaving all deletion and counting to `removePartials(scope, r.id, r.path, r.name)` after current `canChoose`, `roots`, `realpath`, and `allowed` checks pass. Verified by `bulkFiles.test.ts:203-232` (narrowed roots and `canChoose: false` both reject with partials intact; reopening and abandoning under the full grant returns `{ count: 1 }` and leaves the directory empty).
- **Low (closed) — older-version partials of inbox folder copies:** Fixed in `apps/server/src/fleet/fileTransfer/bulkFiles.ts:183-193`. When `path === undefined`, `removePartials` now checks both `base` (covering single large files in the inbox) and each direct child directory under `base` (covering inbox folder copies under `<sourceName>`), while skipping symlinks (`child.isDirectory()`). Verified by `bulkFiles.test.ts:185-202`.
- **Low (closed) — unreadable progress file bypassed inode check:** Fixed in `apps/server/src/fleet/fileTransfer/bulkFiles.ts:217-219`. The guard `if (!mine || (data && meta && record?.ino !== data.ino)) continue;` now keeps both files whenever a progress file exists (`meta` truthy, including corrupt JSON, oversized files, symlinks, or mismatched `ino`) and does not match `data.ino`. Verified by `bulkFiles.test.ts:193-197`.
- **Nits (closed):** `bulkJob.ts:130` now reads `" Repeat the original call to try the failed files again."` and `bulkFiles.ts:619` enforces the 64-session cap on `action: "abandon"`.

## Full PR and requirements check

- **Focused tests:** `TMPDIR=/tmp node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/fileTransfer apps/server/src/fleet/fileTransfer` passed (5 files, 90/90 tests). `StudioOrchestrationInstructions.test.ts` passed (1 file, 15/15 tests). `node node_modules/typescript/bin/tsc --noEmit --project apps/server/tsconfig.json` reported 0 errors in `fileTransfer/` files.
- **Requirement 1 (finished result, failed list, no restart on `transferId`, fatal error after 45s):** Confirmed in `apps/server/src/mcp/toolkits/fileTransfer/handlers.ts:135-155, 481-500, 589-608` and `apps/server/src/fleet/fileTransfer/bulkJob.ts:120-131`.
- **Requirement 2 (abandon safety, grant scope, partial cleanup):** Confirmed in `apps/server/src/fleet/fileTransfer/bulkFiles.ts:157-232, 419-428, 618-622, 866-873`, `bulkJob.ts:158-204`, and `handlers.ts:586-608, 701-736`. No new issues found in the delta.
- **Requirement 3 (dropped link and `transferId` resume, AC-06):** Confirmed in `handlers.ts`, `bulkJob.ts`, and `handlers.test.ts:1022-1049`.

Nits: `bulkFiles.ts:425-426` would still leave `active.has(this.final)` set if `this.handle.close()` ever rejected (same pattern as `close()` at line 440); a nested `try/finally` around `this.handle.close()` would harden it further.
