<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=repositories/anton-abyzov/specwithcode base=baef3bf5a7758b6ae25d6df264b7842d37040c57 head=8cfcf04da27674942ee83a8605f4d174954a2a1a at=2026-12-29T17:24:58.493Z -->
# Review: 2107 Store handoff payloads once and compact the app database (Round 2)
Verdict: ship · risk: high · 15 files · 3 findings (0 critical, 0 high, 0 medium, 3 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity reviewing Claude Fable 5.2, PR #2246 @ 8cfcf04da27674942ee83a8605f4d174954a2a1a)

## Round 1 resolution check

- **Finding 1 (high, live-folder output refusal):** Fixed in commit `553d3a8148` (`databaseCompactCopy.ts:228-351`, `liveDatabaseSnapshot.ts:60`, `dbCompact.test.ts:398-500`). `refuseLiveOutput` rejects `output` matching any of the four live suffixes (`""`, `"-wal"`, `"-shm"`, `"-journal"`) via `sameFile` and rejects any path equal to or inside `liveDir` via `isInsideFolder`, in both real runs and `--dry-run`. Verified against: direct live path/sidecars, nested non-existent subdirectories, symlinked parents, dangling symlinks, `..` traversal, relative paths (`NodePath.resolve` at `databaseCompactCopy.ts:524`), case-insensitive and NFD/NFC paths on macOS/Windows (`nameKey` + `realpathSync.native` + `folderIdentity`), non-existent `liveDir`, macOS `/System/Volumes/Data` firmlink aliases (`folderIdentity` comparing `dev` and `ino`), and hard links to live DB/sidecar files (`sameFile` by `dev`/`ino`; `stat.nlink > 1` on `input` at `databaseCompactCopy.ts:345`; `lstatSync`/`sidecarsOf`/`linkSync` `EEXIST` for other existing files and output sidecars at `databaseCompactCopy.ts:365-373, 611-614`).
- **Finding 2 (medium, report mismatch on older builds):** Fixed in umbrella commit `ee60fb9fd` (`reports/database-inventory.md:112` and `reports/compaction-result.md:71, 84-86, 95-97`). Both reports now state that a pre-migration-83 build opens a database with stored-once events with a warning and reads empty id lists, that projection rebuilds would propagate those empty lists, and that manual downgrade requires restoring the pre-update database backup. Live step 4 also moved to a work folder outside `userdata`.
- **Finding 3 (medium, AC-05 isolated released-server start):** Unchanged; waiver sits with the owner (not counted against the code).
- **Finding 4 (low) and nits:** Fixed in commits `553d3a8148` and `8cfcf04da2`: single-process constraint on `PRAGMA temp_store_directory` documented at `databaseCompactCopy.ts:182-184`, unused `bytes` column removed at `databaseCompactCopySchema.ts:275-290`, and `OrchestrationEventStore.ts:536-626` skips `sql.withTransaction` when `splitHandoffPayload` returns `undefined`.
- **Commit `8cfcf04da2` atomicity check:** Confirmed intact. `splitHandoffPayload` returns `undefined` only when zero lists move (`contextHandoffPayloadParts.ts:95`), so `handoff === undefined` runs zero part inserts and one `INSERT INTO orchestration_events` statement; whenever `handoff !== undefined`, all part inserts and the event insert run inside `write.pipe(sql.withTransaction)` (`OrchestrationEventStore.ts:540-626`).
- **CI:** All 28 non-skipped checks on `8cfcf04da2` passed (0 failing, 0 pending).

## [low] repositories/anton-abyzov/specwithcode/apps/server/src/persistence/databaseCompactCopy.ts:525-566 TOCTOU window between live-output check and `mkdirSync` during `scanHandoffEvents`

`refuseLiveOutput` runs once at `databaseCompactCopy.ts:351` (called at `525`), before `scanHandoffEvents` (`535`, which runs for several minutes on a 50 GiB database) and before `NodeFS.mkdirSync(dir, { recursive: true, mode: 0o700 })` (`566`). If a missing parent of `output` is replaced with a symlink to `liveDir` before line `566`, `mkdirSync` succeeds on a symlink to an existing directory (verified on macOS), and `.partial-*`, SQLite temp files, and `output` are written inside `liveDir`. (Once `writeOutput` creates `partial` in the original `dir`, replacing `dir` before `publishWithoutReplacing` at `614` fails with `ENOENT` unless `partial` itself was moved.) Requires a concurrent same-UID actor swapping directories mid-run, so low risk.

Fix: re-run `refuseLiveOutput(output, options.liveDatabasePath)` right after `NodeFS.mkdirSync(dir, ...)` (when `dir` exists and its real `(dev, ino)` is checked) and before `publishWithoutReplacing`.

## [low] repositories/anton-abyzov/specwithcode/apps/server/src/persistence/databaseCompactCopy.ts:358 non-existent input sidecars via macOS `/System/Volumes/Data` firmlink bypass `sameFile`

For `output` vs `liveDir`, `isInsideFolder` compares folder `(dev, ino)` so `/System/Volumes/Data/...` aliases are caught. For `output` vs `${input}-journal`, `-wal`, or `-shm`, `databaseCompactCopy.ts:358` delegates to `sameFile` (`liveDatabaseSnapshot.ts:87-106`), which compares only `realPathOf(dirname)` when neither file exists yet. On macOS, passing `/System/Volumes/Data/<realDir>/<inputName>-journal` as `output` (for an `input` outside `liveDir`) bypasses line `358`, passes `sidecarsOf(input)` at line `600` (checked before publish), and publishes the compacted database at the input's `-journal` path at line `614`.

Fix: fold parent directory `(dev, ino)` matching into `sameFile` in `liveDatabaseSnapshot.ts` as part of the tracked follow-up for `snapshotLiveDatabase`, which fixes both callers at once.

## [low] repositories/anton-abyzov/specwithcode/apps/server/src/persistence/databaseCompactCopy.ts:254 `realPathThroughParents` resolves a relative dangling-symlink target against the lexical parent

When `current` reaches a dangling symlink through an already-symlinked parent (for example `/tmp/alias/b` where `alias -> /tmp/real/a` and `b -> ../home/userdata/missing`), `NodePath.resolve(NodePath.dirname(current), target)` resolves `../home/userdata/missing` relative to `/tmp/alias` (`/tmp/home/userdata/missing`) instead of `realpath("/tmp/alias")` (`/tmp/real/home/userdata/missing`). In a real run this cannot write into `liveDir` (verified on macOS: `mkdirSync` on a dangling symlink throws `ENOENT`, and `lstatSync` + `linkSync` refuse an existing symlink at `output`), so the impact is limited to `--dry-run` accepting that symlink chain instead of throwing `CompactCopyRefused`.

Fix: resolve `target` against `realpathSync.native(NodePath.dirname(current))` (falling back to `NodePath.dirname(current)` on error).

Nits: none.
