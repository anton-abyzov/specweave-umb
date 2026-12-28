<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=01374693f660f1ebf71d27c8a0dad55e0ebf42d2 head=02de0114fe069c5a8a7ade0f941df4fc5972a8af at=2026-12-28T23:55:54.983Z -->
# Review: 2099 Desktop reset balance order (PR #2196, round 2)
Verdict: ship · risk: low · 2 files · 2 findings (0 critical, 0 high, 1 medium pre-existing/deferred, 1 low)
Reviewer context: fresh review of commit `02de0114fe069c5a8a7ade0f941df4fc5972a8af` (base `32524f0cb`, round 1 `006d3bde0c48697b3fed9a27760502c95f71b280`)

_Taken from the reviewer's final message by the PR's author. File links are shortened to `path:line`, the text is otherwise unchanged._

## Round 1 fixes and questions

- **Finding 1 (newer non-empty usage-hub balance ignored):** Deferring to a follow-up is acceptable. It is pre-existing, AC-01 is scoped to two machines, `cliproxyApi.ts:265-277` does not send `fullResetExpiries`, and this PR does not make it worse. For empty hub balances, `resetExpiry.ts:128-130` improves on the previous code by comparing `pooled.creditsCheckedAt` against `account.readAt`.
- **Finding 2 (missing weekly window erased another machine's weekly reading):** Fixed at `resetExpiry.ts:84-92` and covered by `resetExpiry.test.tsx:331-337`.
- **Finding 3 (order-dependent weekly tie-break):** Fixed at `resetExpiry.ts:90` by picking the lower `environmentId`, matching `latest` at line 98, and covered by `resetExpiry.test.tsx:339-354`.
- **Finding 4 (empty pooled balance time comparison test):** Added at `resetExpiry.test.tsx:322-329`. Because `unpooled` has no windows it stays out of `collectLimitAccounts`, leaving `olderEmpty` as `pooled`; reverting line 129 to `pooled.limits.checkedAt` makes `olderEmpty` wrongly clear `kept` and fail the test.
- **Single-machine behavior (AC-02):** Unchanged for one machine with one Codex instance (`weekly`, `credits`, `expiring`, `due`, `message`, `exact`, and `redeem` all resolve identically). With two Codex instances on the same machine sharing an account, the newer balance now wins over the newer usage reading.
- **Agreement between shown reset, sent `creditId`, and target machine (AC-02):** For native machines, `credits`, `expiring`, `exact`, `redeem.environmentId`, and `redeem.input` all come from the same `latest` entry (`resetExpiry.ts:132-149`), and `ResetExpiryBanner.tsx:154-179` keeps `creditId` synced to `rows[0]` and closes the confirmation if the route changes. When a usage hub is present (`viaHub`), `creditId` still matches `first.id` from the displayed native balance and routes to the hub host (`target.environmentId`) by design; only the pre-existing Finding 1 case (hub has a newer non-empty balance than the native snapshot) can display a credit the hub already spent.

## Findings

### [medium] apps/web/src/components/usage/alerts/resetExpiry.ts:127-131 newer non-empty hub balance is ignored (pre-existing, deferred)
When a usage hub reports a newer non-empty balance after one of two resets was spent, `resetExpiryAccounts` still renders the older native `account.credits` because the pooled override only triggers on `availableCount === 0` and `cliproxyApi.ts:265-277` does not emit `fullResetExpiries`. Acceptable to track separately since it predates this PR and requires a server change.

### [low] apps/web/src/components/usage/alerts/resetExpiry.ts:86-92 older live weekly reading survives a newer reading with no weekly window
If a newer reading on another machine has no weekly window because either a reset was just redeemed without returning windows (`windows: []`) or the account switched to a plan with only non-weekly windows, `usage` keeps the older machine's still-live weekly window until its `resetsAt` passes. That can produce a stale "use it now" hint based on pre-reset or pre-plan usage. In normal Codex flows `CodexDriver.ts:419` refreshes full windows after redeeming, so this is narrow and non-blocking.

## Verification and limits

- **Checked:** Full diff `32524f0cb...02de0114f`, round 2 diff `006d3bde0..02de0114f`, callers in `UsagePage.tsx`, `ResetExpiryBanner.tsx`, `QuotaAlertBanner.tsx`, and shared/server helpers (`usageLimits.ts`, `fullResetReminders.ts`, `usageWindows.ts`, `cliproxyApi.ts`, `codexUsageLimits.ts`, `CodexDriver.ts`). Ran `npx vp test run src/components/usage/alerts/resetExpiry.test.tsx` in `apps/web`: 12/12 passed.
- **Not checked:** Full unit test suites, typecheck, lint, build, other increment files or reports, and live desktop or multi-machine runs.
