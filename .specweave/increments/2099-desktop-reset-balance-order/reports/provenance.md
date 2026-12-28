# Where 2099's findings come from

Written December 28, 2026.

**Flag:** the first version of this spec (umbrella PR #586) drew on a review report that the closing session read from a folder it was not allowed to read. That version and that report are not evidence for this increment. This note does not repeat them.

**Basis to use now:** the fresh independent review of 1558 at app commit `0c5a32ebda3d04b2fcea78a1a32ba00fabc28b43`, as summarized by the audit thread, and the code at that commit. The full report has not arrived yet.

| Item | Checked in the code at `0c5a32ebd` |
|---|---|
| AC-01, AC-02 | `resetExpiryAccounts` in `resetExpiry.ts` ranks machines by `checkedAt`. The server's `FullResetReminders.ts:83` uses `creditsReadAt`. |
| AC-03 | `resetExpiryNotices` calls `fullResetReminderText` without a label, and the body then starts with "it expires" (`packages/shared/src/fullResetReminders.ts:148`). |
| D-02 | `resetPlan` in `resetBanner.logic.ts` gives advice when there is no weekly reading, and `resetBanner.logic.test.ts` expects it. 1558 AC-02 says the hint says nothing. |

These were checked by reading the code. No failing test has been written yet.

D-02 is open for Anton. The recommendation in `spec.md` is the agent's, not Anton's answer.
