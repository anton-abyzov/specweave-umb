# Where 2099's findings come from

Written December 28, 2026.

**Flag:** the first version of this spec (umbrella PR #586) drew on a review report that the closing session read from a folder it was not allowed to read. That version and that report are not evidence for this increment. This note does not repeat them.

**Basis to use now:** the fresh independent review of 1558 at app commit `0c5a32ebda3d04b2fcea78a1a32ba00fabc28b43`, as summarized by the audit thread, and the code at that commit. The full report has not arrived yet.

| Item | Checked in the code at `0c5a32ebd` |
|---|---|
| AC-01, AC-02 | `resetExpiryAccounts` in `resetExpiry.ts` ranks machines by `checkedAt`. The server's `FullResetReminders.ts:83` uses `creditsReadAt`. |
| AC-03 | `resetExpiryNotices` calls `fullResetReminderText` without a label, and the body then starts with "it expires" (`packages/shared/src/fullResetReminders.ts:148`). |
| D-02 | `resetPlan` in `resetBanner.logic.ts` gives advice when there is no weekly reading, and `resetBanner.logic.test.ts` expects it. 1558 AC-02 says the hint says nothing. |

These were checked by reading the code. The tests came later, see the updates below.

## Update after PR #2192

D-02 was answered by an instruction in the closing thread: say nothing, if 1558's criterion supports it. It does, so AC-04 and T-03 were added, and PR #2192 was merged as `32524f0cb` on December 28, 2026. Both new tests failed before the fix.

The review of PR #2192 at `bfad9146e` (Gemini 4 Neon, ship, no findings) covers **T-03 only**. It is not a closing review for 2099. The other tasks have their own reviews.

It is recorded as `reports/reviews/review-gemini-4-neon-1.md`. The first line there was generated from the umbrella folder, so its `repo` and `base` name the umbrella. The review read the app repository, `96341de14` to `bfad9146e`.

Not verified: the live Usage page. The fix says nothing about real iPhone delivery, which stays unproven under 1558 AC-04.

## Update after PR #2196 and PR #2197

All reviews below are by Gemini 4 Neon. Each covers one task only. None is a closing review for 2099.

| File in `reports/reviews/` | Task | App commit read | Verdict |
|---|---|---|---|
| `review-gemini-4-neon-1.md` | T-03 | `bfad9146e` | ship, no findings |
| `review-gemini-4-neon-2.md` | T-01, round 1 | `006d3bde0` | ship, 2 medium and 2 low findings |
| `review-gemini-4-neon-3.md` | T-01, round 2 | `02de0114f` | ship, 1 medium deferred and 1 low finding |
| `review-gemini-4-neon-4.md` | T-02 | `ff40fa249` | ship, no findings |

As with the first one, `repo` and `base` in their first lines name the umbrella, not the app repository. The base of the last three is app commit `32524f0cb`. The round 2 text was taken from the reviewer's final message, with file links shortened.

- **Merged:** T-01 as `65066f62e`, T-02 as `12dfd6604`. `main` was brought into both branches after their reviews, to pick up a typecheck fix (PR #2195). Both merged changes are identical to what was reviewed.
- **Fixed after round 1:** the weekly reading that was erased, the result that depended on machine order, and the missing test.
- **Open:** the usage hub finding is AC-05 and T-04.
- **Accepted, low:** if the newest reading has no weekly window, the hint can use another machine's older weekly figure until that week ends.
- **Not verified:** the live Usage page, live desktop notifications, a real two-machine account, and real iPhone delivery.

## Update after PR #2203

| File in `reports/reviews/` | Task | App commit read | Verdict |
|---|---|---|---|
| `review-gemini-4-neon-5.md` | T-04, round 1 | `ce0fb95db` | ship, 2 medium and 2 low findings |
| `review-gemini-4-neon-6.md` | T-04, round 2 (changes since round 1) | `6ca2cad24` | ship, no findings |

`repo` and `base` in their first lines name the umbrella again. The app base is `cc542f18f`. The round 1 text was taken from the reviewer's final message, with file links shortened.

- **Merged:** T-04 as `5261e7239`, identical to the reviewed change. All 31 GitHub checks passed on `6ca2cad24`.
- **Fixed after round 1:** one reset with an unusual date stopped the whole hub refresh, and a reset with a blank id hid its account.
- **Basis for closing:** each task has its own independent review with the verdict ship. No single review read the whole increment.

Follow-ups, not fixed. Both leave the behavior from before this increment:

- **Medium:** if a machine's reading has an unreadable timestamp, a hub's newer balance is ignored (`packages/shared/src/usageLimits.ts:266`, and `:254` between two hubs).
- **Low:** the machine's older balance still shows when the hub's reading has no usage windows, or when an older-version hub was read after a newer one. A hub host on an older version sends only a count, so the machine's list stays there too.

Not verified: a live usage hub, the live Usage page, live desktop notifications, and a real two-machine account.
