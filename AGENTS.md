# specweave umbrella

Work is planned as SpecWeave increments in `.specweave/increments/NNNN-slug/` (`spec.md`, `ledger.jsonl`). A feature or a change across several files gets an increment; research, a review, a release, an ops step or a small fix does not. `specweave pickup` prints the next task; the sw-* skills carry the loop (plan, do, review, done, handoff).

## Rules

- Nested repos live under `repositories/anton-abyzov/<repo>/`. Commit inside the nested repo, then the umbrella. Task `Files` are written from the umbrella root (`repositories/anton-abyzov/specwithcode/apps/server/...`).
- The app has one repository and one checkout: `repositories/anton-abyzov/specwithcode`. `specwithcode-dev` is retired; never recreate it.
- Nothing new goes directly in `~/Projects/github`. Scratch and logs: `~/.specwithcode/m4/scratch/<date>-<task>/`. Evidence: the increment's `reports/`, else `~/.specwithcode/m4/evidence/<topic>/`. Old evidence: `/Volumes/SanDisk APFS/Archive/specwithcode/`.
- A scratch copy of a repository is yours to remove once its PR merges or closes. Before removing any folder, run `specweave-studio worktree owners --base-dir <home> --path <folder>` for every Persi home on this Mac (`~/.specwithcode`, `~/.specwithcode/<id>` and each `accounts/<id>` under them) and remove it only when every one exits 1 (0 means in use, 2 means unknown). Never symlink another checkout's `node_modules`.
- Usage readings never stop work here: no handoff at any threshold (owner's rule, October 10, 2026).
- Merge green PRs, release, deploy and verify without asking. Ask before discarding work that exists nowhere else, and for data migrations, auth changes and payment flows. `claude-review` and `E2E Live (nightly)` never block.
- Never delete or shut down a cloud project, account, billing account, domain or OAuth app (Google Cloud, Cloudflare, Hetzner, Apple, Clerk and the like) without the owner's approval through `ask_user`, even one you created minutes ago and even when it can be restored. Leave it, name it in your report and let the owner decide: the provider emails the owner a deletion warning either way.
- Releases: `bash scripts/release/release.sh status|ship|verify|cleanup <track>`; runbook `.specweave/release/README.md`. The app releases `main` by itself every 6 hours (05:07, 11:07, 17:07, 23:07 UTC): do not request an app release after a merge. Only an urgent fix: `bash scripts/release/request-release.sh --by "<thread>" --urgent "<reason>"` in the app repository; never pick or dispatch a version.
- Umbrella `main` behind origin (the pre-commit guard refuses the commit): run `bash scripts/umb-sync-main.sh --push`, which keeps everyone's uncommitted files, then commit again; install the hooks (pre-commit, post-merge, post-rewrite) with `--install-hook`.
- Increment numbers: create an increment only with `specweave create-increment`; never mkdir, copy or `git mv` an increment folder. Run `bash scripts/umb-sync-main.sh` (or `git fetch`) first, and commit and push the new folder in the same turn. Renumber only with `specweave renumber` (duplicates: `specweave renumber --fix-duplicates --local-losers`); never pick a number by hand. Never delete or force-update anything under `refs/specweave/`.
- Never run `gh auth switch`: gh's active account is machine-wide, and Copilot instances without their own sign-in run as it. For another login use it per command: `GH_TOKEN="$(gh auth token --user <login>)" gh ...`.
- Waits: never hold a call on CI or a registry for more than 540s; use `bash scripts/release/ci-wait.sh` (exit 2 means call again).
- SpecWithCode is an independent product: never market it as a fork, keep third-party notices and existing license grants, add no project-wide license grant.
- Files stay under 1,500 lines. Use Node 22 and SpecWeave 3.2.8 or newer.

## Commands

| Action | Command |
|---|---|
| Build | `npm --prefix repositories/anton-abyzov/specweave run build && npm --prefix repositories/anton-abyzov/vskill run build && npm --prefix repositories/anton-abyzov/vskill-platform run build` |
| Test | `npm --prefix repositories/anton-abyzov/specweave run test:unit:fast && npm --prefix repositories/anton-abyzov/vskill test && npm --prefix repositories/anton-abyzov/vskill-platform test` |
| Lint | `npm --prefix repositories/anton-abyzov/specweave run lint:skills && npm --prefix repositories/anton-abyzov/specweave run lint:docs-refs && npm --prefix repositories/anton-abyzov/vskill run lint:skills-spec` |
| AnyModel.dev local preview | `ONNXRUNTIME_NODE_INSTALL=skip npm --prefix apps/anymodel-dev ci && npm --prefix apps/anymodel-dev run dev` |
| AnyModel.dev offline tests | In the verification copy, `persi checks run -- npm --prefix apps/anymodel-dev test`. See the [app guide](apps/anymodel-dev/README.md#reproducible-checks) for setup and browser evidence. |
| Fleet checkout safety | `python3 scripts/fleet-project-sync.py --self-test` |
| Handoff verifier | `python3 -m unittest discover -s tests -p test_handoff_evidence.py` |
| Release tooling | `python3 scripts/release/timing.py --self-test && bash scripts/release/release-self-test.sh` |

The platform has no ESLint command; never claim a clean platform lint run.
