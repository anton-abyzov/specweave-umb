# Local verification of increment 2107

Run on the main development Mac on December 30, 2026 (evening, Eastern time), with no credentials, no installs and no downloads. The app checks ran in the machine's verification copy of the app repository through `persi checks run`, at app commit `b710b8f764f1b93598d774f5aab106449bcd3cef`. That commit is on `main` and has the 2107 merge `2089c0f303` as an ancestor.

## Results

| Run | Command | Result |
|---|---|---|
| 1 | `npm run verify:pr -- --jobs 1 --no-server` | Failed, exit 1. 17 of 18 jobs passed. The `apps/web` test job was stopped at its 1,200 second limit (exit 143) with one test worker on a loaded machine. No test failure was shown. |
| 2 | Same command, with the gate's documented setting `VITEST_MAX_WORKERS=4` (its default outside `--jobs 1`) | Failed, exit 1. 17 of 18 jobs passed, `apps/web` included (1,753 test files passed, 1 skipped; 19,301 tests passed, 2 skipped). One fleet test failed: `test-update-agent-run.py`, `test_a_plain_request_taken_on_after_the_run_is_retried_as_long_as_the_presss_hold`, a time comparison off by 0.13 seconds. The same test passed in run 1. |
| 3 | Same as run 2 | Passed, exit 0: "PR gate: stage 1 passed", 1,391 seconds. |
| 4 | `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` | Passed, exit 0, 3,172.5 seconds. Six shards, 26,967 tests listed, 0 failed, 78 skipped. |

`specweave verify` (SpecWeave 3.2.14) then accepted the receipt that `persi checks run` wrote for that commit, ran the three umbrella self-tests itself (all exit 0) and wrote a passing `verify.json`: 6 of 6 criteria, 4 of 4 tasks.

Two runs failed before one passed. Neither failure was in code that pull request 2246 changed, and neither was investigated further: the first was a time limit, the second a timing assertion in an unrelated fleet test. Both are recorded here so the pass is not read as a first-try pass.

An earlier attempt on December 30 (morning) was interrupted after 17 minutes with no result. Attempts on two other machines did not run the app checks: one lacked memory and the commit, the other was below the memory minimum.

## What this does not cover

A checkout-only test run. It says nothing about an installed app, migration 83 applied by an installed app, a handoff event written in the new format by an installed app, a server start on a compacted database, the live compaction and swap, or any other machine's database. Those stay on the "not run" list in `spec.md` and move to the follow-up.
