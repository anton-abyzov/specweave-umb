# 1616 Worktree retention, build-output allowlist, and idle dependency pruning

## Problem

Live storage audit across M5, M1, and linux-mini showed three gaps in managed worktree retention:
1. Resolved, archived, and merged chat worktrees were either removed immediately (`0h`) or after `6h`, leaving too little time to reopen recent work while inconsistent across rules.
2. Twenty-five of thirty-nine M5 chat worktrees (~5.83 GiB) and orphan worktrees on M1 (`specwithcode-ios-model-picker`, 616 MiB `.build`) were kept solely because of strictly gitignored build-output folders (`dist`, `dist-electron`, `.astro`, `.build`, `.generated`, `plugins/*/lib`).
3. Kept or blocked finished chat worktrees never pruned idle gitignored `node_modules` (24 top-level `node_modules` dirs on M5), unlike orphan worktrees and merged clones.

## Scope

In:
- Unified 2-day (`48h`) reopen window from last activity for resolved, archived, merged, closed-PR, and unchanged chat worktrees; deleted chats remain immediate; user-configured `worktreeAfterDays` keeps its configured threshold.
- Fail-closed verifier for strictly gitignored build-output directories (`dist`, `dist-electron`, `.astro`, `.build`, `.generated`, `plugins/*/lib`) and gitignored `*.tsbuildinfo` files, wired into both chat worktree classification (`classifyIgnored`) and orphan worktree classification (`storageCleanup.ts`). `.artifacts` and arbitrary `lib/` directories remain protected.
- 2-day idle gitignored dependency (`node_modules`) pruning on kept/blocked finished chat worktrees during `apply` sweeps under the workspace lease and `lsof`/registration/nested-repo guards.
- Matching UI copy, all 8 locale phrase files, and `docs/operations/worktree-cleanup.md`.

Out:
- DPoP replay marker TTL/pruning (increment 1617).
- `mergedCloneSweep` in `worktrees/`, `scratchPrune` opaque build dirs, and `verify/` idle dep pruning (increment 1618).
- Force removal (`--force`), `rm -rf`, or `git worktree prune`.

## Acceptance Criteria

- [ ] AC-01: Resolved, archived, merged, closed-PR, and unchanged chat worktrees are kept with reason `recent` for 48 hours from `newestActivityAt` (and `unknown` when activity time is missing or in the future) and become eligible for removal once quiet for at least 48 hours; deleted chats remain immediate and explicit `worktreeAfterDays` keeps its configured threshold.
- [ ] AC-02: Strictly gitignored build-output directories (`dist`, `dist-electron`, `.astro`, `.build`, `.generated`, `plugins/*/lib`) and gitignored `*.tsbuildinfo` files pass classification in chat and orphan worktrees only after a bounded, fail-closed filesystem walk confirms no secrets (allowing compiled `.js`/`.d.ts`/`.map`/`.css`/object artifacts with `secret`/`credential`/`token`/`password` in filenames), no `.env`/key/keystore files, no nested `.git` or bare repositories, no `reports` or `.specweave` subdirectories, no absolute/escaping/broken symlinks, and no unreadable/over-budget directories; `.artifacts`, arbitrary `lib/`, and tracked/untracked files remain blocked.
- [ ] AC-03: During `apply` sweeps, kept/blocked chat worktrees whose chats are all finished/resolved/archived (never open) and quiet for at least 48 hours have only their strictly gitignored, non-symlink, nested-repo-free `node_modules` directories pruned under workspace lease, live re-check, and `lsof` open-file guards, leaving the worktree folder and all other files intact; projects with worktree cleanup off, open/active/in-use/locked/broken-registration/unreadable worktrees are never pruned.
- [ ] AC-04: Storage settings UI copy, `storageCleanupPlan` keep-reason text, all 8 locale phrase files, and `docs/operations/worktree-cleanup.md` accurately reflect the 2-day reopen window, verified build-output allowlist, and 2-day idle dependency pruning.

## Approach

1. `apps/server/src/finishedWorktrees.ts`: introduce `WORKTREE_REOPEN_WINDOW_DAYS = 2` (`WORKTREE_REOPEN_WINDOW_MS = 2 * DAY_MS`), apply it uniformly from `newestActivityAt` to `resolved`, `merged`, `closed`, and `unchanged` rules, add `isChatWorktreeDependenciesPrunable` pure helper, and export `isBuildOutputSecretFile` for compiled build artifacts.
2. `apps/server/src/worktreeCleanupWalks.ts` and `apps/server/src/storageCleanup.ts`: keep `onlyDependencyIgnores` strict and synchronous; add `isRebuildableBuildOutputDir`, `verifyRebuildableBuildOutput` (100k entry budget, real-dir/containment/symlink/secret/nested-repo/`reports`/`.specweave` checks), and `onlyRebuildableIgnores`, wiring them into `classifyIgnored` and orphan worktree sweeps.
3. `apps/server/src/worktreeCleanupMemberFacts.ts`, `apps/server/src/worktreeCleanupRemoval.ts`, and `apps/server/src/worktreeCleanupSweep.ts`: expose `dependenciesPrunable` on `Assessment` and run lease-guarded, re-verified `node_modules`-only pruning on kept finished chat worktrees idle for 48+ hours during `apply`.
4. `apps/web/src/lib/storageCleanupPlan.ts`, `apps/web/src/components/settings/StorageSettings.tsx`, `apps/web/src/i18n/phrases/*.ts`, and `docs/operations/worktree-cleanup.md`: update copy, translations, tests, and documentation.

Rejected alternatives:
- Adding `dist/` directly to string-only `onlyDependencyIgnores` (would bypass fail-closed secret/repo/symlink verification).
- Treating bundled `.png`/`.mp3` assets inside verified `dist/` as user media blockers (real `apps/web/dist` and `apps/server/dist/client` contain favicons and notification sounds).
- Running `rm -rf` or `git worktree remove --force` (violates fail-closed worktree safety rules).

## Decisions

### Asked
- D-01 Retention policy and scope → Unified 2-day reopen window + fail-closed gitignored build-output allowlist + 2-day idle dependency pruning, executing all 3 storage increments in order (user).

### Defaulted (change any before sw-do)
- D-02 Build-output walk entry budget → `100_000` entries per sweep call (`apps/web/dist` + `apps/server/dist` already total ~11.3k entries), failing closed when exceeded (reversible).
- D-03 Compiled code filenames containing `secret`/`credential`/`token`/`password` inside verified build outputs → allowed only for compiled code/declaration/sourcemap/style/object extensions (`.js`, `.mjs`, `.cjs`, `.d.ts`, `.map`, `.css`, `.o`, `.d`, `.swiftmodule`, `.swiftdoc`, `.swiftsourceinfo`); `.env*`, key/keystore files, and all data/config files (`*.json`, `*.yaml`, `*.txt`, etc.) always fail closed (reversible).
- D-04 Relative internal symlinks inside verified build outputs (e.g. SwiftPM `.build/debug -> arm64-apple-macosx/debug`) → allowed only when non-absolute, resolvable, and strictly contained inside the build directory's realpath, never descended into (reversible).
- D-05 Bundled static assets inside verified build outputs (`.png`, `.mp3`, etc. in `dist/`) → treated as rebuildable rather than user media, while any `reports` or `.specweave` subdirectory fails closed (reversible).

### Open
- none

## Tasks

### T-01 Unify 2-day reopen window in finished worktree decisions
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/finishedWorktrees.ts, repositories/anton-abyzov/specwithcode/apps/server/src/finishedWorktrees.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/server exec vitest run src/finishedWorktrees.test.ts

### T-02 Add fail-closed verified build-output allowlist for chat and orphan worktrees
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/worktreeCleanupWalks.ts, repositories/anton-abyzov/specwithcode/apps/server/src/storageCleanup.ts, repositories/anton-abyzov/specwithcode/apps/server/src/worktreeCleanupWalks.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/storageCleanup.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/server exec vitest run src/worktreeCleanupWalks.test.ts src/orphanWorktrees.test.ts src/storageCleanup.test.ts

### T-03 Add 2-day idle dependency pruning for kept finished chat worktrees
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/worktreeCleanupMemberFacts.ts, repositories/anton-abyzov/specwithcode/apps/server/src/worktreeCleanupRemoval.ts, repositories/anton-abyzov/specwithcode/apps/server/src/worktreeCleanupSweep.ts, repositories/anton-abyzov/specwithcode/apps/server/src/worktreeCleanupSweep.testkit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/worktreeCleanupSweep.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/worktreeCleanupSweep.safety.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/server exec vitest run src/worktreeCleanupSweep.test.ts src/worktreeCleanupSweep.safety.test.ts

### T-04 Update Storage UI copy, translations, docs, and web tests
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/lib/storageCleanupPlan.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/storageCleanupPlan.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StorageSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StorageSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/zh.ts, repositories/anton-abyzov/specwithcode/docs/operations/worktree-cleanup.md | Test: pnpm --dir repositories/anton-abyzov/specwithcode --filter @specweave-studio/web exec vitest run src/lib/storageCleanupPlan.test.ts src/components/settings/StorageSettings.test.tsx

