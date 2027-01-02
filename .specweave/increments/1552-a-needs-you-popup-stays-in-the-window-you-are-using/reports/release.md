# 1552 release

The fix (anton-abyzov/specwithcode#1043, merge commit `1bf9b113648b3e8c9a047edbfdb5decb231e0642`) shipped in SpecWithCode 1.0.469. GitHub release `v1.0.469` is stable (not a prerelease) and was published November 28, 2026 at 23:19 UTC by run 46195295965.

Check: `bash scripts/release/request-release.sh --released 1bf9b113648b3e8c9a047edbfdb5decb231e0642` prints "is released in v1.0.469". `git merge-base --is-ancestor 1bf9b113 v1.0.469` succeeds.

Four earlier attempts at 1.0.469 failed: runs 46185363352, 46188349360, 46191913975 and 46191925825. M1, which hosts the release runner `m1-release`, had a degraded network link. Pings to M1 took 1.5 to 6 s with loss until about 22:43 UTC. The web build's SPDX license download timed out (`AggregateError [ETIMEDOUT]`) and the log upload failed with `ENOTFOUND`.

Not yet checked on a real machine: the toast staying on M5 after the update. On M5, update to 1.0.469. The next needs-you question from another machine should keep its card until it is answered, opened or dismissed.
