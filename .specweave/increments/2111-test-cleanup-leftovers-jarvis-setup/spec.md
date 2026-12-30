# Test cleanup leftovers: Jarvis setup layout, unused code check, unreliable tests

## Problem

1744 cleaned up the app's test suite. On December 29, 2026 five parts were still open.

- The headless check of the Persi Jarvis setup window fails. Some pages scroll by 2 to 105 px at 960 by 700, and two model pages scroll the window by 198 px at 390 by 844.
- `knip:check` fails on `main`. It lists 27 unused files (18 on December 12). The second stage, unused exports, listed 1,657 on December 12 and was not run on December 29.
- A few tests still fail now and then.
- Two scripts under `scripts/studio-verify/` have no workflow and no entry in `docs/operations/checks.md`. `native-proof.mjs` lost its last callers. `design-systems-easychamp.mjs` is the only runner of `localSources.test.ts`, which CI always skips.
- 1744 deleted tests that guard permissions, sign-in and data before a second model family had read them. The reading came later and found 149 wrong cuts. Nothing in the repository rules stops the same order next time, and 782 deleted cases about data safety are still unread.

## Scope

In: the Jarvis setup window layout, `knip.jsonc` and unused code in the app, the tests named in AC-03, the two scripts named in AC-04, the 782 unread test cases and the review rule named in AC-05.

Out: restoring or deleting other tests (except a wrong cut found by AC-05), CI workflow speed (1662), Windows test failures in the nightly platform run.

## Acceptance Criteria

- [ ] AC-01: `node apps/web/tests/hands-welcome/verify.mjs` exits 0 for every theme and width, by fixing the page layout and not by loosening the check.
- [ ] AC-02: `vp run knip:check` exits 0 on `main`. Each file and export it lists is removed, or named in `knip.jsonc` with the reason it is loaded another way.
- [ ] AC-03: `SendRecoveryTests.timeInTheBackgroundDoesNotCount`, `RotationSettleTests`, `TelegramChannel.test.ts`, `AcpAdapterV2.test.ts` and `SavedVideoEdits.test.tsx` (keeps an edit when its thread is deleted elsewhere) each have a named cause and either a fix without a longer time limit or a `quarantine` line with the reason.
- [ ] AC-04: `scripts/studio-verify/native-proof.mjs` and `scripts/studio-verify/design-systems-easychamp.mjs` are each run by a workflow or a command in `docs/operations/checks.md` that passes, or deleted with a ledger row.
- [ ] AC-05: `docs/internals/testing.md` and the pull request template say that a deleted test in a high-consequence area is read by a reviewer from another model family before the merge, and name where the verdict is recorded. Each of the 782 deleted test cases in `reports/unread-data-tests.md` has such a verdict, and each wrong cut is restored as a test.

### Taken over from 1744

On December 29, 2026 the open parts of four criteria of `1744-test-suite-signal-cleanup` moved here. They were not met there.

| 1744 criterion | Original wording | Here |
|---|---|---|
| AC-05 | before any lane merges, a reviewer from another model family re-reads every cut in auth, permissions and secrets, persistence and migrations, orchestration and event sourcing, git and worktree safety, handoff and fleet sync, and provider protocol; every restored sole guard is listed in `reports/over-cut-review.md`. | AC-05 |
| AC-06 | each flaky test in the baseline ledger is fixed (event wait, private temp folder, no wall clock) or deleted with a reason; none is retried or given a longer timeout. | AC-03 |
| AC-07 | every folder under `apps/web/tests/` and every verifier under `scripts/studio-verify/` is either run by a workflow or documented command that still passes, or deleted with a ledger row. | AC-01 and AC-04 |
| AC-10 | a full `Checks` dispatch on each purge branch is green before its merge, and one on `main` after the last merge; typecheck gate and `knip:check` pass. | AC-02 |

**AC-05 stays unmet for 1744, for good.** The cleanup merged before the reading, and nothing can change that. Anton Abyzov declined a waiver on December 29, 2026. Closing 2111 does not turn it into a pass: AC-05 here covers only what can still be done.

What was done late, all on December 29, 2026, by readers from another model family:

| Deleted | Read in full | Wrong cuts restored |
|---|---|---|
| Cuts picked in the first two readings | 661 | 38 |
| Check scripts and folders (all 254 opened, 131 touched neither security nor data) | 123 | 22 |
| Remaining test cases about security or privacy | 704 | 89 |

The first two readings picked cuts by words in their names and missed some twice. After that a reader sorted every remaining case by meaning. A hidden test of the second reading found 15 of 20 known mistakes, so a few wrong cuts may remain.

Still unread: 782 deleted test cases about persistence, orchestration, git, handoff and provider protocol. `reports/unread-data-tests.md` lists every one. The sorting found no security rule in them. Another 2,409 cases were sorted as outside these areas and stay unread.

One part of AC-10 did not move. Twelve cleanup branches merged without a green full run first. That cannot be repaired and is recorded in 1744 as an accepted limit.

## Approach

Five independent pull requests. For AC-03 start from the failed runs: 52469861579 (background time), 52461793346 (rotation), 52242361951 (many 5 second connection timeouts), 52624958349 attempt 1 (saved video edits, the note never appeared).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Priority P2: nothing here blocks a release.
### Open
- none

## Tasks

### T-01 Make the Jarvis setup pages fit
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/hands-welcome/ | Test: `HANDS_ONLY=light,960 node apps/web/tests/hands-welcome/verify.mjs <site> <report>`

### T-02 Make the unused code check pass
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/knip.jsonc | Test: `vp run knip:check`

### T-03 Fix or quarantine the remaining unreliable tests
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/, repositories/anton-abyzov/specwithcode/apps/ios/App/Tests/, repositories/anton-abyzov/specwithcode/apps/server/src/, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/SavedVideoEdits.test.tsx | Test: each named suite passes 20 runs in a row

### T-04 Document or delete the two verifiers without a runner
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-verify/native-proof.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-verify/design-systems-easychamp.mjs, repositories/anton-abyzov/specwithcode/docs/operations/checks.md | Test: each script is deleted, or named in `docs/operations/checks.md` with a command that exits 0

### T-05 Read cuts before the merge, and read the 782 left over
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/docs/internals/testing.md, repositories/anton-abyzov/specwithcode/.github/pull_request_template.md, .specweave/increments/2111-test-cleanup-leftovers-jarvis-setup/reports/unread-data-tests.md | Test: the report has one verdict for each of its 782 ids
