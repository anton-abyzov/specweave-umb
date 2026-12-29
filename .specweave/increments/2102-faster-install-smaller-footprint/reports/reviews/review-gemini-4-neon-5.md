<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=3bd054013578ab048dd0f4e3812f06c57d3377c7 head=3397c645e451ecf6a00244fdcdb8502f7b31f0c0 at=2026-12-29T04:48:21.141Z -->
# Review: 2102 PR #2201 data folder cleanup (T-10 to T-13, round 2)
Verdict: ship · risk: low · 91 files · 0 findings (0 critical, 0 high, 0 medium, 0 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity reviewing PR #2201 round 2 by Claude Fable 5.2)

Reviewed commit: `3397c645e451ecf6a00244fdcdb8502f7b31f0c0` on branch `2102-data-folder-cleanup`, rebased onto `main` (`cc542f18ff`) (`https://github.com/anton-abyzov/persi/pull/2201`).

Delta reviewed: 36 files changed (+2,627 / -221) vs round 1 (`39e3da715392f275e702b68e9a8d0f31b18c463e`), including 8 new test files.

Increment: `2102-faster-install-smaller-footprint` (AC-09, AC-10, AC-11, AC-12, AC-13; D-03, D-04; T-10 through T-13).

## Findings

No open critical, high, medium, or low findings.

## Round 1 Findings Verification

1. **Closed (Critical) — Whole-folder automatic removal in machine scratch roots**
   - `apps/server/src/homeUsage/guard.ts:321-328` passes a non-null `offerOnly` string (`machineScratchOfferDetail(...)`) to `runScratchRetention` for every non-primary root and for any primary root inside a machine folder (`scratchRootMachine(root) !== null`).
   - `apps/server/src/homeUsage/scratchRoots.ts:118-124` reads `root.spellings` (real path, then configured path) against `MACHINE_FOLDER_PATTERN` (`/^m\d{1,3}$/`), covering sibling machine folders (`<home>/m4/scratch`), fleet installs whose primary base is `<home>/m4`, and symlinks from `<home>/scratch` into `<home>/m5/scratch`.
   - `apps/server/src/homeUsage/scratchRetention.ts:133-140,243-263` makes `offerOnly: string | null` required; when non-null, `runScratchRetention` always records an offer with reason `"machine-scratch"` (plus any `inspect` reasons) and never calls `input.remove`.
   - `apps/server/src/homeUsage/scratchOffers.ts:45-54,89-90,679-765` adds `"machine-scratch"` to `ScratchOfferReason`, and `removeOfferedScratch` re-checks root membership, freshness, realpath, running process cwds, minimum 7-day age, `keepReason` (`scratchBorrowCheck` and `scratchRootCheck`), and `isOwned` under the workspace lease before removing an offered folder.
   - `apps/web/src/lib/storageReclaim.ts:75-85` falls back cleanly to `offer.detail` for `"machine-scratch"`.

2. **Closed (High) — `removeIdleRebuildable: false` kill switch and Settings copy**
   - Every removal added by PR #2201 is gated on `storageCleanup.removeIdleRebuildable` and re-reads the setting before each removal:
     - `apps/server/src/idleRebuildablePass.ts:221,245-249` (idle pass on orphan worktrees, scratch worktrees, and `folder-without-git`).
     - `apps/server/src/worktreeCleanupSweep.ts:968,1017-1027` and `apps/server/src/worktreeCleanupRemoval.ts:1141,1174-1186` (generated build output in chat worktrees, re-checked per folder via `generatedStillOn`).
     - `apps/server/src/storageCleanup.ts:152-197,515-527` (`pruneMachineScratchInstalls` for machine scratch clone installs, re-checked before each clone).
     - `apps/server/src/cli/storageIdle.ts:88-126,291-292,446-447` (`storage idle --apply` checks `settings.json` before scanning and again before `pruneIdleRebuildable`, failing closed with exit code 2 when disabled or unreadable/malformed).
   - Pre-existing `main` pruning (chat worktree 3-day `node_modules` under worktree rules and finished orphan worktree `node_modules` under `removeResolvedWorktrees`) retains its own switches. Both Settings rows (`apps/web/src/components/settings/StorageSettings.tsx:518,537,607`) and all 8 locale phrase catalogs (`apps/web/src/i18n/phrases/{de,es,fr,ja,ko,pt,ru,zh}.ts`) match verbatim and no longer contradict each other.

3. **Closed (High) — `idleRebuildablePrune.ts` safety gaps**
   - Depth-5 cutoff: `findNestedRepositories` (`apps/server/src/idleRebuildablePrune.ts:383`) returns `complete: false` whenever `depth + 1 >= NESTED_FIND_DEPTH`, keeping the folder (`decideIdleRebuildable:784-785`). For linked worktrees (`ownGit !== null`), `findWorktreeRepositories` (`apps/server/src/idleRebuildablePrune.ts:439-494`) discovers nested repositories via `git ls-files --others`, `--ignored`, and `--stage` (gitlinks) without a depth cutoff, failing closed on Git errors, `GIT_MAX_OUTPUT_BYTES`, unreadable directories, or `NESTED_FIND_LIMIT`.
   - Non-HEAD branches, tags, missing remote, submodules: `unsavedWorkOf` (`apps/server/src/idleRebuildablePrune.ts:626-652`) runs `git status --porcelain=v1 -z` without `--ignore-submodules=all`, rejects an empty `git remote`, runs `git rev-list --count --branches --tags HEAD --not --remotes`, and checks `git stash list`. `unsavedWorkIn` (`apps/server/src/idleRebuildablePrune.ts:606-624`) recursively checks every checked-out submodule with `git submodule foreach --recursive`.
   - Subdirectory edits in `folder-without-git`: `decideIdleRebuildable` (`apps/server/src/idleRebuildablePrune.ts:841-849`) walks everything outside nested repositories and loose installs via `newestChangeUnder` (bounded by shared `RECENCY_WALK_LIMIT = 50_000`, failing closed).
   - Loose `node_modules`: `findNestedRepositories` (`apps/server/src/idleRebuildablePrune.ts:323-339,373`) requires a sibling manifest or lockfile (`INSTALL_MANIFESTS`).

4. **Closed (Medium) — Idle time (`ctimeMs`, in-place rebuilds, manual installs/builds)**
   - Stat reads across `apps/server/src/idleRebuildablePrune.ts:249,254,309,922,986,993` and `apps/server/src/worktreeCleanupSweep.ts:712,776,962` default to `defaultChangedAt` (`Math.max(stat.mtimeMs, stat.ctimeMs)`).
   - `targetsLastChangedAt` and `rebuildableTargetsLastChangedAt` (`apps/server/src/idleRebuildablePrune.ts:976-1064`) check `INSTALL_MARKERS` plus direct entries of `node_modules` and `node_modules/.pnpm`, and recursively walk generated output folders so in-place rebuilds reset the idle clock.
   - `apps/server/src/worktreeCleanupSweep.ts:772-790,969-971,1175-1182` applies `rebuiltRecently` in both `applyDependencyPrune` and the dry-run plan path.

5. **Closed (Medium) — `review-*` temp folders**
   - `tempFolderContentReason` and `isTempFolderInstall` (`apps/server/src/idleAppDataRetention.ts:809-851`) allow removal only when the folder contains exclusively directories and package installs (`node_modules`, `.pnpm-store`, or `venv`/`.venv` with `pyvenv.cfg` and no `src`). Any other file (including reports, source, logs, or files inside caches/build folders), symlink, `.git` folder, unreadable directory, or > 20,000 entries keeps it.
   - `removeChecked` (`apps/server/src/idleAppDataRetention.ts:1041-1042`) re-runs `tempFolderContentReason(staged)` after renaming the folder aside and restores it if anything changed.
   - Log wording (`apps/server/src/idleAppDataRetention.ts:872,876`) no longer claims `"offered, not removed"`.

6. **Closed (Low) — Test coverage**
   - Added `apps/server/src/idleRebuildablePass.test.ts` (6 tests covering `readIdleFolderUse` -> `storageCleanupThreadIdle` for queued turns, held queues, pending requests, missing shells, 8-folder cap + re-arming, 6h cooldown, setting off, and another instance), `apps/server/src/idleRebuildablePrune.nested.test.ts` (5 tests covering `findWorktreeRepositories`, submodules, and tags), `apps/server/src/storageCleanup.machineScratch.test.ts` (3 tests), `apps/server/src/cli/storageIdle.test.ts` (3 tests), and new cases in `idleRebuildablePrune.test.ts` (non-HEAD branch, detached HEAD, no remote, depth >= 5, subdir edits, `ctime`, real `lsof` via `openFilesUnder` against a live `sleep` process), `idleAppDataRetention.test.ts` (no remote, `review-*` content rules and staged re-check), `worktreeCleanupSweep.safety.test.ts`, `scratchRoots.test.ts`, and `StorageSettings.test.tsx`.

## Verification Evidence

- **PR #2201 CI** (`gh pr checks 2201 --repo anton-abyzov/persi` at `3397c645e451ecf6a00244fdcdb8502f7b31f0c0`): 35/35 checks successful, 0 failing, 0 pending.
- **Local M5 targeted unit tests** (`pnpm --dir ~/.specwithcode/m5/scratch/2026-12-28-2102-data-folder-cleanup/app exec vp test run ...` across 13 test files): 13/13 test files passed, 176/176 tests passed in 78.66s.
- **i18n and line-limit check**: all 8 locale catalogs match the updated `StorageSettings.tsx` description strings verbatim; every new/modified cleanup module is under 1,500 lines (only pre-existing `ProviderTurnStartService.ts` at 2,510 and `i18n/phrases/*.ts` exceed 1,500).

Nits: `apps/web/src/lib/storageReclaim.ts:36-45` has no localized short label in `OFFER_REASONS` for `"machine-scratch"` (intentionally falls back to the English server-authored `offer.detail`); `apps/server/src/storageCleanup.ts:525` still records machine-scratch clone dependency prunes with `apparentBytes: null`; `apps/server/src/orchestration-v2/ProviderTurnStartService.ts` remains over 1,500 lines (2,510, pre-existing).
