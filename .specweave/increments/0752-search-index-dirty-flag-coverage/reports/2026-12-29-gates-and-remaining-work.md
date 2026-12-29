# 0752: gates work after the release

December 29, 2026. Nothing here was merged or deployed. Block and Undo were not pressed on production.

## Release this work builds on

- Merge commit `50986abc756fa275e78fcfe1de0581feae680b09`, 13:43 UTC.
- Live version `c58880cd-4ac4-4206-9458-d0d1ecf10f56`, 13:48 UTC.
- Previous version `1f2e99f0-0aa5-4aac-ac04-e7f585e56e99`.
- The live preview of `hello-skill` matched the expected effects: see `2026-12-29-live-preview.md`.
- The order of the Skills list could not be confirmed, because the page does not show the creation date it sorts by.

## What was done

Pull request 268: https://github.com/anton-abyzov/vskill-platform/pull/268, head `10f50747067248df8c667e6f9b3d1c2462193a85`.
Pull request 269: https://github.com/anton-abyzov/vskill-platform/pull/269, head `12f54a41f4b96f15f044d7cdb586b480b93b2819`.

| Item | Result |
|---|---|
| AC-US3-05 | Tests for the 2 missing blocked paths, in 268. The code was already right |
| AC-US1-04 | Debug log and its test, in 268 |
| AC-US7-01 | The coverage test now finds every state write, in 268 |
| AC-US7-02 | Not met as worded. 41 places in 15 files have no flag call within 15 lines. Each is listed with its reason; most are reads, notifications, private rows or writes that set the flag further away |
| Undo of a repository-wide block | One transaction, safe to retry, admin only, in 268. 8 tests run on a real PostgreSQL test database |
| Late KV write after a timed-out undo | Fixed in 268, with a test |
| `bulk-reprocess` clearing the undo mark | Tested in 268 |
| Three low findings | One fixed in 268, two left open |
| AC-US8-02 | Not met. 347 type errors before, 20 after, in 269 |

Old code against the new tests of 268: 34 failed. New code: 360 of 360 passed.

## Memory failures, before and after the release

| Version | Window | Events | Failed | `exceededMemory` |
|---|---|---|---|---|
| `1f2e99f0` | 60 s before the release | 1,208 | 9 | Not recorded separately |
| `c58880cd` | 90 s, release gate | 1,429 | 2 | Not recorded separately |
| `c58880cd` | 13:50:49 to 14:01:24 UTC | 10,860 | 9 | 9 |
| `c58880cd` | 70 s at 14:25 UTC | 760 | 0 | 0 |

There is no sign that the release made it worse: all failures together are lower. Whether memory failures alone changed cannot be told, because the old count does not separate the kinds.

## Criteria still unmet

- AC-US8-04: a fresh test skill submitted and found within 2 minutes.
- AC-US8-05: the repository-wide block, and the skill gone from `vskill find` within 2 minutes. The criterion keeps its wording.
- AC-US8-06: the timestamps of both checks.
- AC-US8-02: 20 type errors left.
- AC-US7-02, and AC-US7-05 which depends on it.
- AC-US3-05, AC-US1-04 and AC-US7-01 are met only in the open pull request 268.
- The refusal of a signed-in non-admin is tested, but not seen live. That needs a second account.
