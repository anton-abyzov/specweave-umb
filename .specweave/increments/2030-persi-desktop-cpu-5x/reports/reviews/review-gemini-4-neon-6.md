<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=e250c67c70cebe8d076f659cfcae3a67e3d71b35 head=c3a093f0e5bbd7c5a97fe89789b6eb5907b14c76 at=2026-12-25T03:46:09.144Z -->
# Review: 2030-persi-desktop-cpu-5x PR #2036
Verdict: fix first · risk: high · 4 files · 5 findings (0 critical, 2 high, 2 medium, 1 low)
Reviewer context: new session (gemini-4-neon on Antigravity reviewing Claude Opus 5.6, commit `c3a093f0e5bbd7c5a97fe89789b6eb5907b14c76`, base `5be223488f44be0d34b866833ecb38dcf580ce37`)

## [high] apps/server/src/vcs/GitVcsDriverCore.ts:1086-1110,1265-1275 `safe.directory` and ownership checks are bypassed across worktrees and across `cwd`/`gitDir`/`commonDir`

`repositoryConfigFile` checks only `stat(dotGit).uid` (`owner: entry.uid`) and never checks the owner of `cwd` (the worktree top-level directory), `gitDir` (when `.git` is a `gitdir:` file), or `commonDir`. In addition, `GitConfigState.id` keys the shared `snapshots` cache (and `keptRemotes` in `apps/server/src/sourceControl/GitHubCli.ts:589-600`) on `[repository.owner, repository.stamp.id, ...]` without `cwd` and without verifying that the owner matches `process.geteuid()`.

Exact sequence: a repository at `/shared/repo` and its linked worktree `/shared/wt` are both owned by another user (`uid = B`), while only `/shared/repo` is allowed in `safe.directory`. First, `readConfigValue("/shared/repo", "remote.origin.url")` or `GitHubCli.resolveRepository({ cwd: "/shared/repo" })` runs git in `/shared/repo`, succeeds, and caches the snapshot under `(owner=B, commonDir/config stamp)`. Next, reading `/shared/wt` produces the identical `GitConfigState.id`, hits `snapshots` (and `keptRemotes`), and returns `/shared/repo`'s settings and GitHub remotes without invoking git, skipping git's `fatal: detected dubious ownership in repository at '/shared/wt'` refusal. The same bypass occurs when a linked worktree's `cwd` directory is owned by another user while its `.git` file is owned by the current user (matching the main checkout's `entry.uid`), or when a `.git` pointer file owned by the current user points to a `gitDir`/`commonDir` owned by another user.

Proof: verified by test (`PROOF 2` in `/tmp/review-pr-2036/verify.test.ts` running `makeGitConfigReader` against a real repo and linked worktree where the mock git enforces per-path `safe.directory`, allowing `repo` and refusing `wt` with exit 128 dubious ownership: `wtWasAsked: false`, `wtUrl: "https://github.com/acme/secret.git"`) and by code trace of `GitVcsDriverCore.ts:1086-1110,1265-1275` and `GitHubCli.ts:589-600,619-623`.

Smallest fix: in `repositoryConfigFile`, read `const uid = process.geteuid?.()`, `stat` `cwd`, `dotGit`, `gitDir` (when different from `dotGit`), and `commonDir` (when different from `gitDir`), and return `null` whenever `uid === undefined` or any of those entries has a `uid` different from `uid` (dropping `repository.owner` from `GitConfigState.id`). Any checkout owned by another user then always goes directly through git so `safe.directory` is enforced per path.

## [high] apps/server/src/vcs/GitVcsDriverCore.ts:1102-1109 worktrees git refuses for an invalid, unreadable, or directory `HEAD` hit a sibling's cache

`repositoryConfigFile` checks only `NodeFSP.stat(\`${gitDir}/HEAD\`)` and `head.size === 0`. `stat` succeeds on a non-empty corrupt `HEAD` (such as `"corrupt\n"`), on a `chmod 000` unreadable `HEAD` (stat requires execute permission on the parent directory, not read permission on the file), and on a directory named `HEAD` (`size > 0` on APFS).

Exact sequence: the main checkout (or any healthy worktree) warms `snapshots` in `GitVcsDriverCore.ts:1237` and `keptRemotes` in `GitHubCli.ts:589`. A linked worktree's `${gitDir}/HEAD` is corrupted to `"corrupt\n"`, made unreadable with `chmod 000`, or replaced with a directory. Directly running `git -C <worktree> config --get remote.origin.url` or `git -C <worktree> remote -v` exits 128 (`fatal: not a git repository: (null)`). Calling `driver.readConfigValue(worktree, "remote.origin.url")` or `gh.getDefaultBranch({ cwd: worktree })` runs `repositoryConfigFile(worktree)`, sees `head.size > 0`, computes the same `GitConfigState.id` as the main checkout, hits both caches, and returns `"https://github.com/acme/web.git"` and `"main"` instead of `null` and a repository-resolution failure.

Proof: verified by real-git integration test (`PROOF 1` in `/tmp/review-pr-2036/verify.test.ts` against `GitVcsDriver.layer` and `GitHubCli.make`): in all three cases (`"corrupt\n"`, `chmod 000`, and directory `HEAD`), `git config --get` exited 128 while `driver.readConfigValue` returned `"https://github.com/acme/web.git"` and `gh.getDefaultBranch` succeeded with `"main"`.

Smallest fix: replace `NodeFSP.stat(\`${gitDir}/HEAD\`)` with `NodeFSP.readFile(\`${gitDir}/HEAD\`, "utf8")` (which rejects directories with `EISDIR` and unreadable files with `EACCES`), and return `null` unless the trimmed content matches git's `validate_headref` rule (`/^ref: /u` or `/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/iu`).

## [medium] apps/server/src/vcs/GitVcsDriverCore.ts:1224,1244-1246 truncated `git config --list` output is cached as a complete snapshot

`makeGitConfigReader` sets `maxOutputBytes: GIT_CONFIG_LIST_MAX_OUTPUT_BYTES` (16 MiB, line 1211), and `executeRaw` (lines 1409-1415) returns `exitCode: 0` with `stdoutTruncated: true` when stdout exceeds that cap. Neither `outsideFiles` (line 1224) nor `snapshots` (lines 1244-1246) checks `stdoutTruncated`.

Exact sequence: a repository whose combined `git config --list` output exceeds 16 MiB returns `exitCode: 0` and `stdoutTruncated: true` with a truncated prefix. `gitConfigSnapshot` parses that prefix, drops every setting after the cut-off (including later overrides of multi-valued keys, `include.path`/`includeIf.*.path` directives, and `worktree` entries emitted after `local`), and returns `{ complete: true }`. Subsequent `readConfigValue` calls return `null` (or stale pre-override values) for all truncated keys instead of falling back to `git config --get`.

Proof: verified by test (`PROOF 3` in `/tmp/review-pr-2036/verify.test.ts` against `makeGitConfigReader`): when `execute` returns `exitCode: 0` and `stdoutTruncated: true` with `remote.origin.url` omitted, `readConfig(repo)` returns a non-null snapshot with `complete: true` and `values.get("remote.origin.url") === undefined`.

Smallest fix: require `!list.stdoutTruncated` at line 1244 (returning `Effect.succeed(null)` when truncated) and reject truncated output in `outsideFiles` at line 1224 (`system.stdoutTruncated || global.stdoutTruncated || list.stdoutTruncated`).

## [medium] apps/server/src/vcs/GitVcsDriverCore.ts:1214-1235,1258-1275 runtime changes to `GIT_CONFIG_*`, `HOME`, or `XDG_CONFIG_HOME` in `process.env` return stale values

`outsideFiles` caches the resolved global and system config paths for 10 minutes with no environment key, and `GitConfigState.id` omits `HOME`, `XDG_CONFIG_HOME`, `GIT_CONFIG_GLOBAL`, `GIT_CONFIG_SYSTEM`, `GIT_CONFIG_NOSYSTEM`, `GIT_CONFIG_PARAMETERS`, and `GIT_CONFIG_COUNT`/`GIT_CONFIG_KEY_*`/`GIT_CONFIG_VALUE_*`.

Exact sequence: a long-lived `GitVcsDriverCore` or `GitHubCli` instance warms its cache while `process.env.GIT_CONFIG_GLOBAL` points to `cfg1` (`custom.envtest = one`). Later, `process.env.GIT_CONFIG_GLOBAL` is changed to `cfg2` (`custom.envtest = two`, settled). Direct `git config --get custom.envtest` returns `"two"`, while `driver.readConfigValue(repo, "custom.envtest")` continues returning `"one"` for up to 30 seconds because `GitConfigState.id` is unchanged, and `outsideFiles` continues watching `cfg1` instead of `cfg2` for up to 10 minutes.

Proof: verified by real-git test (`PROOF 5` in `/tmp/review-pr-2036/verify.test.ts` against `GitVcsDriver.layer`): `v1: "one"`, `gitDirect: "two"`, `v2: "one"`.

Smallest fix: compute a short fingerprint of the git-config environment variables in `process.env` (`HOME`, `XDG_CONFIG_HOME`, `GIT_CONFIG_GLOBAL`, `GIT_CONFIG_SYSTEM`, `GIT_CONFIG_NOSYSTEM`, `GIT_CONFIG_PARAMETERS`, `GIT_CONFIG_COUNT`, and indexed `GIT_CONFIG_KEY_*`/`GIT_CONFIG_VALUE_*`) and include it in both `GitConfigState.id` and the `outsideFiles` cache key.

## [low] apps/server/src/vcs/GitVcsDriverCore.ts:1181-1182 `gitConfigSnapshot` re-verifies only `repositoryFile`, not `outsideFiles`, after `git config --list`

`gitConfigSnapshot` re-stats `repositoryFile` after `git config --list` returns to guard against caching newer file contents under an older `GitConfigState.id`, but it does not re-stat `outsideFiles`.

Exact sequence: before `git config --list` runs, `makeGitConfigReader` stamps `~/.gitconfig` (a symlink to settled `cfgA`, `custom.val = fromA`) and builds `state(cfgA)`. While `git config --list` is running, the symlink is repointed to settled `cfgB` (`custom.val = fromB`), so git reads `fromB` while `.git/config` stays unchanged. `gitConfigSnapshot` re-checks only `.git/config` and caches `fromB` under `state(cfgA)`. When the symlink is repointed back to `cfgA` within 30 seconds, subsequent reads compute `state(cfgA)`, hit the poisoned entry, and return `"fromB"`.

Proof: verified by test (`PROOF 5` in `/tmp/review-pr-2036/verify.test.ts` against `makeGitConfigReader`: `firstVal: "fromB"`, `secondVal: "fromB"` after restoring the symlink to `cfgA`).

Smallest fix: store the expected `outsideFiles` stamps on `GitConfigState` (or pass them to `gitConfigSnapshot`) and re-stat them alongside `repositoryFile`, returning `null` if any stamp changed during the lookup.

## Checked and clean

- Existing focused PR tests: `apps/server/src/sourceControl/GitHubCli.test.ts` (22 tests) and `apps/server/src/vcs/GitVcsDriverCore.repositoryFacts.test.ts` (6 tests) all passed (28/28).
- Config changes on local `.git/config` and global config: verified with real git and real clock that write-then-read in the same request, two same-size writes within one second, `rename()` over `.git/config`, symlink repointing on `.git/config`, and deleting and re-initializing a repository at the same path all return the updated value immediately (2-second `GIT_CONFIG_SETTLED_MS` settling guard works on APFS and coarse clocks).
- Key/value parity with `git config --get`: tested 48 key/value combinations (multi-valued keys, empty values, whitespace values, valueless boolean keys, multiline values, CRLF values, uppercase section/variable names, case-sensitive subsections, dotted subsections, empty subsections, digit-leading section names, escaped/quoted subsections, legacy `[Legacy.Sub]` syntax) with 0 mismatches.
- `include` and `includeIf` (local and global): verified local `include`/`includeIf` returns `null` (falling back to git), global `includeIf` sets `complete = false` so non-local keys fall back to git and live edits to included files are immediately observed, and `git config --list` still emits non-matching `includeIf.*.path` lines.
- `extensions.worktreeConfig`: verified `fileStamp(`${gitDir}/config.worktree`)` bypasses the cache for any worktree with its own config file while other worktrees continue sharing the common config.
- `url.<base>.insteadOf` and `pushInsteadOf`: verified `GitHubCli.resolveRepository` runs `git remote -v` through `keptRemotes`, applies `insteadOf`, and invalidates immediately when the global config defining `insteadOf` changes.
- Special repository layouts: verified bare repositories fall back to git, submodules with relative `gitdir:` pointers work (including behind a symlink via unnormalized `resolveFrom`), symlinked repository roots work, and broken child `.git` folders inside a parent repository do not leak parent settings via `GIT_CEILING_DIRECTORIES`.
- Concurrency, interruption, and bounds: inspected `effect@4.0.1` `Cache.js` and `makeCachedUnsafe` and ran concurrent-caller and interruption tests; concurrent misses deduplicate to one `git config --list`, interrupting the first caller does not break a waiting second caller, interrupting the sole waiting caller removes the entry and lets the next caller run cleanly, all git calls carry a 5-second timeout, no locks are held across `readGitConfig`, and caches are bounded (`capacity: 16`, 30-second TTL).

## Not checked

- Windows (`win32`) code paths beyond verifying `if (platform === "win32") return null` at `GitVcsDriverCore.ts:1255`.
- Real multi-user `chown` / `sudo` execution on macOS (tested `safe.directory` refusal with a simulated git executor and code trace rather than running as root).
- Full server test suite, repository-wide typecheck, lint, and live desktop CPU/process benchmarks.

Nits: `apps/server/src/sourceControl/GitHubCli.ts:587` creates a second independent `makeGitConfigReader` instance instead of sharing the driver's reader (doubling `outsideFiles` and `git config --list` calls per repository), and `capacity: 16` (`GitVcsDriverCore.ts:118`, `GitHubCli.ts:590`) will thrash when a sweep polls more than 16 distinct repositories.
