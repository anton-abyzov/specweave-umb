<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=claude depth=standard repo=. base=1dca7f898e16da125f049f6a00cdb73e97c304d2 head=1dca7f898e16da125f049f6a00cdb73e97c304d2 at=2026-11-30T21:17:35.565Z -->
# Review: 1138-finish-complete-usage-limit-account-delivery 1138: Finish complete usage-limit account delivery
Verdict: fix first · risk: high · 101 files in scope · 3 findings (1 high, 2 medium)

Reviewer: GPT-6.2 Sol (OpenAI, Codex), November 30, 2026, fresh context, read-only. Author: Claude/Codex. Gemini 4 Neon was first in order but refused on Copilot Enterprise (monthly quota) and Cursor (not in weekly usage). Reviewed app commit `4b8220a644e9237b898ed13e4914c11bbaa0c752`. Static review only. The high finding was re-checked by the closing worker: the denied-recheck path at Capacity.ts:576 refreshes without `fresh: true`, and ClaudeDriver.ts:283 reads capabilities from a cache keyed on the login.

## [high] `apps/server/src/provider/ClaudeProvider.ts:975` Cached quota can clear a newer rejection

Read available quota at 10:00, receive a streamed rejection at 10:01, then start again at 10:02 before the cache expires. The ordinary denied-start path refreshes without `fresh: true` (`apps/server/src/studio/Capacity.ts:576`), so the driver can reuse the 10:00 response (`apps/server/src/provider/Drivers/ClaudeDriver.ts:283`). The provider stamps it 10:02, and the mapper uses that timestamp as `nativeAllowanceObservedAt` (`apps/server/src/provider/claudeUsageLimits.ts:441`). The merge then accepts the cached response as newer than the rejection and clears the local quota block (`apps/server/src/provider/providerUsageLimits.ts:429`). Preserve the original observation timestamp and force a fresh quota read on denied-start rechecks. The cache test checks only which results are retained, and the quota test stubs the registry refresh (`apps/server/src/provider/ClaudeProvider.test.ts:27`, `apps/server/src/studio/ClaudeQuotaFailure.test.ts:89`).

## [medium] `packages/shared/src/usageLimits.ts:557` A shared email hides the API-billed account or its subscription history

With Claude Console on one machine and Claude Max on another under the same email, Subscriptions drops the Console row before classifying its billing. If the Console instance is the only one left and quota history still holds the Max subscription, the pooled view suppresses that recently read subscription because it treats the Console email as a current quota identity (`apps/web/src/components/usage/UsageLimitsPooled.tsx:583`). Keep API billing separate when deduplicating subscription rows and history. The browser fixture uses different emails for Console and Max, so its card-count assertions miss both cases (`apps/web/tests/usage-limits/data.ts:75`).

## [medium] `packages/shared/src/usageLimits.ts:299` Two local hubs can collapse different accounts into one

Two machines running local hubs on the same port generate the same source ID (`apps/server/src/usage/localUsageHubs.ts:78`). If both hubs return `account.json` without an email or credential fingerprint, the fallback merges the two accounts. One quota row disappears, and the merged row can keep the first machine's label while using the second machine's quota and reset target. Include the environment ID in both the fallback merge key and the rendered row key.

Nits: none.
