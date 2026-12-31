# 1558 review evidence, status on December 28, 2026

This note says which review evidence counts for 1558 and what is still unproven. It changes no criterion and does not change the increment's status.

## Decision: accepted with limits

On December 28, 2026, Anton accepted 1558 with the limits below, relayed in the closing thread. It stays `completed`. This accepts the gaps. It does not prove them.

- **Real iPhone alert delivery is unverified.** No test has shown Apple's push service accepting a real alert, or an iPhone showing one.
- **The live Usage page is unverified.** The banner and its hint were checked by code reading and automated tests, not on the running page.
- **The fresh review stays on record as a summary only.** Its full report was not moved to this machine and is not recorded with `specweave review --record`.

## Superseded: the copied review

`reports/reviews/review-gemini-4-neon-1.md` is superseded and should not be used as evidence. Its text was copied from a folder that the closing session was not allowed to read. The file stays in place so the history is complete. This note was written without opening it.

`ledger.jsonl` and the closure on December 28, 2026 still refer to that file.

## Current: the fresh independent review

- **Reviewer:** Gemini 4 Neon on Antigravity, on M5.
- **Thread on M5:** `thread:delegated-task:command%3Amcp%3A4069dc8f-9bf1-4831-9c8d-90689e8ec7b7%3Adelegate-task%3Areview-1558-fresh-20261228`
- **Revision:** app commit `0c5a32ebda3d04b2fcea78a1a32ba00fabc28b43`.
- **Scope:** PR #2182 and the 1558 spec on umbrella `main`. It did not use the earlier reports.
- **Verdict:** ship, risk low.
- **Criteria:** AC-01, AC-02, AC-03 and AC-05 met from code and tests. AC-04 not provable from code.

Limits of this record:

- It is a summary relayed by the audit thread on M5. The full report has not reached this repository, and the closing session cannot open the M5 thread. It has not been recorded with `specweave review --record`.
- It covers `0c5a32ebd` only, not PR #2187 (merge `96341de14`).

## AC-04: partly proven

The criterion, word for word:

> AC-04: Each due stage is published to the relay as an environment-signed notice. The relay sends one APNs alert per notice id per user to the user's iOS devices that have notifications on, even when three machines on one account publish the same notice. Title and body are capped and never contain the account email. The push carries no redeem action.

| Part | Evidence at `0c5a32ebd` | State |
|---|---|---|
| Relay accepts only a notice signed by its environment | `RelayNotices.test.ts` refuses a changed notice and another key | Tested |
| Server signs and publishes each due stage | `RelayNoticePublisher.ts` signs and posts it. No test covers the publisher itself. | Code reading only |
| One alert per notice id, to iPhones with notifications on | `RelayNotices.test.ts`, with Apple's push service (APNs) and the claim store replaced by test doubles | Tested with doubles |
| Three machines publish the same notice | The test publishes the same signed request twice from one environment. The real claim store and three machines are not covered. | Partly tested |
| Title and body are capped | Limits of 80 and 240 characters in `relayNotice.ts`. No test checks them. | Code reading only |
| No account email | `RelayNotices.test.ts` refuses text that contains an address | Tested |
| No redeem action | The payload in `RelayNotices.ts` has none. The test checks only that there is no thread or deep link. | Code reading, partly tested |
| APNs accepts a real alert, and an iPhone shows it | None. No live send or real iPhone delivery was tested. | Unproven |

The relay deployment of this code succeeded (run 52344812252). That shows it was deployed, not that an alert was sent.

`reports/verify.md` lists AC-04 as met because its tasks are done. That is not proof of a live alert.

**Decided:** accepted with this limit, see above. The criterion says the relay "sends" an alert, and a live send has not been shown.

## Findings

All three were confirmed in the code at `0c5a32ebd` and are routed to increment 2099.

- **Medium, `resetExpiry.ts:66`:** desktop reminders can use an older reset balance when several machines share an account. 2099 AC-01.
- **Low, `resetExpiry.ts:175`:** the desktop reminder text starts with a lowercase "it expires". 2099 AC-03.
- **Low, `resetBanner.logic.ts:123-124`:** with no weekly reading, the Usage banner still gives advice, while AC-02 says the hint says nothing. Fixed after the closure by PR #2192 (merge `32524f0cb`), 2099 AC-04.
