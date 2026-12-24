# Usage shows one card per account with its email, and distinct quota rings

## Problem

Settings > Models > Usage shows Antigravity as `5 accounts pooled · 5 machines`: one card per machine (`m1`, `m4`, `M5`, `m3`, `linux-mini`), each with the pill `Google account` and no email. The owner says all five use one Google account. `studio_machine_list` reports `accountFingerprint: null` for Antigravity, Copilot, Muse and others on every machine, while Codex, Claude and Grok report one.

The rings repeat their labels (`Claude and GPT models` twice, `Gemini Models` twice) and the machines disagree: `m1`, `m4`, `m3` show 4 rings, `M5` and `linux-mini` show 3; `m1` reads 100% where `m4` and `m3` read 99%.

Evidence: `/Users/antonabyzov/.specwithcode/m4/userdata/attachments/project-coordinator-1332065e-795b-4f98-91c4-f114917e53f6-7f7494c0-1c51-4b57-a6ed-6aa1375f7287.png`. Root cause is filled in under Approach once the investigation ends.

## Scope

In: one Usage card per account with the machines it is signed in on; the account's email or login on the card where the provider reports one; a fleet `accountFingerprint` for every provider that can name an account; distinct ring labels; honest wording for a sign-in whose account is not reported. Out: the Usage Accounts tab files PR #1981 is changing (`apps/web/src/components/usage/accounts/`, `UsagePage.tsx`); splitting one email across two organizations; Gemini CLI and Devin identity (no source); changing any key or fingerprint a provider already reports.

## Root cause

1. **Five cards.** The pooling key is `auth.email`, else Copilot's `subscriptionKey`, else `credentialFingerprint` (`packages/shared/src/usageLimits.ts` `accountKey`). Antigravity publishes none of them (`apps/server/src/provider/AntigravityProvider.ts:477`), so `collectLimitAccounts` falls back to `<environmentId>:<instanceId>`: one card per machine. `accountCensus` then counts each machine as an account. Whether the five machines share one Google account cannot be read from anything Persi has today.
2. **No email.** The Antigravity agent never hands the client an email (increment 1780, `reports/antigravity-acp.md`): the sign-in file holds a refresh token and a project id, and the agent's own userinfo call is internal.
3. **`accountFingerprint: null`.** The server's `accountPoolKey` reads only `auth.email` and the Codex `quotaPoolId`. Copilot (login and plan digest) and OpenCode Go (key hash) pool on the web but send null to the fleet; Muse reads the signed-in email from its login file and never publishes it.
4. **Duplicate ring labels.** `ringLabel` in `apps/web/src/components/usage/UsageLimitsAccounts.tsx` prints `modelScope ?? label`. Antigravity puts the group on both of its windows, so the 5-hour and weekly rings of a group read the same.
5. **3 rings against 4, 100% against 99%.** A bucket that reports no percentage is not a window, and each machine reads at its own time (a reading is reused for five minutes and never refreshed in the background). The cards are five readings of one quota taken up to an hour apart. Pooled into one card, the freshest reading is the one shown.

Provider audit (which can name an account today):

| Provider | Email | Other identity | Fleet fingerprint before | After |
|---|---|---|---|---|
| Claude | yes | subscription digest | yes | unchanged |
| Codex | yes | workspace digest | yes | unchanged |
| Cursor | yes | none | yes | unchanged |
| Grok | yes (grok.com sign-in) | none | yes | unchanged |
| Copilot | no | login, login and plan digest | no | yes, from the digest; login on the card |
| OpenCode Go | no | key hash | no | yes, from the key hash |
| Muse | in its login file, unpublished | none | no | yes, from the email |
| Antigravity | no | none published | no | email looked up from Google (D-01) |
| Gemini CLI, Devin, Pi | no | none | no | none; shown as not reported |

## Acceptance Criteria

- [ ] AC-01: Two machines whose provider reports the same account show one card listing both machines, and the heading counts one account. Two different accounts show two cards.
- [ ] AC-02: A sign-in whose provider reports no account is never merged with another, is not counted as an account in the heading, and its card says the account is not reported.
- [ ] AC-03: The card shows the masked email when the provider reports one, else the login (Copilot).
- [ ] AC-04: Rings in one card never repeat a label: windows that share a model group are drawn under the group's name and labelled by their window (`5-hour`, `Weekly`). Cards with one window per group keep their labels.
- [ ] AC-05: `accountFingerprint` is non-null and equal on two machines for Copilot (same login and plan), OpenCode Go (same key) and Muse (same email); every fingerprint reported before this change is byte-identical after it.
- [ ] AC-06: Antigravity publishes an identity per D-01, so the same Google account on N machines is one card; a sign-in change clears it.
- [ ] AC-07: The Antigravity CLI and agent readings name the same bucket with the same window id.
- [ ] AC-08: A headless screenshot of the fixed cards and the focused tests are in `reports/`.

## Approach

Fill only the null cases: `accountPoolKey` keeps email first and `quotaPoolId` second, then adds the Copilot digest and the credential fingerprint with the same strings the web key uses, so the Usage page and handoff agree. Muse publishes `auth.email` from the login file it already parses. `collectLimitAccounts` marks a sign-in with no key as unidentified; the heading and the card say so. Ring grouping is a pure helper with tests. Older machines keep sending null and stay on their own card until they update; nothing they send changes meaning.

Risk: a provider that starts reporting a fingerprint can now be judged "same account" or "different account" by limit handoff where it was "unknown". Tests cover null to equal, null to different and one side null.

## Decisions

### Asked
- D-01 How Persi learns the Antigravity account. Answered by the owner on December 24, 2026: look it up from Google. Once per sign-in the server asks Google's userinfo endpoint with the stored Antigravity sign-in and keeps only the email.
### Defaulted (change any before sw-do)
- D-02 Unidentified sign-ins stay one card per machine and are not counted as accounts (reversible).
- D-03 Existing keys and fingerprints are never changed, so limit history and handoff verdicts for Claude, Codex, Cursor and Grok stay as they are.
### Open
- none

## Tasks

### T-01 Fleet fingerprint for Copilot, OpenCode Go
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/usage/providerUsageSummary.ts, repositories/anton-abyzov/specwithcode/apps/server/src/usage/providerUsageSummary.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/machineFallback.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/usage/providerUsageSummary.test.ts packages/shared/src/machineFallback.test.ts

### T-02 Muse publishes its signed-in email
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/loginWatch.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/loginWatch.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/muse/MuseAccount.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/muse/MuseAccount.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/MuseDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/MuseDriver.account.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/provider/muse apps/server/src/provider/loginWatch.test.ts apps/server/src/provider/Drivers/MuseDriver.account.test.ts

### T-03 Unidentified sign-ins, the heading count and the card identity line
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/usageLimits.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/usageLimits.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/UsageLimitsAccounts.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/UsageLimitsAccounts.test.tsx | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/usageLimits.test.ts apps/web/src/components/usage/UsageLimitsAccounts.test.tsx

### T-04 Distinct ring labels
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/usageRingGroups.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/usageRingGroups.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/UsageLimitsAccounts.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/usage/usageRingGroups.test.ts

### T-05 Antigravity identity
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/ | Test: focused Antigravity provider tests

### T-06 One window id per Antigravity bucket
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/antigravityUsageLimits.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/antigravityUsageLimits.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/provider/antigravityUsageLimits.test.ts

### T-07 Headless evidence
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/usage-identity-layout/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/usage-identity-layout/verify.mjs, .specweave/increments/2022-usage-account-identity-pooling/reports/ | Test: node apps/web/tests/usage-identity-layout/verify.mjs <report-dir>
