# Rename the app repository to anton-abyzov/persi

## Problem

The product is Persi, but its public repository and Releases page still say `anton-abyzov/specwithcode`. The owner, December 16, 2026: "Go ahead and apply all those changes, like rename the repository and do adjustments for those automatic update releases. Do everything right now in parallel." This replaces the December 24 date in the 1740 runbook.

A bare rename today would stop our own releases: `release-train.yml`, `release-daily.yml` and `release-npm.yml` run only when `github.repository` is the old name, the Windows and Linux build writes the old name into its update feed, and the npm package names the old repository as its source, which npm checks against the publishing run.

## Scope

In: workflows, release scripts and npm metadata that work under both names; the GitHub rename; references moved to the new name; checks of old download links, old clients, the next release and npm publishing.

Out: the npm package name, bundle ids, app id, signing identity, `~/.specwithcode`, local folder names, history and old release notes, `README` wording beyond links.

Owners: M5 thread (this increment's lead): workflows, scripts, npm, links, cutover. m4 thread "Persi desktop updater compatibility": `apps/desktop/src/updates/**`, its tests and the old-client evidence (T-02 only).

## Acceptance Criteria

- [ ] AC-01: Release, train, daily, npm, stats and Windows/Linux workflows run and target the running repository under both names, with the gates for other repositories (forks) unchanged.
- [ ] AC-02: Installs from before the rename-aware updater (older than 1.1.67) and current ones find, download and verify the Latest release through either name on macOS, Windows and Linux.
- [ ] AC-03: `anton-abyzov/persi` serves the same repository (id 1434606433) with its stars, issues, pull requests and releases; old web, API, git and download URLs end in 200 through GitHub's redirect.
- [ ] AC-04: The npm package built by a run names the repository that run is in, and npm accepts a publish from `anton-abyzov/persi`.
- [ ] AC-05: Links, install commands and defaults the product ships or prints use `anton-abyzov/persi`.
- [ ] AC-06: The first scheduled release after the rename publishes macOS, Windows, Linux and npm from `anton-abyzov/persi` with no manual step.

## Approach

1. PR A, merged before the rename: guards accept both names, feed and npm metadata follow `GITHUB_REPOSITORY`, release scripts take the running repository when it is one of the two names. No behaviour change under the old name.
2. Wait for any running release to finish, confirm the old-client evidence from m4, then rename with `PATCH /repos/...`. Never rename during a release.
3. npm trusted publisher moves to the new name (npmjs.com, owner's sign-in). Until then only the npm step fails; `release_train.py npm-next` publishes the missed version later.
4. PR B, after the rename: literal defaults and links move to `anton-abyzov/persi`. Both names stay accepted.

Rollback: rename back with the same call; the redirect then works in the other direction. Nothing may ever take the old name.

Rejected: waiting until December 24 (owner); a new repository with a mirror (loses stars, issues and redirects).

## Decisions

### Asked
- D-01 Rename now → yes (owner, December 16, 2026).
### Defaulted (change any before sw-do)
- D-02 Local folder `repositories/anton-abyzov/specwithcode` keeps its name; worktrees and thread bindings depend on it.
- D-03 Both names stay accepted in guards for good; rollback stays possible.
### Open
- npm trusted publisher change: asked through a decision card.

## Tasks

### T-01 Dual-name workflows, release scripts and npm metadata
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/.github/workflows, repositories/anton-abyzov/specwithcode/scripts/release, repositories/anton-abyzov/specwithcode/scripts/release-windows-linux.ts, repositories/anton-abyzov/specwithcode/scripts/release-windows-linux.test.ts, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/npm-package.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-brand-audit.mjs | Test: cd repositories/anton-abyzov/specwithcode && bash scripts/release/release-self-test.sh

### T-02 Old-client and updater compatibility evidence
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/updates, .specweave/increments/1898-persi-repository-rename/reports/old-clients.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/updates

### T-03 Rename and verify redirects
- AC: AC-03 | Files: .specweave/increments/1898-persi-repository-rename/reports/cutover.md | Test: test "$(gh api repos/anton-abyzov/persi --jq .id)" = 1434606433

### T-04 Move defaults and links to the new name
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/cliRelease.ts, repositories/anton-abyzov/specwithcode/apps/server, repositories/anton-abyzov/specwithcode/apps/web, repositories/anton-abyzov/specwithcode/apps/marketing, repositories/anton-abyzov/specwithcode/docs, repositories/anton-abyzov/specwithcode/scripts/install.sh, repositories/anton-abyzov/specwithcode/scripts/install.ps1, repositories/anton-abyzov/specwithcode/scripts/studio-fleet, .specweave/release/manifest.json | Test: cd repositories/anton-abyzov/specwithcode && node scripts/studio-brand-audit.mjs

### T-05 npm publishing and the first release under the new name
- AC: AC-04, AC-06 | Files: .specweave/increments/1898-persi-repository-rename/reports/first-release.md | Test: npm view specwithcode repository.url shows anton-abyzov/persi
