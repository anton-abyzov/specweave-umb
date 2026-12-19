# Antigravity account and quota fields

| Field | Account-bound source | Display semantics |
| --- | --- | --- |
| Sign-in | Persi provider instance and its isolated ACP profile | The authentication method identifies the route. Neither the observed setup response nor the provider status cache supplied a login or email. |
| Plan | ACP 1.5.2 session/new result, `_meta.antigravity.tier.name` | Publish the session's tier name as `usageLimits.planLabel`. The initialize response advertises the capability only. |
| Allowance | The instance’s native `/usage` command, under `### Quota Limits` | Each bucket reports a percentage shared by a named group. The member list comes from the group description. |
| Reset | Optional UTC time on the same bucket | Preserve the reported minute. Omit the field when the bucket gives no reset. |

The M5 native-wire check used the profile derived from the default provider instance ID, file storage enabled, ambient provider credentials excluded and browser launch suppressed. The installed agent returned its session tier, group memberships and percentage buckets. Some buckets included reset times. The installed 1.3.0 runtime returned model options without tier metadata. Account-specific values are omitted here.

REA 6.10.1 on Node 22.24.0 inspected the installed desktop app and ACP artifact directory. The desktop app was version 2.39.0. Its language server has its own user-status and quota surfaces and signs in independently. No desktop service or credential was used.

| Artifact | REA evidence identifier |
| --- | --- |
| Desktop inventory | `ev_d4020e735975f037903146e1175bec93718c13774697991114ac05bdd0e99012` |
| ACP directory inventory | `ev_56dbfb597c81d7849f8d430891ea57b5fe489a8ca03a71cf23546dbb0ad376fe` |
| ACP 1.5.2 executable | `ev_cdf4564ada41cf133be583c1901d4b194eb1b840ce2036ae3697ef6f8369c6c0` |

The packaged ACP 1.5.2 source dispatches the exact native command before model inference. Personal and business OAuth have separate quota clients. API-key and Agent Platform routes skip this subscription lookup. The M5 command completed with `end_turn`. No OAuth secrets were extracted or replayed. Session token counts describe consumption only. [Google Antigravity command reference](https://antigravity.google/docs/cli/commands/usage/) · [ACP integration](https://antigravity.google/docs/ide/extensions/acp/)

The server uses its existing disposable catalog session for sign-in completion and explicit model refresh. The refresh RPC must select the environment and instance and set `refreshModels: true`. Background health checks do not launch an agent. The patch gates dispatch on the verified agent name, version, OAuth method and command advertisement. A changed sign-in clears account readings. A missed or failed read preserves the last same-sign-in percentage reading and its original observation time. The tests use synthetic accounts, memberships, percentages and reset dates.

Verification included a native-wire read on M5 and a driver subprocess regression for two consecutive explicit refreshes of an already authenticated fixture. The regression deliberately delays the command advertisement until after the new-session response. The deployed Persi driver was not modified for the native-wire check.

The parser attaches the provider's comma-separated membership names to each bucket's `modelIds` and preserves the full bucket name in `<group>: <bucket>`. Effect DateTime formats the UTC reset. All 37 focused tests passed, including concurrent ordinary session startup during quota refresh, late advertisement, missing or failed reads, config option updates, and sign-out. The native-wire capture did not record notification order. The delayed advertisement is a synthetic regression case. The server typecheck remains part of the parent’s isolated integration checks.

## Chip freshness and account email (December 10, 2026)

**Chip.** `/usage` member names (for example `Gemini 4 Neon`) are now mapped to the session's own model values (`gemini-4-neon`) on the server, so the composer chip reads its model's group. Window labels drop the redundant "Limit Remaining" and carry the window length, so the chip says "Gemini Models: 5-hour" and "weekly". Screenshot with synthetic values: `antigravity-chip-fixture.png`.

**Freshness.** No turn reports quota, and each read starts a disposable agent. A targeted or person-pressed provider refresh now calls a new optional `refreshUsage` hook. Antigravity serves it with a single-flight read that reuses any reading younger than five minutes. The composer chip for an Antigravity model asks every five minutes while its reading is older than that. Background health checks still never start the agent. An in-session `/usage` after each turn was rejected: it would pass through the shared ACP adapter, which is already over 8,000 lines, and would mix report text into the thread.

**Version.** The `/usage` gate is now version 1.5.2 or newer, not exactly 1.5.2. An older agent, an API-key sign-in or a missing command each publish their own reason instead of a generic "unsupported".

**Account email: unavailable, with source evidence.** In the installed ACP 1.5.2 Python sources (the consumer OAuth manager, `acp_server/oauth/credential_manager.py`, `acp_server/oauth/credential_store.py`, `acp_server/usage.py`):

| Place | What it holds |
| --- | --- |
| `initialize` and `session/new` `_meta.antigravity` | `tier` (`name`, `id`, `upgradeUri`) only |
| `/usage` report | session tokens and quota groups only |
| Saved token blob (`acp_token.json` under Persi's profile, file storage forced) | `client_id`, `client_secret`, `refresh_token`, `token_uri`, `scopes`, `project_id`; no access token, no ID token, no email |
| `_fetch_account_email` | calls Google userinfo with a live access token, used only for an internal-domain check; never stored or sent to the client |

Persi could only learn the email by minting an access token from the stored refresh token with the agent's OAuth client. That would act as the agent's OAuth client, so it was not done. The band says "Account email unavailable for this Antigravity sign-in" and shows the plan tier instead.

**Ceiling of "exact".** Google returns `remainingFraction`; the agent rounds it to a whole percent before Persi sees it. Buckets that report only "N units remaining", "Available" or "Disabled" carry no percentage and are not shown as windows.
