<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=465ffbe3c4459307ad6d742a5715d6338360d010 head=ce0fb95db0e95603fb2ce208c1d1bbdb1817b160 at=2026-12-29T04:52:54.584Z -->
# Review: 2099 AC-05 Usage hub reset balance order (PR #2203)
Verdict: ship · risk: low · 5 files · 4 findings (0 critical, 0 high, 2 medium, 2 low)
Reviewed commit: `ce0fb95db0e95603fb2ce208c1d1bbdb1817b160` (base `cc542f18f`)
Reviewer context: new session

Taken from the reviewer's final message, with file links shortened to paths.

## [medium] packages/shared/src/usageLimits.ts:266-267 unreadable native timestamp blocks a hub's newer balance
`resetExpiryAccounts` treats an unreadable timestamp as `-Infinity` via `readTime`, but `collectLimitAccounts` compares raw `Date.parse(...) > Date.parse(...)` and processes native machines before hubs. Because `IsoDateTime` is `Schema.String`, if a native machine has an unreadable `resetCreditsObservedAt` or `checkedAt`, `Date.parse` returns `NaN`, every subsequent hub comparison `<hubMs> > NaN` evaluates to `false`, and `creditSources` stays stuck on the unreadable native balance instead of adopting the hub's valid newer balance. (`hubRedeems` at packages/shared/src/usageLimits.ts:254 has the same `> NaN` guard gap across two hubs.) Fix: normalize `Date.parse(...)` to `-Infinity` when non-finite in `collectLimitAccounts`.

## [medium] apps/server/src/usage/cliproxyApi.ts:246 `DateTime.makeUnsafe` can defect on dates accepted by `Date.parse`
`credits` filters with `Date.parse(credit.expires_at) > now` (line 211), then line 246 (and pre-existing line 279 for `next`) formats with `DateTime.makeUnsafe(credit.expires_at)`. Effect's `DateTime.makeUnsafe` appends `"Z"` to strings without a recognized zone, so inputs accepted by `Date.parse` such as `"Fri, 01 Jan 2099 00:00:00 UTC"` throw `IllegalArgumentError: Invalid date` as an unhandled defect (verified in Node), and zoneless timestamps shift from local time to UTC. Because `readAccount` (`Effect.orElseSucceed`) and `UsageLimitSources.ts:110` (`Effect.result`) catch only typed errors, one bad credit date aborts the entire hub refresh without publishing snapshots. Fix: format from the already-parsed epoch milliseconds (`DateTime.makeUnsafe(parsedMs)`) or parse with `DateTime.make` inside `credits`.

## [low] apps/server/src/usage/cliproxyApi.ts:275-282 blank `credit.id` breaks `nextCreditId` validation and inflates `availableCount`
Lines 243-248 trim `credit.id` and drop blank IDs from `fullResetExpiries`, but line 278 still sets `nextCreditId: next.id` raw and line 275 sets `availableCount: available.length`. If `available[0].id` is blank, `ServerProviderResetCredits.nextCreditId` (`TrimmedNonEmptyString`) rejects the account and `ForwardCompatibleArray` silently drops it on decode. If a later entry has a blank ID, `availableCount` exceeds `fullResetExpiries.length`, causing UsagePage.tsx:776-784 to overstate the remaining banked count. Fix: trim `nextCreditId` and omit it when blank (matching codexUsageLimits.ts:194-206), or filter blank IDs in `credits()`.

## [low] apps/web/src/components/usage/alerts/resetExpiry.ts:119-139 two narrow hub edge cases still fall back to a stale machine balance
Reading hub balances only through `collectLimitAccounts(connected)` drops a newer hub balance in two narrow cases:
1. A hub reading with `rate_limit: null` (`windows: []`) is skipped by `limitsNotice` at packages/shared/src/usageLimits.ts:351 and line 933, unlike native readings at resetExpiry.ts:80.
2. With two hubs on one account where an older-version hub (no `fullResetExpiries`) polled more recently than a newer-version hub (with `fullResetExpiries`), `collectLimitAccounts` keeps only the older-version hub's `resetCredits`, so line 137 falls back to the stale native balance and displays the already-used reset (redeeming it returns `alreadyRedeemed` and does not spend another reset).

## Checked and verified safe
- Redeem target, `creditId` and `exact` agreement; pooled credits from another native machine; older hub hosts, equal times and `UsagePage.tsx`; server phone reminders, mobile and older clients.
- Tests: `apps/web` `resetExpiry.test.tsx` (15/15) and `apps/server` `cliproxyApi.test.ts` + `cliproxyApi.integration.test.ts` (12/12). By inspection, the new `cliproxyApi` assertions and the first new hub test fail without the fix.

## Not checked
- Full test suites, typecheck, lint and builds; live CLIProxyAPI hub, live Codex app-server, phone reminders runtime, mobile; other PRs, increment reports, `userdata` files.
