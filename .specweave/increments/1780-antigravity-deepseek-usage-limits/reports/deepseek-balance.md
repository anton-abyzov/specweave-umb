# DeepSeek balance on M5

At 10:48:51 p.m. EST on December 10, 2026, the reader received HTTP 200 on a single authenticated balance GET. It decoded distinct CNY and USD rows, including zero-valued fields and the original decimal precision. The account amounts are omitted from this report. No inference request was made.

## Route and provenance

M5's enabled `claudeAgent_deepseek` instance uses the `claudeAgent` driver, the `deepseek` preset, `https://api.deepseek.com/anthropic`, and `deepseek-flash` in all three model slots. The evidence came from selected non-secret metadata in /Users/anton/.specwithcode/userdata/settings.json. The bearer comes from the instance's sensitive ANTHROPIC_AUTH_TOKEN row. The live check used ServerSecretStore.get for that row, merged the launch environment through mergeNativeSubscriptionEnvironment, checked the Claude settings override, and invoked the reader. Only status, quota-related header names and decoded money fields were printed.

## What the provider reports

- GET /user/balance reports whether the balance is sufficient for calls and returns one row per reported currency. Each row gives total available, unexpired granted, and topped-up money as strings. Both documented currencies were present on M5. [Balance endpoint](https://api-docs.deepseek.com/api/get-user-balance)
- DeepSeek applies the grant before the top-up. Token cost depends on the model, input, output and cache pricing. The grant cannot be displayed as a fixed remaining free-token count. [Models and pricing](https://api-docs.deepseek.com/quick_start/pricing)
- Completion usage describes tokens consumed by one request, including prompt and completion counts. It provides no account-wide balance of free tokens. [Completion response](https://api-docs.deepseek.com/api/create-chat-completion)
- The published rate limit is account-level concurrency, with HTTP 429 for exceeded limits. The balance and rate-limit docs specify no remaining-free-token header. This one balance response included zero headers matching balance, quota, rate-limit, remaining or token-usage names. Inference response headers were not sampled. [Rate limits](https://api-docs.deepseek.com/quick_start/rate_limit)

## Implementation and UI

Enabled DeepSeek preset checks run on the existing managed provider refresh path, including its timer and manual refresh. The default provider health refresh interval is five minutes, gated by provider-status demand. Explicit refresh, relevant settings changes and the fallback worker’s immediate usage check can also initiate a read. The pending snapshot does not poll. The balance reader accepts the instance's hardened environment, requires the official HTTPS origin, rejects embedded credentials, and issues a GET to /user/balance at that origin. Redirects fail and the five-second timeout covers the response body. Missing, shadowed or placeholder keys skip the request. Custom proxy routes return an unsupported explanation. HTTP failures report the status code only. Malformed responses and transport failures return fixed messages.

The optional display field is `usageLimits.deepSeekBalance`. Its `balances` array contains `currency`, `total`, `granted`, and `toppedUp`. Render every row as delivered, preserving decimal strings, including zero. `isAvailable` reflects DeepSeek's sufficiency flag. The provider does not supply a remaining-free-token count. Show `usageLimits.unavailable.message` after a failed refresh. A failed read replaces earlier money, and Claude subscription updates do not merge into this balance. The existing fallback fixtures passed, but omit balances. Code inspection identified that attaching any usageLimits changes how named DeepSeek fallback entries are classified. The parent owns the shared routing correction and its regression tests.

## Verification

Focused server suites cover the balance reader and contract round trip, open-model stamping, managed provider refresh, and probe merge behavior. Coverage includes M5's origin and Anthropic path, nonofficial hosts, port and scheme changes, key shadowing, absent and placeholder keys, disabled redirects, separate currencies, zero amounts, incomplete payloads, timeouts/network rejection, HTTP errors and failure after a positive read. The timeout is configured in code and the failure path is tested via rejected fetch. The shared open-model fallback suite also passed. The live read used the worktree source on M5. The parent owns app rendering, required CI and release verification.

On M5, 113 tests passed in four focused server suites and 15 passed in the shared open-model fallback suite.

Server command from /Users/anton/.specwithcode/worktrees/specweave-umb/fix-antigravity-deepseek-usage/repositories/anton-abyzov/specwithcode/apps/server

```sh
../../node_modules/.bin/vp test run src/provider/deepSeekBalance.test.ts src/provider/openModelRoute.test.ts src/provider/makeManagedServerProvider.test.ts src/provider/providerUsageLimits.test.ts
```

Shared command from /Users/anton/.specwithcode/worktrees/specweave-umb/fix-antigravity-deepseek-usage/repositories/anton-abyzov/specwithcode/packages/shared

```sh
../../node_modules/.bin/vp test run src/providerFallback.openModel.test.ts
```
