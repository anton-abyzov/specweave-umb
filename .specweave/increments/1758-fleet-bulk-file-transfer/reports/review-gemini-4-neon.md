<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=openai depth=standard repo=repositories/anton-abyzov/specwithcode base=df45a4a7831bed821edb7a80053a8ab1c17fcda2 head=bb7300517047466005136876e9702504cd1c3c14 at=2026-12-29T06:02:05.643Z -->
# Review: 1758 PR #2217 - Report failed files and abandon bulk transfers (Round 3)
Verdict: ship · risk: high · 8 files · 0 findings
Reviewer context: new session (Gemini 4 Neon on Antigravity)
Reviewed commit: `bb7300517047466005136876e9702504cd1c3c14` (last reviewed `cced3fd83ec38bcb72438f4a18c0992537156654`, base `origin/main` `df45a4a783`)

## Delta since Round 2

- **Tool descriptions and prompt ceiling (`apps/server/src/mcp/toolkits/fileTransfer/tools.ts:54-76, 103`, commit `89fc2c222a`):** Verified accurate against `handlers.ts:586-608, 698-742` and `bulkJob.ts:120-204`. `tools:fileTransfer` now measures 2,590 characters against the 2,592 ceiling (`promptSize.test.ts` passes 4/4).
  - **AC-09 coverage:** `tools.ts:54` and `StudioOrchestrationInstructions.ts:29` both state that folders and large files go through `studio_file_transfer` both ways, how to continue a job (`transferId`), that the owner adds external drives to project folders, and never to use SSH, Remote Login, Tailscale, AirDrop, `scp` or `rsync`.
  - **Agent discoverability (read, resume, retry, abandon):** `tools.ts:54` states `"Pass transferId alone to read progress or resume, or with abandon to stop and remove partial files. Repeat the call to retry failures. Check skipped and failed files."` Removing the `abandon` parameter annotation does not lose accuracy; calling `abandon: true` without a `bulk-` `transferId` returns a clear `invalid_request` (`handlers.ts:587-588`).
- **Merge of `origin/main` (`bb73005170`, conflict in `CHANGELOG.md`):**
  - `git diff origin/main --stat` contains only this PR's 8 files (`CHANGELOG.md`, `bulkFiles.ts`, `bulkFiles.test.ts`, `bulkJob.ts`, `folder.ts`, `handlers.ts`, `handlers.test.ts`, `tools.ts`).
  - Diffing all 6 non-`tools.ts`, non-`CHANGELOG.md` files against `origin/main` matches the Round 2 diff byte-for-byte.
  - `CHANGELOG.md` cleanly keeps this PR's entry directly above `origin/main`'s `1296` entry with no conflict markers or dropped items.
  - Merged commits from `origin/main` (`2a57bee94c`, `eb85eef869`, `df45a4a783`) do not alter file transfer code. The `WorkGrants.ts` hardening in `df45a4a783` (preserving `owner === "other"` on join and failing closed if `work-grants.json` disappears after initialization) strengthens grant checks consumed by `offerCaller` (`handlers.ts:161-198`) and aligns with AC-01.

## Verification

- `TMPDIR=/tmp node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/fileTransfer apps/server/src/fleet/fileTransfer apps/server/src/mcp/promptSize.test.ts`: 6 files, 94/94 tests passed.
- `node scripts/prompt-size.ts`: `tools:fileTransfer` at 2,590 characters (ceiling 2,592); all layers within ceiling.
- `TMPDIR=/tmp node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/WorkGrants.own.test.ts apps/server/src/fleet/WorkGrants.otherOwner.test.ts apps/server/src/provider/StudioOrchestrationInstructions.test.ts`: 3 files, 32/32 tests passed.

Nits: In `apps/server/src/mcp/toolkits/fileTransfer/tools.ts:54`, "Repeat the call to retry failures." sits right after the `transferId` sentence (the runtime message at `bulkJob.ts:130` clarifies "Repeat the original call to try the failed files again.", and reading `transferId` on a finished job never restarts it).
