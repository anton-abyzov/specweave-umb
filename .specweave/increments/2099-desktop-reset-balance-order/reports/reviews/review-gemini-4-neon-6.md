<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=465ffbe3c4459307ad6d742a5715d6338360d010 head=6ca2cad2492934b7f33d2d501bd9b601ce2b39a7 at=2026-12-29T04:52:55.552Z -->
# Review: 2099 Usage hub reset balance (PR #2203, round 2)
Verdict: ship · risk: low · 3 files · 0 findings (0 critical, 0 high, 0 medium, 0 low)
Reviewer context: fresh session (gemini-4-neon on Antigravity reviewing Claude Opus 5.6)
Reviewed commit: `6ca2cad2492934b7f33d2d501bd9b601ce2b39a7` (diff `ce0fb95db0e95603fb2ce208c1d1bbdb1817b160..6ca2cad2492934b7f33d2d501bd9b601ce2b39a7`)

## Findings

None.

## Verification of round 1 fixes and deferrals

- Fix 1 (`apps/server/src/usage/cliproxyApi.ts:206-219`): Verified. `credits` parses `credit.expires_at` once with `Date.parse`, filters `expiresAtMs > now` (which drops `NaN` and expired timestamps before sorting), and passes finite epoch milliseconds to `DateTime.makeUnsafe(expiresAtMs)` and `DateTime.formatIso(...)`. Because `Date.parse` returns `TimeClip` values within `[-8.64e15, +8.64e15]` (or `NaN`), `DateTime.makeUnsafe(expiresAtMs)` cannot throw on any value surviving `expiresAtMs > now`. Tested with RFC 2822 `"Sun, 01 Feb 2099 00:00:00 UTC"` and invalid `"soon"` in `apps/server/src/usage/cliproxyApi.test.ts:157-184`.
- Fix 2 (`apps/server/src/usage/cliproxyApi.ts:212,249,279`): Verified. `credit.id.trim()` runs once upfront; a blank `next.id` omits `nextCreditId` (satisfying `ServerProviderResetCredits`'s `TrimmedNonEmptyString` schema and matching `apps/server/src/provider/codexUsageLimits.ts:194-206`) while still incrementing `availableCount` and reporting `nextExpiresAt`. Checked all `resetCredits` / `nextCreditId` / `fullResetExpiries` readers (`packages/shared/src/usageLimits.ts`, `packages/shared/src/fullResetReminders.ts`, `apps/web/src/components/usage/alerts/resetExpiry.ts`, `apps/web/src/components/usage/UsageLimits.tsx`, `apps/web/src/components/usage/UsagePage.tsx`, `apps/server/src/orchestration-v2/ProviderFallbackWorker.ts`): all handle optional `nextCreditId` and `fullResetExpiries` safely.
- Type fix (`apps/web/src/components/usage/alerts/resetExpiry.test.tsx:364-367`): Explicit `Map<EnvironmentId, NonNullable<ReturnType<LimitPresentations["get"]>>>` matches `LimitPresentations`.
- Deferred finding 3 (`packages/shared/src/usageLimits.ts:266`, `NaN` comparison on unreadable native timestamp): Agree with deferring as follow-up. It predates PR #2203, lies outside this PR's diff, and requires a corrupt server-generated timestamp.
- Deferred finding 4 (hub reading without windows filtered at `packages/shared/src/usageLimits.ts:351`; mixed-version hubs where an older host without `fullResetExpiries` has the newest `creditsReadAt`): Agree with deferring as follow-up. Both preserve pre-PR behavior and do not regress AC-05.

## Checks run

- `apps/server`: `pnpm exec vp test run src/usage/cliproxyApi.test.ts src/usage/cliproxyApi.integration.test.ts src/usage/UsageLimitSources.integration.test.ts` (3 files, 19 tests passed).
- `apps/web`: `pnpm --filter @specweave-studio/web exec vp test run src/components/usage/alerts/resetExpiry.test.tsx` (1 file, 15 tests passed).

Verdict: ship
