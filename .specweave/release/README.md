# Releasing from the umbrella

One entrypoint covers every product: `scripts/release/release.sh`. It reads `.specweave/release/manifest.json` (repos, tracks, commands, verify checks, policy, known-noise checks) and calls each repo's own one-command release script. The manifest holds paths and env var names only; this repository is public.

## Commands

| Step | Command | Notes |
|---|---|---|
| Audit | `bash scripts/release/release.sh status` | Read-only, about 10 s. Per repo: local branch, behind/ahead, dirty files, open PRs (red ones), latest default-branch CI per workflow, latest tag, unreleased commits, version on the default branch, npm latest, merged worktrees. Per track: live checks against the expected version (`fleet_connect` checks get 15 s each here, `RELEASE_CONNECT_QUICK_TIMEOUT`). JSON on stdout, table on stderr. `--fetch` refreshes local refs first; without it the `drift` rows read the local refs and say so; `--run` shows the current release run. |
| Ship | `bash scripts/release/release.sh ship <track\|vskill\|all> [--dry-run] [--plan] [-- args]` | Runs the track script, then `verify`, then `cleanup --apply` for that track only. `all` runs one pipeline per repo in parallel. Tracks of one repo run in order; after a failure the rest are skipped, except a track marked `"after_failure": "run"` (vskill-desktop), and the run still exits 1. `--plan` prints what would run and touches nothing. `--dry-run` passes the track's dry-run flag and refuses a script that has no such option (an older script would take it as an argument and run for real). Exit 2 means shipped but verify is still pending: run `verify`, then `cleanup --apply`. |
| Verify | `bash scripts/release/release.sh verify <track\|all> [--version X]` | Deterministic: npm dist-tag, GitHub release and assets, URLs, updater manifest, Workers deployments, fleet versions, desktop apps, default-branch CI (info only), and `tag_drift` (vskill-desktop fails as stale when `origin/main` has commits under `src-tauri/`, `src/` (tests and fixtures excluded), `package.json`, `package-lock.json` or `scripts/desktop/` after the `desktop-v*` tag; it prints the count and the tag, and `status` repeats it on a `drift` line). When it cannot fetch GitHub it counts on the local refs: commits found there still fail, none found is pending. Right after a ship it counts up to `origin/main` as it was when the release script started, so a PR merged during the build does not fail that release; the detail names such commits and a later `verify` fails on them. The studio track's `M1 service` and `M3 service` checks (kind `fleet_connect`) read each worker over SpecWithCode Connect with M4's installed CLI (`specweave-studio fleet update <machine> --status --connect-only --json`), not the SSH tunnels on 18319/28319: they pass when the reply attests `transport: connect` and the released version is installed and served, are pending while that version is downloading or installing, and fail when the worker cannot be reached over Connect. The studio track's `M4 app`, `M1 app` and `M3 app` checks (kind `desktop_app`) read `/Applications/SpecWithCode.app` on M4 and, over the pinned fleet ssh, on M1 and M3: each fails unless that app is the released version, passes `codesign --verify --deep --strict`, carries and satisfies the designated requirement in the track's `desktop_app.requirement` (the release team's Developer ID signature; an ad hoc or other team's build of the same version fails) and is accepted by Gatekeeper (`spctl -a -t exec`), and it fails when the Mac cannot be reached. The studio release's fleet-workers stage updates the M1 and M3 apps after their services; `python3 -B scripts/studio-fleet/fleet_rollout.py --version X.Y.Z --only workers` in the studio checkout retries them. The studio track also checks what a visitor downloads: `latest download link` (kind `download_latest`) follows `releases/latest/download/SpecWithCode-arm64.dmg` without downloading it and fails when GitHub serves a release older than the one just shipped or the Latest release has no such file; `website Mac button` (kind `site_latest_link`) fails when `/` or `/download/` on persi.dev links the Mac installer (`SpecWeave site Mac button` checks `/` on spec-weave.com the same way) to one fixed release instead of that latest link; `website pages rebuilt` (kind `site_release`, info only) compares the version the pages state and the Windows and Linux links with the release, and is pending for `grace_minutes` (30) after the Mac publish and `desktop_grace_minutes` (90) after the Windows and Linux installers are attached, then fails. The pages also read the newest release in the visitor's browser, so a late rebuild shows old text only to visitors whose browser cannot reach GitHub's API. Exit 0 pass, 1 fail, 2 pending. Start an agent only when this fails. |
| Cleanup | `bash scripts/release/release.sh cleanup <track> [--apply]` | Refuses unless verify passes. Removes only clean worktrees, idle for `cleanup.min_idle_minutes` (30), whose branch has no commits outside `origin/<default>` or whose PR merged at the exact tip. Any git error keeps the worktree. Never touches `studio-rel-*`, `studio-release-*`, `relperf-*` or the other protected patterns. Keeps any worktree an open SpecWithCode thread uses, a project root, or a running agent session's folder, and any branch a thread records. It reads them with `specweave-studio db query --base-dir <home>` for each SpecWithCode home that has a database (`specweave-studio worktree owners --json` only adds folders), and reads them again just before each removal. If a read fails, it keeps everything under `~/.specwithcode/worktrees`, `~/.specwithcode/scratch`, `~/.specwithcode/*/worktrees` and `~/.specwithcode/*/scratch`, and every branch. It does the same for a home it could not read. Branches are deleted only with `git branch -d`. Without `--apply` it only lists. |
| Timing | `bash scripts/release/release.sh timing` | `timing.py check`: flags steps slower than 1.5x their baseline median and more than 60 s slower, and caches that missed on the last 3 runs. |

Release vskill with `bash scripts/release/release.sh ship vskill`, not `ship vskill-npm` alone: it ships npm, then the desktop app (`vskill-desktop`) from the same `main`. The desktop build compiles its sidecar from source and does not use the npm package, so it runs even when npm fails. Shipping only npm left the desktop app at 1.0.67 through npm 1.2.12 to 1.2.15; the `desktop drift` check now fails verify when that happens. Use a single vskill track only to retry the one that failed.

After each vskill npm release, set `FLEET_VSKILL_VERSION` in `repositories/anton-abyzov/specwithcode/apps/server/src/fleet/fleetSkills.ts` to the new version in an app PR. Fleet installs run that version, through `npx` when the installed vskill is older.

Tracks and their scripts (each script supports `--dry-run`):

| Track | Repo | Release command |
|---|---|---|
| specweave | anton-abyzov/specweave (develop) | `bash scripts/release/release.sh <patch\|minor\|major\|x.y.z>` |
| vskill-npm | anton-abyzov/vskill | `bash scripts/release/release-npm.sh [<v>]` |
| vskill-desktop | anton-abyzov/vskill | `bash scripts/release/release-desktop.sh [<v>]`: tag `desktop-v<next>` on green main, no bump PR |
| platform | anton-abyzov/vskill-platform (private) | `bash scripts/release.sh [--sha X] [--migrate\|--no-migrate]` |
| studio | anton-abyzov/persi | Nothing after a merge: `main` is released by itself every 6 hours. `bash scripts/release/request-release.sh --by "<who asks>"` only prints the next window. For an urgent fix, `bash scripts/release/request-release.sh --by "<who asks>" --urgent "<reason>" [--wait]` (from the umbrella: `release.sh ship studio -- --by "<who asks>" --urgent "<reason>" --wait`) asks Release macOS for a release now; the workflow picks the version and ends green when main is already released. Never pass or compute a version; continue a failed one with `gh workflow run release-macos.yml -R anton-abyzov/persi -f version=X.Y.Z -f resume=true` |

## Policy

Merge green PRs, release, deploy, verify and remove fully merged worktrees without asking. Still ask before discarding work that exists nowhere else, and for the manual gates: data migrations (platform `--migrate`), auth changes, payment flows, new UI that needs acceptance. Known-noise checks (`claude-review`, `E2E Live (nightly)`) never block a merge. SpecWithCode fleet: M4 first and wait for its installedVersion, then M1 and M3 together; when the release runs on M4, its install request is queued in normal mode and not waited on.

SpecWithCode has one channel, Stable (owner, November 30, 2026; increment 1574). There is no early-access track. Releases are batched (owner, December 5, 2026; increment 1673): `main` is released four times a day, at 05:07, 11:07, 17:07 and 23:07 UTC (midnight, 6 AM, noon and 6 PM Eastern standard time), when it has unreleased commits, so work merged between two windows goes out in one release. Do not request a release after a merge. `request-release.sh --urgent "<reason>"` releases in between, only for a broken install or update, data loss, a security fix, a crash or a blocker for people using the app, or when the owner asks for it now. GitHub bills nothing for a release (public repository, own Mac for the macOS build); the cadence saves the release Mac's time and update prompts. Release macOS publishes the build as a prerelease while the Windows and Linux files are still building. As soon as all four update manifests are attached, the Release train promotes it to Latest, with no soak and no hotfix label. Never flip Latest by hand. `release_train.py hold` stops a build only before it is promoted; after that, the fix is a newer release. Busy machines are never forced to update.

SpecWithCode ships macOS first. `release.sh` publishes the macOS app and the fleet assets, rolls out M4, the desktop app, M1 and M3, and merges. Its last stage, `fleet-linux`, then updates the Linux workers (ministorm) with `specweave-studio update <version> --yes` over SSH, best effort: a worker running agent turns is skipped, and a skip or failure only warns and never fails the release. Retry with `python3 -B scripts/studio-fleet/linux_rollout.py --version X.Y.Z` in the studio checkout. The Windows and Linux desktop apps come last, from `release-windows-linux.yml`: `release.sh` dispatches it once per release right after publish-public, and a daily 07:23 UTC catch-up builds the newest release still without them. The workflow's own on-publish trigger (`RELEASE_WINDOWS_LINUX_ON_PUBLISH`) stays off.

## Waiting without blocking

Never hold a tool call open longer than 540 s, and never wait on a condition that ignores error output. Use `scripts/release/ci-wait.sh`:

```bash
bash scripts/release/ci-wait.sh pr vskill-platform 131            # PR checks; known noise ignored
bash scripts/release/ci-wait.sh run anton-abyzov/vskill 38918885879
bash scripts/release/ci-wait.sh tag vskill desktop-v1.0.66 desktop-release.yml
bash scripts/release/ci-wait.sh npm vskill 1.2.9
bash scripts/release/ci-wait.sh url https://verified-skill.com/desktop/latest.json '"1.0.66"' --header 'x-manifest-source: r2'
bash scripts/release/ci-wait.sh log tail.log --ok 'queue-health] batch' --ok-count 8 --fail 'socket has been closed|unhandled rejection'
```

Exit 0 is success, 1 is failure (the failing jobs and the last 80 log lines are printed), 2 is still pending: call it again. The default budget is 540 s (`--budget` changes it). GitHub polls send `If-None-Match`, so unchanged answers cost no rate limit. Finished runs are added to the timing log.

For long waits, start the command in the background and watch its output instead of blocking:

1. Run `ci-wait.sh ...` (or `release.sh ship ...`) with `run_in_background`, writing to a log file.
2. Arm a Monitor on that log (and, for a multi-track run, on `.specweave/state/release-run.json`) with an until-condition on the `ci-wait:` result line or an exit code.
3. When a workflow orchestrates the tracks, the parent arms one Monitor right after launching it. It tails the workflow's `journal.jsonl` plus `.specweave/state/release-run.json`. On each result line, or every 10 minutes, it posts one status line per track: phase, what it waits on (run or PR URL), and the ETA from the `timing.py` baseline.

## Timing records and CI lint

`.specweave/metrics/release-timings.jsonl` holds one JSON record per run, job, step, cache result, local suite or release phase.

```bash
python3 scripts/release/timing.py ingest --gh anton-abyzov/vskill 38918885879 --cache-log
python3 scripts/release/timing.py record --repo anton-abyzov/persi --step "server suite" --seconds 1385 --kind suite
python3 scripts/release/timing.py check                      # exit 2 when something regressed
python3 scripts/release/timing.py scan-ci repositories/anton-abyzov/*   # workflow lint
python3 scripts/release/timing.py --self-test
bash scripts/release/release-self-test.sh                     # cleanup rules and desktop_app checks, offline
```

`scan-ci` rules: job without `timeout-minutes`; push/pull_request workflow without `concurrency`; push trigger with no filter, or without the paths filter its pull_request trigger has; dependency installs or Rust builds without a cache; `rust-cache` that is never saved on the default branch under its key; `|| true` after a gating command; `continue-on-error`; third-party actions not pinned to a SHA; vitest without `--maxWorkers` on a 2-vCPU private-repo runner; with `--history`, continue-on-error checks red on most recent PRs. It exits 1 when an error-level rule fires (`--fail-on none|warn|error`).
