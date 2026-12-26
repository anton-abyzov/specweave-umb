# 2031 Approval path answers for exact bundles and update checks the blocklist

## Problem

vskill 1.3.0 installs a skill with scripts without a prompt only when the platform approves the exact folder. In production that never happens for our own skills, and `vskill update` skips a check that `vskill install` runs.

- `GET /api/v1/skills/<owner>/<repo>/<skill>/security` answered PENDING for all 571 sampled skills. It reads only the external scan store. No external scan has been dispatched for a new publish since October 16, 2026, because publishing passes the short name and dispatch looks up the full one. 131,874 external rows are PENDING and 397 are stuck RUNNING.
- The external scan covers a whole repository at its newest commit, not the approved folder, so it cannot stand for an exact bundle.
- `bundleHash` is null on the newest version of all 63 live vskill and specweave skills. Their versions predate the hash, and since the hash shipped the lookup still fails for about 40% of new versions. Publishing continues without it.
- `vskill update` never checks the blocklist. The version list still reports a blocked skill as approved, so update pins to it.

Evidence: `~/.specwithcode/m4/scratch/2026-12-24-approval-path/` (`a.md`, `b.md`, `c.md`, `challenge.md`), read-only queries on production, December 24, 2026.

## Scope

In:
- Platform `/security` and `/versions` answers for approved, blocked and delisted skills.
- Bundle hash capture at publish and its retry.
- `vskill update` blocklist check and the related update gaps.
- A real rescan of our own skills, after the owner's yes.
- A rerun of the 610-bundle honest-skill sample on the final commits.

Out:
- Repairing or re-enabling the external scan pipeline. Dispatch stays off.
- Any SQL write of hashes or tiers. A hash comes only from a publish that scanned that commit.
- Rescanning the wider catalogue. Hashes fill in as skills are rescanned.
- Schema changes and auth changes.
- Deleting stale external scan rows.

## Acceptance Criteria

- [ ] AC-01: `/security` answers PASS only when the skill is public, not deprecated, not T0, not tainted, not blocked, and its newest version is approved with a full commit and a `git-tree:` hash. The answer names that version, commit and hash. Any lookup error answers PENDING.
- [ ] AC-02: For a skill with an active block or a blocked delisting, `/security` answers FAIL with a critical count above 0 and `/versions` reports `BLOCKED`. `/versions` reports `DELISTED` for other delisted skills and the unapproved tier defined below for T0 or tainted skills, never an approved tier.
- [ ] AC-03: An external FAIL or critical finding still decides the `/security` answer. An external PASS alone never gives PASS. Missing external scans are reported outside `providers`.
- [ ] AC-04: Publishing stores the `git-tree:` hash for a skill in a folder with more than 1,000 siblings. A failed lookup is recorded with its error and retried for the scanned commit only. A failed lookup never replaces a valid hash. Admin restore and approve write no hash.
- [ ] AC-05: `vskill update` refuses a blocked skill before it writes anything, keeps the installed files and lock entry, exits 1 and prints the reason. Neither `--force` nor the consent flag defined below can override the block. Other skills in the same run still update.
- [ ] AC-06: `vskill update` writes nothing for a public source when the blocklist cannot be read and no cached copy exists. Registry entries keep their repository and refuse T0. Private and local sources still update.
- [ ] AC-07: Released vskill installs one of our skills with scripts with exit 0 and no prompt, and exits 1 for a blocked skill. The 610-bundle sample is rerun and its false-positive and extra-prompt counts are recorded.

## API and CLI terms

- AC-02 requires the literal tier `UNVERIFIED` for T0 or tainted skills.
- AC-05 covers the consent flag `--allow-unverified`.

## Approach

Order matters. Steps 1 to 3 protect CLIs already installed. The CLI release closes the rest.

1. **Blocked skills first (platform).** `/security` returns a first-party FAIL with a critical count for an active block (`findActiveBlocklistEntry`) or a `BLOCKED` delisting. Released CLIs already refuse that answer before any other path. `/versions` returns `certTier: "BLOCKED"` for those, and no approved tier for other delisted or T0 skills.
2. **Hash capture (platform).** Walk the tree one level at a time in `fetchBundleTreeHash` instead of listing the parent folder. Record the error status. On failure store a pending marker with submission, version and scanned commit, and let a small cron retry that exact commit. Write the hash only if the version still has the same content hash and scan. Keep an existing valid hash when the scanned commit is the same. Admin restore and approve write no hash.
3. **First-party verdict (platform).** `/security` adds a `verified-skill` provider built from the database, with the conditions in AC-01. The change stays in the route, because `computeOverallVerdict` also feeds the security report. The CLI requires every entry in `providers` to be PASS, so missing external scans go in a separate field.
4. **Deploy and check** one markdown-only and one scripted skill of ours.
5. **Our skills.** Bump the versions of the skills whose content changed without one. Rescan through `POST /api/v1/admin/rescan-published`, 3 to 5 first, then the rest. `sw-brainstorm` stays out until its path is fixed, because a missing file delists.
6. **CLI release.** Shared entry-safety module, called in `updateTarget` before the pin and plugin skips. The result says how it was answered (live, cache, none). `fetchRegistry` keeps `repoUrl` and `trustTier`. `syncBlocklist` gets a timeout. The tier is recomputed for unchanged skills. `outdated` does not offer a blocked skill.
7. **Measure.** Released-CLI report and the 610-bundle sample.

Why it stays fail closed: the `git-tree:` value is written only by the publish path from the scanned commit, the CLI compares that hash with the folder it fetched, and every error path answers PENDING.

Rejected:
- Fixing only the external pipeline. At 3 to 6 results a week it cannot cover the catalogue, and a whole-repository secret finding would block every skill in that repository.
- Hashing stored commits by SQL. Many vendor versions were never scanned.
- A CLI rule that accepts "no result yet" from `/security`. The first-party verdict makes it unnecessary.

Risks:
- "Pass" now means the platform's own bundle scan and judge. External scans can veto but are not required.
- A rescan can delist a skill whose path is gone or whose scan fails.
- The 2.4 million other skills stay unverified until rescanned. That is the correct answer for them.

## Decisions

### Asked
- D-01 Rescan our 63 live skills through the admin rescan route, which updates or adds about 63 version rows outside the hourly scan budget? → Yes, rescan the 63 (user, December 24, 2026): after the deploy, 3 to 5 first, then the rest.

### Defaulted (change any before sw-do)
- D-02 `/security` pass means the first-party bundle verdict; external scans veto only.
- D-03 External scan dispatch stays off until it scans the approved folder at the approved commit.
- D-04 A blocked installed skill is kept on disk, never auto-removed. Block entries can be wrong.
- D-05 Update is stricter than install when the blocklist cannot be read and no cache exists.
- D-06 No schema change, no bulk write, no auth change. If one turns out to be needed, stop and ask.

### Open
- none

## Review
- Depth: deep
- Required: yes

## Follow-ups (recorded, not tasks)

- Stats refresh query sizing, asked by the disk thread (code-only options first, EXPLAIN without ANALYZE, nothing between 07:10 and 07:35 UTC).
- 2 low findings in `src/lib/submission/crawler-order.ts` from the PR 256 review, round 1.
- The `hoodini/ai-agents-skills/vercel` label.
- Stale external scan rows (131,874 PENDING, 397 RUNNING): cleanup needs the owner's approval.
- Hash lookups that fail at publish answer `GitHub 403` (the Worker's GitHub token is rate limited while scans run). The 10-minute retry fills them in; a larger token budget would remove the wait.
- The crawler queues test fixtures as skills: 15 scanner fixtures under `src/scanner/__fixtures__/loader-campaign/` in vskill were submitted on December 24, 2026, and `anton-abyzov/specweave/0671` is a listed fixture. A block on one applies to that name only and trusted owners are never tainted, but discovery should skip fixture folders.
- Fleet pin (coordinator decision, December 25, 2026): `FLEET_VSKILL_VERSION` stays at 1.2.25 and fleet installs pass no `--allow-unverified`. Trigger to move it to the current vskill release: every skill the fleet actually installs answers PASS with an approved hash, and at least one of our skills with scripts installs non-interactively with no prompt. The thread that owns 2031 makes the bump then: a small app PR with the usual review, merged on green; the regular 6-hour release picks it up.
- Versions that failed a scan before this change and already have a newer approved version stay approved. Repairing them is a production data write and needs the owner's approval.
- Admin `reject` and `bulk-reject` do not yank versions; a delist error after the state write is only logged; an unblock leaves the BLOCKED delist reason.
- `vskill enable` still runs `claude plugin install` for unapproved plugins; `local:` plugin entries are checked by plugin name only.
- The Tier 2 free judge often returns no usable verdict, so rescans wait in RESCAN_REQUIRED for up to 6 tries.
- 345 typecheck errors on platform `main` (338 before this change): the 7 new ones are test files passing mock environments.
- Studio needs its own blocklist warning for pinned entries, which it skips without running the CLI.

## Tasks

### T-01 Blocked and delisted skills stop reading as approved
- AC: AC-02 | Files: repositories/anton-abyzov/vskill-platform/src/app/api/v1/skills/[owner]/[repo]/[skill]/versions/route.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/skills/[owner]/[repo]/[skill]/versions/__tests__/route.test.ts, repositories/anton-abyzov/vskill-platform/src/lib/skill-approval-state.ts, repositories/anton-abyzov/vskill-platform/src/lib/__tests__/skill-approval-state.test.ts | Test: npm --prefix repositories/anton-abyzov/vskill-platform test -- skill-approval-state versions/__tests__/route.test

### T-02 Bundle hash capture and exact-commit retry
- AC: AC-04 | Files: repositories/anton-abyzov/vskill-platform/src/lib/integrity/bundle-tree-hash.ts, repositories/anton-abyzov/vskill-platform/src/lib/submission/publish.ts, repositories/anton-abyzov/vskill-platform/src/lib/submission/bundle-hash-retry.ts, repositories/anton-abyzov/vskill-platform/src/lib/submission/__tests__/bundle-hash-retry.test.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/admin/rejections/route.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/admin/submissions/restore-published/route.ts, repositories/anton-abyzov/vskill-platform/scripts/build-worker-entry.ts | Test: npm --prefix repositories/anton-abyzov/vskill-platform test -- bundle-tree-hash bundle-hash-retry publish

### T-03 First-party verdict in /security
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/vskill-platform/src/app/api/v1/skills/[owner]/[repo]/[skill]/security/route.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/skills/[owner]/[repo]/[skill]/security/__tests__/route.test.ts, repositories/anton-abyzov/vskill-platform/src/lib/first-party-verdict.ts, repositories/anton-abyzov/vskill-platform/src/lib/__tests__/first-party-verdict.test.ts | Test: npm --prefix repositories/anton-abyzov/vskill-platform test -- first-party-verdict security/__tests__/route.test

### T-04 Update checks the blocklist before it writes
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/vskill/src/blocklist/entry-safety.ts, repositories/anton-abyzov/vskill/src/blocklist/entry-safety.test.ts, repositories/anton-abyzov/vskill/src/blocklist/blocklist.ts, repositories/anton-abyzov/vskill/src/blocklist/types.ts, repositories/anton-abyzov/vskill/src/commands/add.ts, repositories/anton-abyzov/vskill/src/commands/update.ts, repositories/anton-abyzov/vskill/src/commands/update-blocklist.test.ts, repositories/anton-abyzov/vskill/src/commands/outdated.ts, repositories/anton-abyzov/vskill/src/updater/source-fetcher.ts, repositories/anton-abyzov/vskill/src/commands/__tests__/helpers/fake-network.ts, repositories/anton-abyzov/vskill/README.md | Test: npm --prefix repositories/anton-abyzov/vskill test -- update-blocklist entry-safety update outdated source-fetcher

### T-05 Bump our skills that changed without a version
- AC: AC-07 | Files: repositories/anton-abyzov/vskill/plugins, repositories/anton-abyzov/specweave/plugins | Test: npm --prefix repositories/anton-abyzov/vskill run lint:skills-spec && npm --prefix repositories/anton-abyzov/specweave run lint:skills

### T-06 Rescan our skills and check the released CLI
- AC: AC-07 | Files: .specweave/increments/2031-approval-path-update-blocklist/reports/rescan-own-skills.md | Test: bash -c 'curl -fsS https://verified-skill.com/api/v1/skills/anton-abyzov/vskill/scout/security | grep -q "\"overallVerdict\":\"PASS\""'

### T-07 Rerun the 610-bundle honest-skill sample
- AC: AC-07 | Files: .specweave/increments/2031-approval-path-update-blocklist/reports/sample-610.md | Test: test -s .specweave/increments/2031-approval-path-update-blocklist/reports/sample-610.md
