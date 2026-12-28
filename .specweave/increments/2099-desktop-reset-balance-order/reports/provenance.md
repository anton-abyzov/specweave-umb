# Where 2099's findings come from

Written December 28, 2026.

**Flag:** the first version of this spec (umbrella PR #586) drew on a review report that the closing session read from a folder it was not allowed to read. That version and that report are not evidence for this increment. This note does not repeat them.

**Basis to use now:** the fresh independent review of 1558 at app commit `0c5a32ebda3d04b2fcea78a1a32ba00fabc28b43`, as summarized by the audit thread, and the code at that commit. The full report has not arrived yet.

| Item | Checked in the code at `0c5a32ebd` |
|---|---|
| AC-01, AC-02 | `resetExpiryAccounts` in `resetExpiry.ts` ranks machines by `checkedAt`. The server's `FullResetReminders.ts:83` uses `creditsReadAt`. |
| AC-03 | `resetExpiryNotices` calls `fullResetReminderText` without a label, and the body then starts with "it expires" (`packages/shared/src/fullResetReminders.ts:148`). |
| D-02 | `resetPlan` in `resetBanner.logic.ts` gives advice when there is no weekly reading, and `resetBanner.logic.test.ts` expects it. 1558 AC-02 says the hint says nothing. |

These were checked by reading the code. AC-01 to AC-03 have no failing test yet.

## Update after PR #2192

D-02 was answered by an instruction in the closing thread: say nothing, if 1558's criterion supports it. It does, so AC-04 and T-03 were added, and PR #2192 was merged as `32524f0cb` on December 28, 2026. Both new tests failed before the fix.

The review of PR #2192 at `bfad9146e` (Gemini 4 Neon, ship, no findings) covers **T-03 only**. It is not a closing review for 2099. AC-01 to AC-03 are not started and need their own review.

It is recorded as `reports/reviews/review-gemini-4-neon-1.md`. The first line there was generated from the umbrella folder, so its `repo` and `base` name the umbrella. The review read the app repository, `96341de14` to `bfad9146e`.

Not verified: the live Usage page. The fix says nothing about real iPhone delivery, which stays unproven under 1558 AC-04.
