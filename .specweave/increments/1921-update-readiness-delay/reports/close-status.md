# Close status, December 28, 2026

Superseded on December 29, 2026: `specweave verify` passed with CI proof at app commit `4d1c746ea0`, and a review after it says ship. See `verify.md` and `closing-findings.md`. The text below is the earlier status.

Not closed. All five criteria and tasks are recorded with evidence, and the review covers the merged code. `specweave verify` is not green on m4, for reasons outside this increment.

## Proven at the merge commit

PR #1775 merged as `8f4f1a0392e413671e1b136ee52d018e32cf595e` with 20 checks passed and 7 skipped. Its 7 files are identical to the reviewed head `62debc7b8e00ba361fb71a6a3d2e04d4edab0fe5`.

Run on m4 at the merge commit: `test-update-apply.py` 180/180, `test-update-timings.py` 15/15, `ScheduledTaskRunner.test.ts` 31/31, `serviceUpdateRunView.test.ts` 14/14.

Two cases have no committed test. Each passed an ad hoc check that was not added to the repository:

- A service that never answers raises the startup-timeout failure, and one that answers raises the snapshot failure. Both record the attempt count.
- An overdue service-only update shows "Verifying update…" and elapsed time, with no time left.

The replay shows 100 runner updates before the patch and 0 after, over 100 identical reconciliations. Production timing is not measured.

## Why verify is not green

Verify runs the app repository's full PR gate and six server shards in the project folder's clone, on today's `main`, not on this increment's commit.

| Run | Result |
| --- | --- |
| 10:36 AM EST | Both commands stopped at the 20-minute limit |
| 11:31 AM EST, holding the checks gate | Both stopped at the 20-minute limit; shard 2 failed `src/assets/AssetAccess.test.ts` |
| 12:29 PM EST, holding the gate, 55-minute limit | PR gate: fleet `test-update-agent-run.py` failed one timing assertion by 8 ms. Shard 3: 72 suites failed to load |

The clone was fast-forwarded at 12:11, 12:42 and 12:58 PM EST during the third run, which is when shard 3 lost its suites. None of the failing files belong to this increment.

## To close

1. A green `specweave verify`: a run during which the project clone does not move, or CI proof for the clone's head.
2. A review after that verify. `specweave complete` refuses the December 17 review because it predates verification.

Logs: `/Users/antonabyzov/.specwithcode/m4/evidence/1921-close-20261228`.
