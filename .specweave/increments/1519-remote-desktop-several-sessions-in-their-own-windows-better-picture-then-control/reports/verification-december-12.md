# Remote desktop verification on December 12, 2026

The app changes are on main. No session was opened and no access settings changed. The increment remains active.

| Tasks | Evidence |
|---|---|
| T-01 through T-04 | The comparison covers five approaches. PR #1019 (`ea7668757`) added viewer windows, view counting and picture negotiation. PR #1185 (`04d9bcd5e`) added coverage. The native window tests exercise reuse and close. |
| T-06 | The November 28 probe inherited the signed app's Accessibility grant. The ad hoc signed probe lost it when launched independently. This is preliminary evidence only. |
| T-07 | PR #1028 (`51d234aec`) introduced a separate control grant. PR #1189 merged at `b54d4ffff`, after the fixes in `c88418ba3`. The final review in the older ledger covers an earlier commit, `faf360873`. |
| T-08 and T-09 | PRs #1064, #1089, #1090 and #1181 added readiness, setup and permission handling. The test run included the agent refusal suite. |
| T-11 and T-12 | Prior evidence for PR #1085 (`a06e73561`) remains in the ledger. |
| T-13 | Decision D-17 in `31232a2ed` preceded #1097. The gate tests check lock refusal. The consent test covers the password field disclosure. |
| T-14 | PRs #1098, #1099, #1100, #1101, #1107, #1186 and #1188 cover keys, apps, viewer identity and release of held keys. Synthetic tests cannot establish the behavior of the installed app on an actual Mac. |

## Checks

The desktop, web and server screen sharing directories, the native control directory and the screen sharing contract had no differences between the assigned app commit `9b7f483f4`, the main checkout at `174d9e521` and the inspected remote main at `8b679abc8`.

- All 571 tests across 44 files passed in the main checkout with its own dependencies and a private test home. All 394 Swift gate checks passed.
- The first worktree run used temporary dependency links in conflict with the umbrella rule. Those links were removed. The independent main run initially collected a second checkout under `.claude/worktrees`. Its duplicate suite failed to load with `TypeError: Cannot read properties of undefined (reading 'config')`. The final run excluded that separate checkout. No tracked test was excluded.
- These are focused checks. Full closure verification remains pending.

## Evidence still required

| Task | Owner evidence |
|---|---|
| T-05 | On M5, capture the two viewer windows and compare frames per second, KB per frame and capture-to-confirm time over Connect to m1. No baseline was found. |
| T-10 | On M5, read each machine's readiness from the approved viewer. Agent credentials are explicitly refused. |
| T-14 | On an approved pair, confirm signed shortcut capture, release of held keys and the auto-hidden Dock without changing its setting. |

On m1, only the owner can enable sharing or approve control separately if needed. A view grant never permits control. The earlier reviews for AC-16 and AC-54 used substitutions. A current review cannot change who reviewed before merge.

## Independent security review

[Gemini 4 Neon on Antigravity](studio://thread/thread%3Adelegated-task%3Acommand%253Amcp%253Ab1cdfa19-52f9-4ef5-b16e-929083b39564%253Adelegate-task%253A1519-standalone-merged-review-9b7f483f4) returned **ship** on `9b7f483f448a7d3a5ba77c75fb524560b895eceb`. Copilot usage was full. The expanded rerun on the assigned commit passed 669 tests in 49 files, including the update quit guard, channel, device and window authentication suites. This count includes the 571 tests above. The reviewer reported that the package manager populated local dependencies and restored the lockfile. The tracked app tree is clean.

I confirmed two nonblocking recovery paths in the desktop updater. After losing ownership, a stopped install can restart backends during a retry. An interrupted install can clear a later attempt's reservation. The review rates these medium and low respectively. Neither path grants screen access. They fall outside the files assigned to 1519. Neither race was reproduced against a live updater.

The board has 10 completed tasks, four blocked and no skips. T-05, T-10 and T-14 need the owner evidence above. T-07 remains blocked because AC-16 concerns the original review before merge. The current track permits Antigravity. The increment's older policy names Copilot and the CLI did not accept the new review for closure. No override was applied.
