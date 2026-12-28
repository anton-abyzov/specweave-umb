<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=55683de0aa0200b4f44556768d065f175d5f38b6 head=e96ea1aa4beddc0e0cc39f3ead7dc16d82146d37 at=2026-12-25T04:06:19.807Z -->
# Review: 2030-persi-desktop-cpu-5x PR #2036 (Round 2)
Verdict: ship · risk: low · 3 files · 3 findings (0 critical, 0 high, 1 medium, 2 low)
Reviewer context: new session (gemini-4-neon on Antigravity reviewing Claude Opus 5.6, commit `e96ea1aa4beddc0e0cc39f3ead7dc16d82146d37`, round 1 `c3a093f0e5bbd7c5a97fe89789b6eb5907b14c76`, base `5be223488f44be0d34b866833ecb38dcf580ce37`)

## [medium] apps/server/src/vcs/GitVcsDriverCore.ts:1111 `NodeFSP.lstat(gitDir)` checks the symlink owner instead of the target git directory owner

When `cwd/.git` is a regular `gitdir:` file, `repositoryConfigStamp` checks `NodeFSP.lstat(gitDir)` at line 1111 and compares `gitFolder.uid === user` at line 1114. In git's own `setup.c`, `read_gitfile_gently()` resolves the `gitdir:` path with `strbuf_realpath()` before calling `ensure_valid_ownership(gitfile, dir->buf, gitdir_candidate, report)`. If `gitdir:` points to a symlink owned by the current user whose target is a git directory owned by another user, `lstat(gitDir)` reads the symlink's `uid` (the current user) instead of the target directory's `uid` (the other user), while git checks the target directory and refuses unless `safe.directory` explicitly trusts that worktree path.

Exact sequence: another user owns `/shared/repo/.git`, and the current user owns two worktrees `wt-allowed` (listed in `safe.directory`) and `wt-denied` (not listed in `safe.directory`), each with a `.git` file pointing `gitdir:` to a user-owned symlink `/tmp/link-to-git -> /shared/repo/.git`. First, `readConfig(wt-allowed)` runs `repositoryConfigStamp(wt-allowed)`: `lstat(gitDir)` sees the symlink's `uid` matching `process.geteuid()`, returns the stamp for `/shared/repo/.git/config`, runs git (which succeeds via `safe.directory`), and caches the snapshot. Next, `readConfig(wt-denied)` runs `repositoryConfigStamp(wt-denied)`: `lstat(gitDir)` again sees the symlink's `uid`, produces the same `GitConfigState.id`, hits `snapshots` (and `keptRemotes` in `GitHubCli.ts:589-600`), and returns `/shared/repo`'s config without invoking git, bypassing git's dubious-ownership refusal for `wt-denied`.

Proof: verified by test (`PROOF 1` in `/tmp/review-pr-2036-r2/verify.test.ts` against `makeGitConfigReader` with `fs.promises.stat`/`lstat` simulating another owner on the target `.git` directory and the mock git enforcing per-path `safe.directory`): `allowedUrl: "https://github.com/acme/foreign-repo.git"`, `wtDeniedAskedGit: false`, `deniedUrl: "https://github.com/acme/foreign-repo.git"`. Also verified against real `git rev-parse --git-dir`, which resolved the symlink to its target path, and traced against git's `read_gitfile_gently()` and `ensure_valid_ownership()` in `setup.c`.

Smallest fix: change `NodeFSP.lstat(gitDir)` at line 1111 to `NodeFSP.stat(gitDir)` (matching `NodeFSP.stat(cwd)` on line 1110), or require `gitFolder.isDirectory()` so symlinked `gitdir:` targets fall back to git.

## [low] apps/server/src/vcs/GitVcsDriverCore.ts:1082,1097,1100,1109 `repositoryConfigStamp` accepts four malformed `HEAD`, `.git`, and `commondir` forms that git rejects

Four narrow mismatches remain between `repositoryConfigStamp` and git's `setup.c`:

1. Line 1109 calls `NodeFSP.readFile(`${gitDir}/HEAD`, "utf8")`, which follows symlinks. Git's `validate_headref()` calls `lstat` on `HEAD` and rejects any symlink whose link target does not start with `"refs/"`, even when the target file contains `"ref: refs/heads/feat\n"`.
2. Line 1082 defines `GIT_HEAD = /^(?:ref:\s*refs\/|[0-9a-fA-F]{40})/u`. JavaScript `\s` matches `\v`, `\f`, and Unicode whitespace such as `\u00a0`, and `readFile` reads unbounded bytes, whereas git's `validate_headref()` only skips ASCII `[ \t\r\n]` within the first 255 bytes.
3. Lines 1097 and 1100 use `.trimEnd()` on the `.git` pointer and `commondir` file, stripping trailing spaces and tabs, whereas git's `read_gitfile_raw()` and `commondir` parser strip only trailing `\r` and `\n`.

Exact sequence: a healthy main checkout warms `snapshots` in `GitVcsDriverCore.ts:1261`. A linked worktree's `HEAD` is replaced with a symlink to a file outside `refs/` containing `"ref: refs/heads/feat\n"`, or its `HEAD` is written as `"ref:\vrefs/heads/feat\n"`, or its `.git` file or `commondir` file has a trailing space before `\n`. Running `git -C <worktree> config --get remote.origin.url` directly exits 128 (`fatal: not a git repository: (null)`), while `driver.readConfigValue(worktree, "remote.origin.url")` computes the same `GitConfigState.id` as the main checkout, hits the cache, and returns the main checkout's remote URL.

Proof: verified by real-git integration test (`PROOF 2` in `/tmp/review-pr-2036-r2/verify.test.ts` against `GitVcsDriver.layer` and real `git 2.54.0`): in all four cases (2a symlink `HEAD`, 2b `\v` in `HEAD`, 2c trailing space in `.git`, 2d trailing space in `commondir`), direct `git config --get` exited 128 while `driver.readConfigValue` returned `"https://github.com/acme/main-repo.git"`.

Smallest fix: `lstat` `${gitDir}/HEAD` and return `null` when it is a symlink; tighten `GIT_HEAD` to `/^(?:ref:[ \t\r\n]*refs\/|[0-9a-fA-F]{40})/u` tested against `head.slice(0, 255)`; and replace `.trimEnd()` at lines 1097 and 1100 with `.replace(/[\r\n]+$/u, "")`.

## [low] apps/server/src/vcs/GitVcsDriverCore.ts:1230 `outsideFiles` does not reject truncated `git config --list` output

Round 2 added `stdoutTruncated` rejection to `snapshots` at line 1270, but `outsideFiles` at line 1230 still checks only `system.exitCode > 1 || global.exitCode > 1 || list.exitCode !== 0`.

Exact sequence: if global or system config exceeds 16 MiB (`GIT_CONFIG_LIST_MAX_OUTPUT_BYTES`) when `outsideFiles` warms its 10-minute cache, `list.stdout` is truncated with `exitCode: 0` and `stdoutTruncated: true`, dropping later origin paths (such as extra system or global files discovered only via `--list`). While total config remains over 16 MiB, `snapshots` at line 1270 also rejects the truncated listing, so nothing stale is cached; only if the oversized file shrinks below 16 MiB within the 10-minute `outsideFiles` TTL can an omitted file stay unwatched (and if it contains entries, `gitConfigSnapshot` marks `complete = false` and falls back to git anyway).

Proof: verified by code trace of `apps/server/src/vcs/GitVcsDriverCore.ts:1220-1241` and `1270`.

Smallest fix: change line 1230 to `if (system.exitCode > 1 || global.exitCode > 1 || list.exitCode !== 0 || system.stdoutTruncated || global.stdoutTruncated || list.stdoutTruncated) return null;`.

## Checked and clean

- Existing focused PR tests: `apps/server/src/vcs/GitVcsDriverCore.repositoryFacts.test.ts` (6 tests) and `apps/server/src/sourceControl/GitHubCli.test.ts` (22 tests) all passed (28/28) on commit `e96ea1aa4beddc0e0cc39f3ead7dc16d82146d37`.
- Round 1 Finding 1 (folders of another user, symlinked `.git`, root with `SUDO_UID`, volumes with ignored ownership): verified `repositoryConfigStamp` checks `entry` (`lstat(dotGit)`), `folder` (`stat(cwd)`), and `gitFolder` against `process.geteuid()`, rejects symlinked `.git` (`entry.isDirectory()` and `entry.isFile()` are both false), and falls back to git without wrong refusal when `geteuid()` is `0` with `SUDO_UID` (root-owned repos pass both; `SUDO_UID`-owned repos fall back to git, which accepts them) or when a volume reports an owner different from `geteuid()` (falls back to git). Traced git's `is_path_owned_by_current_uid()` and `ensure_valid_ownership()` in `setup.c` and tested symlinked `.git` and `geteuid() === 0` against `makeGitConfigReader`.
- Round 1 Finding 2 (broken `HEAD` and valid `HEAD` variants): verified detached `HEAD`, unborn branches, SHA-256 repositories (`--object-format=sha256` unborn and 64-hex detached), reftable repositories (`--ref-format=reftable`), submodules, linked worktrees, and `HEAD` with extra spaces or tabs after `ref:` all cache and share snapshots properly while empty, corrupt, unreadable, and directory `HEAD` fall back to git.
- Round 1 Finding 3 (truncated `git config --list` in `snapshots`): verified `exitCode !== 0 || stdoutTruncated` at `GitVcsDriverCore.ts:1270` rejects truncated output (`makeGitConfigReader` returns `null`).
- Round 1 Finding 4 (runtime environment mutations in `apps/server/src`): grepped all non-test files in `apps/server/src` for `process.env` and `HostProcessEnvironment` assignments. Confirmed `fixPath()` in `apps/server/src/os-jank.ts:85-136` runs at `apps/server/src/server.ts:1512` before service layers are built, and no server code mutates `HOME`, `XDG_CONFIG_HOME`, or `GIT_CONFIG_*` on `process.env` after startup (`serverPath.ts` updates only `PATH`, and `processRunner.ts:302-308` adds `GIT_CONFIG_*` only to cloned child environments for `git` runs with a GitHub token, which `GitVcsDriverCore` does not use and which does not affect `git remote -v` or `gh-resolved`).
- Round 1 Finding 5 (outside files changing mid-read, and double `currentState` concurrency): verified `snapshots.lookup` recomputes `currentState(state.cwd)` after `git config --list` and rejects a mid-read symlink swap on a global config file so the old state is never poisoned. Traced `snapshots.lookup -> currentState -> outsideFiles` and `effect@4.0.1` `makeCachedUnsafe` (`effect/dist/internal/effect.js:1923-1965`) plus `gitProcesses` (`Semaphore.makeUnsafe(8)`): calls are strictly acyclic, no semaphore permit is held across `currentState` or `Cache.get`, and 10 concurrent callers deduplicated cleanly without looping, deadlocking, or hanging.
- Cache capacity bump (`64`) in both `GitVcsDriverCore.ts:118` and `GitHubCli.ts:590`.

## Not checked

- Windows (`win32`) execution paths beyond confirming the `if (platform === "win32") return null` guard at `GitVcsDriverCore.ts:1280`.
- Real multi-user `chown` / `sudo` execution or an actual macOS `MNT_IGNORE_OWNERSHIP` external mount (verified via git source trace, `geteuid` mocking, and `fs.promises` mocking).
- Full server test suite, repository-wide typecheck, lint, and live desktop CPU/process benchmarks.
