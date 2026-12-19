# 1644 Sweep stray clones in worktrees, opaque scratch build dirs, and idle verify node_modules

## Problem

Three storage cleanup blind spots remain in SpecWithCode after `1616-worktree-retention-cleanup`:
1. `scratchPrune.ts` (`newestTreeMtime`) and `mergedCloneSweep.ts` (`changedAfter`) only treat `node_modules` and `.git/objects` as opaque. Scratch folders containing heavy generated build, cache, or virtual-environment trees (`.next`, `.turbo`, `.vite`, `.cache`, `.venv`, `DerivedData`, `target`, `dist`, `build`, `Pods`, etc.) exceed `SCRATCH_PRUNE_WALK_LIMIT` (20,000 entries) and fail closed as `more than 20000 entries`, keeping stale folders on disk indefinitely.
2. `cloneSweepRoots` scans `<home>/scratch`, temp directories, and project `scratch`/`.artifacts`, but never scans `<home>/worktrees` (or custom managed worktree directories). Stray full `git clone` folders placed inside `worktrees/` are ignored by both `worktreeCleanupSweep` (which only removes linked worktrees) and `mergedCloneSweep`.
3. Persistent verification copies under `<home>/verify/<name>` accumulate gigabytes of `node_modules` after verification finishes; `storageCleanup.ts` only removes stale git packs there and never prunes idle `node_modules`, and `ensureVerificationCopy` trusts `.git/specwithcode-verify.json` even if `node_modules` was removed.

## Scope

In:
- Expand opaque folder recognition in `scratchPrune.ts` (`isOpaqueFolder`) and `homeUsage/walkTree.ts` (`opaque`) to cover unambiguous generated build/dep/cache directories and marker-verified project build directories (`dist`/`build`/`out`/`target`/`venv`/`Pods`/`.build`), while preserving fail-closed behavior for unverified user folders.
- Include `<home>/worktrees` (by default in `cloneSweepRoots`) and all configured `managedWorktreesDirectories` (in `storageCleanup.ts`) in `mergedCloneSweep`, while strictly keeping linked worktrees (`.git` file) untouched in both `decideClone` and `decideDependencyPrune`.
- Add fail-closed idle `node_modules` pruning for `<home>/verify/<name>` copies (`verifyDependencyPrune.ts`), gated on the machine-wide `heavy-checks.lock`, live paths, process cwds, open files, and 24h idle window; invalidate `.git/specwithcode-verify.json` before removing `node_modules`; harden `ensureVerificationCopy` to reinstall when `node_modules` is missing; wire into `storageCleanup.ts` hourly sweep and `specweave-studio clones sweep`.

Out:
- DPoP replay marker cleanup (already solved on `origin/main` by `anton-abyzov/specwithcode#1222` and `#1266`).
- Removing `<home>/verify/<name>` checkouts themselves (the reusable git checkout always stays; only idle `node_modules` are pruned).
- Changing linked-worktree retention rules shipped in `1616`.

## Acceptance Criteria

- [ ] AC-01: `scratchPrune` (`newestTreeMtime`) and `homeUsage/walkTree.ts` treat unambiguous generated build/dep/cache directories (`.next`, `.turbo`, `.vite`, `.cache`, `.venv`, `.pnpm-store`, `.gradle`, `__pycache__`, `DerivedData`, etc.) and inside-folder marker-verified generated directories (`dist`/`build`/`out` containing `CACHEDIR.TAG`, `CMakeCache.txt`, `build.ninja`, `asset-manifest.json`, `.vite/manifest.json`, `tsconfig.tsbuildinfo`, or `.tsbuildinfo`; `target` containing `CACHEDIR.TAG`, `.rustc_info.json`, or `maven-status` beside `pom.xml`; `venv` containing `pyvenv.cfg`; `Pods` containing `Manifest.lock`; `.build` containing `workspace-state.json` or `build.db`) as opaque so trees past 20,000 inner entries still resolve an exact age, while user folders named `build`/`dist`/`out`/`target`/`venv`/`Pods`/`.build` without inside-folder generated markers are still walked fail-closed even when a sibling project manifest exists.
- [ ] AC-02: `mergedCloneSweep` scans `<home>/worktrees` by default (and all configured `managedWorktreesDirectories` in `storageCleanup.ts`), removes merged/clean/unused full clones (`.git` directory) there, never deletes `<home>/worktrees/<project>` buckets, and never removes or dependency-prunes linked worktrees (`.git` file) or active worktree-set folders.
- [ ] AC-03: Idle `node_modules` inside `<home>/verify/<name>` (unused >= 24h, no active/queued heavy-check lock, no live owner/process cwd/open files) are pruned while keeping the verification checkout intact, acquiring `heavy-checks.lock` non-blockingly and removing `.git/specwithcode-verify.json` before deleting `node_modules`.
- [ ] AC-04: `ensureVerificationCopy` cleanly reinstalls dependencies when `node_modules` was pruned (both when `.git/specwithcode-verify.json` was removed and as a self-healing fallback if the state file remains while `node_modules` is missing), without breaking custom test install commands that do not create `node_modules`.
- [ ] AC-05: Hourly storage cleanup (`storageCleanup.ts`) and `specweave-studio clones sweep` include managed `worktrees/` roots and idle `verify/` dependency pruning while respecting `storageCleanup.removeMergedClones` and multi-instance database safety guards.

## Approach

1. **`scratchPrune.ts` & `homeUsage/walkTree.ts` (T-01):**
   - Split opaque folder recognition into (a) unambiguous dot/toolchain directories (`node_modules`, `.git/objects`, `.pnpm-store`, `.next`, `.nuxt`, `.output`, `.svelte-kit`, `.turbo`, `.vite`, `.parcel-cache`, `.cache`, `.gradle`, `.venv`, `.tox`, `.mypy_cache`, `.pytest_cache`, `.ruff_cache`, `__pycache__`, `.dart_tool`, `.angular`, `.expo`, `DerivedData`) and (b) marker-verified directories checked via `lstatSync(...).isFile()` without following symlinks (`venv` + `pyvenv.cfg`, `target` + `CACHEDIR.TAG` or sibling `Cargo.toml`/`pom.xml`, `Pods` + `Manifest.lock` or sibling `Podfile`, `.build` + sibling `Package.swift`, and `dist`/`build`/`out` + sibling project manifest `package.json`/`Cargo.toml`/`pyproject.toml`/`go.mod`/`CMakeLists.txt`/`Makefile`/`tsconfig.json`).
   - Mirror the exact same self-contained check inside `walkTreeSync` in `homeUsage/walkTree.ts` (zero imports, using the injected `fs` adapter) so worker-measured `newestMs` matches `scratchPrune.ts`.
2. **`mergedCloneSweep.ts` (T-02):**
   - Extend `cloneSweepRoots(home, projectRoots, worktreeRoots = [join(home, "worktrees")])` to include worktree roots (deduplicated).
   - Skip opaque build/dep directories in `findClones` (`!isOpaqueFolder(...)`) so heavy build trees never exhaust `MERGED_CLONE_WALK_LIMIT`.
   - Enforce an unconditional `.git` directory check at the top of `decideDependencyPrune` for `kind === "clone"` so linked worktrees are never dependency-pruned by `mergedCloneSweep`.
   - Export reusable helpers (`decideTreeDependencyPrune` / `pruneTreeDependencies` or reuse `decideDependencyPrune` mechanics) for `verifyDependencyPrune.ts`.
3. **`verifyDependencyPrune.ts`, `cli/verificationCopy.ts`, `storageCleanup.ts`, `cli/clones.ts` (T-03):**
   - Record `hasNodeModules` in `.git/specwithcode-verify.json` inside `ensureVerificationCopy`, and reinstall whenever the state file is missing, `lockfileHash` changed, or `(state.hasNodeModules ?? !override) && !existsSync(join(copy, "node_modules"))`.
   - Add `verifyDependencyPrune.ts` using `verificationCopyGitDirs(home)` to enumerate real `<home>/verify/<name>` checkouts, fail-closed `heavyCheckBusy` during planning, and non-blocking `tryAcquireHeavyCheckLock` + full guard re-verification + crash-safe `rmSync(.git/specwithcode-verify.json)` before removing `node_modules` + `releaseHeavyCheckLock` in `finally`.
   - Wire `managedWorktreesDirectories` and `verifyDependencyPrune` into `storageCleanup.ts` (`cleanMergedClones`, staying well under the 1,500-line file limit) and `cli/clones.ts` (`specweave-studio clones sweep`).

## Decisions

### Asked
- D-04 Same-UID Node 22 `fs.promises.rm` / post-quarantine write TOCTOU boundary after 8 adversarial review rounds (`review-round-8.md`)? → Ship as-is accepting the standard same-UID Node 22 `fs.promises.rm` boundary shared by `scratchPrune` and existing `mergedCloneSweep`, after fixing Round 8's per-install open-file recheck in `aaf4adaac` (user, December 5, 2026).

### Defaulted (change any before sw-do)
- D-01 Generic build folder names (`dist`, `build`, `out`, `target`, `venv`, `Pods`, `.build`) require an inside-folder generated-output marker (`lstatSync().isFile()` / `isDirectory()` without following symlinks) to be treated as opaque → protects hand-edited user scratch folders named `build` or `out` (even next to `package.json` or `Makefile`) from false pruning (reversible).
- D-02 Idle `verify/` dependency pruning uses the same 24h idle threshold (`IDLE_DEPENDENCIES_MS`) and `storageCleanup.removeMergedClones` switch, and acquires `heavy-checks.lock` non-blockingly → prevents any race with `checks copy`/`checks run` without ever blocking cleanup or heavy checks (reversible).
- D-03 `storageCleanup.ts` stays under 1,500 lines by placing `verify/` dependency pruning in `apps/server/src/verifyDependencyPrune.ts` → satisfies the repo file-size rule cleanly (reversible).

### Open
- none

## Tasks

### T-01 Expand opaque build/dep folders in scratchPrune and homeUsage walkTree
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/scratchPrune.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scratchPrune.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/homeUsage/walkTree.ts, repositories/anton-abyzov/specwithcode/apps/server/src/homeUsage/walkTree.test.ts | Test: cd repositories/anton-abyzov/specwithcode && PATH="$PWD/node_modules/.bin:$PATH" vp test run apps/server/src/scratchPrune.test.ts apps/server/src/homeUsage/walkTree.test.ts

### T-02 Extend mergedCloneSweep to managed worktrees roots while protecting linked worktrees
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mergedCloneSweep.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mergedCloneSweep.test.ts | Test: cd repositories/anton-abyzov/specwithcode && PATH="$PWD/node_modules/.bin:$PATH" vp test run apps/server/src/mergedCloneSweep.test.ts

### T-03 Prune idle verify/ node_modules under heavy-check lock and wire storageCleanup and clones CLI
- AC: AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/verifyDependencyPrune.ts, repositories/anton-abyzov/specwithcode/apps/server/src/verifyDependencyPrune.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/verificationCopy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/verificationCopy.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/storageCleanup.ts, repositories/anton-abyzov/specwithcode/apps/server/src/storageCleanup.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/clones.ts | Test: cd repositories/anton-abyzov/specwithcode && PATH="$PWD/node_modules/.bin:$PATH" vp test run apps/server/src/verifyDependencyPrune.test.ts apps/server/src/cli/verificationCopy.test.ts apps/server/src/cli/checks.test.ts apps/server/src/storageCleanup.test.ts

