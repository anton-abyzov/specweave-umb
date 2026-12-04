# Growth launch kit to 1,000 GitHub stars: one-line install, Discord, compare pages, founder essay, launch drafts and repo hygiene

## Problem

`anton-abyzov/specwithcode` has 29 stars on December 4, 2026. The growth research (`.specweave/reports/threads/2026-12-04-specwithcode-growth-benchmarks-policy-bbe054-85d538.md`) found that visitors star at about 16% (22 stars from 134 unique visitors, November 17 to 30) but few developers arrive, and those who do meet more friction than on comparable tools:

- Trying the desktop app means finding and opening a DMG. The existing `install.sh` one-liner installs the background server, not the app, and its URL is 90 characters long.
- There is no community hub: no Discord server is linked anywhere.
- The site has no comparison page for the products people search for next to it (T3 Code, Orca, bb, Claude Code desktop, the Codex app).
- The launch posts for the December 6 window exist only as the December 1 drafts of increment 1592; there is no founder essay and no Product Hunt schedule.
- No open issue carries the `good first issue` label that `CONTRIBUTING.md` points newcomers to.

The owner approved starting all of it on December 4, 2026, with each public post approved individually.

## Scope

In: a short one-line command that installs and opens the desktop app on an Apple silicon Mac; a prepared Discord server structure and the one owner step it needs; five comparison pages on the site, every competitor claim sourced and dated; a founder essay draft; an updated Show HN fact sheet, Reddit and Product Hunt drafts and a schedule; good-first-issues; a check of topics, description and social preview.

Out: `README.md` of the app (owned by the README redesign thread, which gets the final install line); speed numbers (increment 1619 has not reported; pages carry none until it does); publishing any post; a rename; pruning branches; paid promotion.

## Acceptance Criteria

- [ ] AC-01: `curl -fsSL https://specwithcode.com/install.sh | bash` on an Apple silicon Mac downloads `SpecWithCode-arm64.dmg` from the latest release, checks it against the release's `SHA256SUMS` and the Developer ID team, and opens the app so its own install step moves it to Applications; on a Mac that already has the app it opens that copy and changes nothing; on an Intel Mac it stops with "Apple silicon only"; on Linux it runs the release's server installer. `--dry-run` prints the plan and changes nothing.
- [ ] AC-02: The script has a test that runs in the site's test command and covers the dry run on each platform branch, a checksum mismatch and the already-installed case.
- [ ] AC-03: `specwithcode.com/compare/<name>` serves a page for T3 Code, Orca, bb, Claude Code desktop and the Codex app. Each carries a "Last verified" date, a source link per competitor claim, where the other product is the better pick, and no speed claim, origin wording, "only", or savings claim.
- [ ] AC-04: `reports/discord-server.md` holds the server structure (categories, channels, roles, rules, welcome text, onboarding) and the exact owner step; the invite is linked nowhere until the owner has seen it.
- [ ] AC-05: `reports/founder-essay.md` is a complete draft whose numbers each cite the command or file they come from.
- [ ] AC-06: `reports/launch-kit.md` holds the Show HN fact sheet (facts only, the owner writes the text), Reddit drafts, the Product Hunt kit and a dated schedule that says which items are already approved (1592 D-07) and which need a yes.
- [ ] AC-07: At least five open issues carry `good first issue`, each naming the files to change and how to test, with paths checked on `origin/main`.
- [ ] AC-08: Nothing in the pages, drafts or issues says SpecWithCode came from, was built on or was forked from another product, or the reverse, and SpecWeave is given no age.

## Approach

1. Site (`repositories/anton-abyzov/specweave`, branch from `origin/develop`): `docs-site/static/code/install.sh` is served at `spec-weave.com/code/install.sh`, and `specwithcode.com/<path>` already 301s to `spec-weave.com/code/<path>` (checked December 4, 2026), so the short URL works with no DNS change. The compare pages go under `docs-site/src/pages/code/compare/` for the same reason.
2. The script is self-contained and lives with the site, so it reaches users with a site deploy and needs no app release before December 6. It verifies before it opens: SHA-256 from the release, then `codesign` team identifier. It never copies the app itself; the app's own install step (increment 1345) does that, per the install-path decision.
3. App repository (`repositories/anton-abyzov/specwithcode`, branch from `origin/main`): `docs/user/install.md` documents the line. The README thread receives the line.
4. Compare pages are written from 1617's lane files (`t3-code-features.md`, `other-products.md`, `specwithcode-facts.md`), keeping their verified or claimed marking, with each competitor cell re-read at its live source on the day.
5. Drafts go to this increment's `reports/`. The umbrella repository is public, so drafts follow the same claim rules as posts.

Rejected: a flag on the release's `install.sh` (needs a release and changes a script fleet joins depend on); `npx specwithcode` as the trial line (a 314 MB package that starts a server, not the app); copying the app into Applications from the script (the decision says the app installs itself).

Risks: the desktop path cannot be run end to end on M5, where the live app is installed, so it is proven by dry run, by tests against a fake release and by the already-installed branch. Competitor facts move weekly; each page states its date.

## Decisions

### Asked
- D-01 Start all six items, each public post approved individually → yes (owner, December 4, 2026, relayed by the coordinator).
- D-02 Who creates the Discord server → an agent does it in the owner's Chrome (owner, December 4, 2026). Which server (repurpose AI Power, a separate product server, or a category inside AI Power) → asked December 4, 2026 with a recommendation for a separate server (`reports/discord-server.md` section 0), waiting. Nothing in Discord is edited before the pick.
- D-03 Homebrew tap now (Phase 2 of the install path) → yes, add the tap (owner, December 4, 2026). Tap: `anton-abyzov/homebrew-tap`, cask `specwithcode`, bumped hourly by the tap's own workflow.
### Defaulted (change any before sw-do)
- D-04 The site PR with the compare pages is opened and held for the owner's yes; the install script and docs merge when green.
- D-05 Good-first-issues are filed on the public repository without a separate approval (repo hygiene, not a post).
- D-06 The short line is `curl -fsSL https://specwithcode.com/install.sh | bash`; the release's own `install.sh` keeps its server-only behaviour.
### Open
- none

## Tasks

### T-01 One-line desktop install script and test
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specweave/docs-site/static/code/install.sh, repositories/anton-abyzov/specweave/docs-site/src/data/__tests__/installScript.test.ts | Test: cd repositories/anton-abyzov/specweave/docs-site && npx vitest run src/data/__tests__/installScript.test.ts

### T-02 Install docs in the app repository
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/docs/user/install.md | Test: grep -q "specwithcode.com/install.sh" repositories/anton-abyzov/specwithcode/docs/user/install.md

### T-03 Five compare pages
- AC: AC-03, AC-08 | Files: repositories/anton-abyzov/specweave/docs-site/src/pages/code/compare/ | Test: ls repositories/anton-abyzov/specweave/docs-site/src/pages/code/compare/ | grep -c -E "t3-code|orca|bb|claude-code-desktop|codex-app" | grep -q 5

### T-04 Discord server structure
- AC: AC-04 | Files: .specweave/increments/1621-growth-launch-kit/reports/discord-server.md | Test: test -s .specweave/increments/1621-growth-launch-kit/reports/discord-server.md

### T-05 Founder essay draft
- AC: AC-05, AC-08 | Files: .specweave/increments/1621-growth-launch-kit/reports/founder-essay.md | Test: test -s .specweave/increments/1621-growth-launch-kit/reports/founder-essay.md

### T-06 Launch kit: Show HN fact sheet, Reddit, Product Hunt, schedule
- AC: AC-06, AC-08 | Files: .specweave/increments/1621-growth-launch-kit/reports/launch-kit.md | Test: test -s .specweave/increments/1621-growth-launch-kit/reports/launch-kit.md

### T-07 Good-first-issues and repo metadata check
- AC: AC-07 | Files: .specweave/increments/1621-growth-launch-kit/reports/repo-hygiene.md | Test: test "$(gh issue list --repo anton-abyzov/specwithcode --label 'good first issue' --state open --json number -q length)" -ge 5
