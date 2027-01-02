# 1558 closure audit, December 28, 2026

**Result:** open. Three of five criteria are met; AC-02 and AC-03 have gaps. Code read at app `main` `377464c15` by one auditor and a second agent that tried to refute each finding.

| Criterion | Result | Evidence |
|---|---|---|
| AC-01 | Met | `packages/shared/src/fullResetReminders.ts:46-64`, `fullResetReminders.test.ts:16-43`, `codexUsageLimits.test.ts:587` |
| AC-02 | Gap | `fullResetReminders.ts:113-115` |
| AC-03 | Gap | `apps/server/src/usage/FullResetReminders.ts:43,75` and `makeManagedServerProvider.ts:437-445` |
| AC-04 | Met | `RelayNotices.ts:67-73,113-182`, `RelayNotices.test.ts:148-232`, relay run 46197994925 |
| AC-05 | Met | `resetExpiry.ts:158-178`, `resetExpiry.test.tsx:60-102`, `ResetExpiryBanner.test.tsx:38-93` |

## Gaps

**AC-02.** Under 20% weekly use, the reminder says "using it now gives back little". It never says the reset can be kept, and it ends with "Use it on the Usage page." PR #1454 removed the tests for this case and for the case with no weekly reading.

**AC-03.** The reminder check runs every minute, but the Codex usage reading behind it is refreshed on a schedule only while an app window is active. Readings older than 6 hours are skipped. If no window is active for longer than that, and nothing else reads Codex usage, a due reminder is not sent. This was found by reading code, not by a live run. The worker itself has no test.

Both date from PR #1050.

## Limits

- No delivery to a real iPhone is claimed. PR #1050 says none was checked.
- No test publishes one notice from several machines. The single alert follows from the claim key and its unique index.
- Verify: every command passes, using green CI at `377464c15`. It fails only on open criteria. AC-01 and AC-04 also show as open there because they share a task with a gap.
- The Muse Wonder Full review said ship at round two on November 28, 2026 (`9b3274f8b`, ledger lines restored). It predates later changes to these files.
- Lint over this increment's files found no error on a line it wrote. The full lint run was killed for lack of memory (exit 137).
