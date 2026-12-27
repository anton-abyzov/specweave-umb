# Remaining usage and reset time for every provider in Settings > Models

## Problem

Anton, December 11, 2026: "Why does it only show for Claude, like the amount of left tokens? For all others, there must be the same way we should be able to know how much is still left."

On M5, the provider cards at the top of Settings > Models show a usage bar only for Claude (77%). Codex, DeepSeek, Antigravity and Muse Code say "Usage unknown". Gemini CLI, GitHub Copilot and GitHub Copilot Enterprise say "Sign-in not checked yet" with no usage, while the Tracks list on the same page shows both Copilot routes as "Limit until Thu 7:00 PM".

Research is in `reports/research/` (six reports, each checked by a second agent; `synthesis.md` is the summary). App paths are in `repositories/anton-abyzov/specwithcode` at `origin/main` `a71f9997c`. The server already holds most of what the cards do not show. The causes:

1. **The card can only draw a percent.** `UsageBar` takes one number and prints the fixed text "Usage unknown" for null (`apps/web/src/components/settings/ModelProviderStrip.tsx:24-29`). It has no reset time, no balance, no reason and no link, whatever the reading holds.
2. **The card hides usage unless sign-in is proven.** The bar is drawn only for `signIn === "signed-in"` (`ModelProviderStrip.tsx:105`), and only `auth.status === "authenticated"` counts (`apps/web/src/components/settings/modelOverview.logic.ts:57-65`). ACP agents signed in outside the app stay `unknown` (`apps/server/src/provider/Drivers/AcpRegistryDriver.ts:551-559`), so Copilot's reading (premium requests 100% used, resets January 1, 2027 00:00 UTC) is published and never drawn. The rest of the app counts `unknown` as signed in (`apps/server/src/usage/providerUsageSummary.ts:88-89`).
3. **The card asks with no model.** `providerUsedPercent(provider, nowMs)` drops every model-scoped window (`packages/shared/src/usageWindows.ts:40-49`). Antigravity publishes only model-group windows (`apps/server/src/provider/antigravityUsageLimits.ts:147`), so its card is blank by construction. The card also never asks for Antigravity's on-demand read.
4. **Readings that are not a percent have no place.** DeepSeek publishes a balance and no windows (`apps/server/src/provider/deepSeekBalance.ts:61-73`). Codex on the app's own ChatGPT sign-in publishes `unsupported` with a message and a link (`apps/server/src/provider/Drivers/CodexManagedProvider.ts:116-124`). Muse answers `no_allowance` for this account, and Gemini CLI on Vertex AI bills per token. All four collapse to "Usage unknown" or nothing.
5. **Tracks overstates Copilot.** `sourceStatus` says `limited` at 100% without reading `ordinaryUsageAllowed` (`packages/shared/src/modelTrackRules.ts:63-65`); Copilot sets it true because included models still run (`apps/server/src/provider/copilotUsageLimits.ts:221-225`).
6. **The chip drops the date.** `clock()` prints weekday and time only (`apps/web/src/components/settings/FallbackOrderList.tsx:69-75`), so the monthly reset on Thursday, December 31, 2026, 7:00 PM EST reads as next Thursday.

What each provider exposes is the table "Providers" below.

## Scope

In: one shared reading of a provider's usage for the cards and the Tracks chip; cards that show what is left, the reset time, a balance, or an honest reason; sign-in wording for agents that cannot prove sign-in; the date on resets more than 6 days away; an on-demand read for Antigravity from the cards; translations; tests; a headless screenshot. A gated trial of a usage read for Codex on the app's own ChatGPT sign-in.

Out, with the reason:

- A Gemini CLI quota read for Google sign-ins (`retrieveUserQuota`). It needs Gemini's stored token, a new vendor-token read; Anton put such readers behind a switch each (increment 1415, still in backlog). M5's Gemini is on Vertex AI, which has no plan quota to read.
- Promoting ACP sign-in to `authenticated` on the server from a quota read. It touches sign-in state; the wording is fixed in the web instead.
- New server `unsupported` readings (Muse `no_allowance`, generic ACP agents). They drop turn updates (`apps/server/src/provider/providerUsageLimits.ts:97-104`) and feed fallback and reviewer refresh; the cards word these cases from what is already published.
- The model picker, composer ring, Usage > Limits board and quota banner: unchanged. The cards reuse their helpers.
- Server fallback routing. `sourceStatus` and `describeTrack` have no server caller; only display changes.

## Acceptance Criteria

- [x] AC-01: A new shared function returns one usage reading for a provider (and an optional model) that both the cards and the Tracks chip render. It is built on the existing `usageUnknownReason`, `effectiveUsedPercent`, `usageResetAt` and `canTakeTurn`, in a new file (`providerFallback.ts` is 1,992 lines). Its kinds: `room` (percent left, reset, optional scope label, optional amounts), `spent` (reset, `stillRuns` when `ordinaryUsageAllowed` is true on a GitHub Copilot account, optional unit), `balance` (amounts with currency, available or not), `not-reported` (why: `per-token`, `sign-in-type`, `no-reader`; optional link), `check-failed` (message), `not-read` (no reading yet or stale, with its age). Account-wide windows win; only when a provider has none does the reading come from the tightest live model-scoped group, with that group's name as the scope label, so Claude's card keeps today's number. Unit tests cover every kind with fixtures shaped like the M5 readings in `reports/research/`.
- [x] AC-02: Every card that is not off or not installed shows usage, whatever its sign-in state. `room`: the bar as today, "N% left" and "resets <time>". `spent`: "Used up, resets <time>", plus "included models still run" when `stillRuns`. `balance`: "Balance <amounts>, billed per token". `not-reported`: "Not reported by <name>" with a short reason ("billed per token", "with this sign-in") and the vendor's usage link when the reading carries one. `check-failed`: "Could not read usage" with the message as the title. `not-read`: "No usage reading yet". The fixed text "Usage unknown" no longer appears on a card.
- [x] AC-03: A card whose provider reports sign-in `unknown` while installed and ready says "Ready", with the hover title "<name> does not report its sign-in". It says "Signed in" when a usage reading with windows exists for it (a successful account read). "Sign-in not checked yet" remains only for a provider that is not ready yet.
- [x] AC-04: `sourceStatus` takes its `limited` state and `until` from the shared reading and carries `stillRuns`. The Tracks chip for a spent source that still runs reads "Limit until <time>" with the note "included models still run" (wording as increment 1755's banner, `packages/shared/src/quotaAlerts.ts:681`). The state stays `limited`: premium models are refused there. A card and a Tracks row for the same provider and reading never disagree on spent versus room or on the reset time; a test renders both from one fixture and compares.
- [x] AC-05: `clock()` adds the month and day when the time is more than 6 days away ("Thu, Dec 31, 7:00 PM"), and stays "3:30 PM" today and "Fri 3:30 PM" within 6 days. Every caller gets it (`FallbackOrderList.tsx:92`, `FallbackOptionsPanel.tsx:44`, `ModelTracksSettings.tsx:172`, the cards). Tests fix the clock.
- [x] AC-06: Opening the cards asks once for a fresh reading from each shown provider whose driver reads usage only on demand (`ON_DEMAND_USAGE_DRIVERS`, `packages/shared/src/providerFallback.ts:249`) and that has no windows, through the existing `refreshProviders({ instanceId, fresh: true })`. No new server call. A test counts one request per provider per mount.
- [x] AC-07: Every new phrase is in all 8 non-English catalogs, in a sub-catalog folder (the root catalogs are near 6,000 lines), and a test fails when one of the new card phrases is missing a translation. The existing i18n suite passes.
- [ ] AC-09: `reports/codex-managed-usage-trial.md` records one trial on M5 of reading `https://chatgpt.com/backend-api/wham/usage` with the app's own ChatGPT sign-in, run by the server code path in a test harness, with no token printed or stored. If it answers 200 with windows, the managed Codex route publishes them through the existing mapper (`apps/server/src/usage/cliproxyApi.ts:226-260`) in a second pull request, and keeps today's message and link when the call refuses. If it does not, the card keeps "Not reported by Codex with this sign-in" with the link, and the report says so.

### Closure Gates

- Headless before and after screenshots of the cards and a Tracks row, from a fixture with the M5 shapes (Claude room, Codex not reported with link, Copilot spent and still runs, Antigravity scoped room, DeepSeek balance, Gemini CLI per token, Muse not reported), saved in `reports/`.
- Reviewed on the project's Review track, required Checks green, merged to `main`.

### Providers

"Shown" is what the card shows after this increment.

| Provider | Real source of remaining and reset | In the app today | Shown |
|---|---|---|---|
| Claude | Claude CLI's own usage call | read, drawn | percent left, reset |
| Codex, CLI sign-in | `codex app-server` `account/rateLimits/read` (documented, no turn) | read, drawn | percent left, reset |
| Codex, app's ChatGPT sign-in (M5) | `chatgpt.com/backend-api/wham/usage` (undocumented; not yet tried with this token) | not read; `unsupported` with a link | "Not reported with this sign-in" and the link; percent and reset if AC-09's trial succeeds |
| GitHub Copilot, Copilot Enterprise | `GET api.github.com/copilot_internal/user` (undocumented): premium requests, `quota_reset_date_utc`. The CLI's `account.getQuota` gives the same on 1.0.121 | read, hidden by the sign-in rule | used up or percent left, amounts, reset with date |
| Antigravity | ACP `/usage` command: percent left and reset per model group | read on demand, never by the cards, dropped for lack of a model | tightest group, its name, reset |
| DeepSeek | `GET api.deepseek.com/user/balance` (documented): a balance, no percent, no reset | read, not drawn | balance, "billed per token" |
| Muse Code | `muse usage --json` (documented, no turn): session and weekly windows | read; this account answers `no_allowance` | percent left and reset when Muse reports them; else "Not reported by Muse Code" |
| Gemini CLI, Vertex AI (M5) | none: billed per token on Google Cloud | nothing | "Not reported: billed per token" |
| Gemini CLI, Google sign-in | Code Assist `retrieveUserQuota` (undocumented, needs Gemini's token) | no reader | "Not reported by Gemini CLI" (out of scope, see Scope) |
| Cursor, Grok, OpenCode Go | existing token readers (`cursorUsageLimits.ts`, `grokUsageLimits.ts`, `openCodeUsageLimits.ts`) | read when enabled | percent left, reset |
| Devin, Pi, other ACP agents | nothing machine-readable (Devin: web usage page only) | nothing | "Not reported by <name>" |

## Approach

1. `packages/shared/src/providerUsageReading.ts` (new) and its test: the shared reading (AC-01).
2. `packages/shared/src/modelTrackRules.ts`: `sourceStatus` reads it and adds `stillRuns` (AC-04).
3. `apps/web/src/components/settings/FallbackOrderList.tsx`: `clock()` (AC-05).
4. `apps/web/src/components/settings/modelOverview.logic.ts` and `ModelProviderStrip.tsx`: the card's sign-in word, usage line and on-demand read (AC-02, AC-03, AC-06). The usage line is a small new component file if the strip grows past what reads well.
5. `apps/web/src/components/settings/ModelTracksSettings.tsx`: the chip's note (AC-04); call lines only, the file is 1,313 lines.
6. `apps/web/src/i18n/phrases/modelUsageCards/<locale>.ts` (new) and a coverage test (AC-07).
7. A fixture page under `apps/web/tests/` in the style of `apps/web/tests/subscription-resets/`, rendered headless (closure gate).
8. Codex managed trial, then the second pull request or the report (AC-09).

Rejected: a fourth classifier beside `sourceStatus`, `usageUnknownReason` and `modelAvailability` (the reading wraps the first two); calling a spent Copilot "ready" (premium models are refused; a December 8 run on `acpRegistry_github_copilot_2` ended on a limit reply); server-built English sentences on the card (not translatable; the card words structured fields).

Risks: tests pin today's strings (`modelOverview.logic.test.ts:19-30`, `ModelTracksSettings.test.tsx:186,211`); "Usage unknown" stays in use by the picker and handoff, so only the card's tests change. The two Copilot routes on M5 share one login and quota, so both cards show the same reading; that is correct per instance. A stale 100% reading keeps "Limit until" until its reset passes, as today.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: The card shows percent left in words beside the bar; the bar keeps filling with use, as today.
- D-02: An agent that cannot prove sign-in reads "Ready", not "Signed in", unless a usage read for its account succeeded.
- D-03: A spent source that still runs included models stays `limited` in Tracks, with a note.
- D-04: Gemini's Google-sign-in quota read waits for the per-reader switches of 1415.
- D-05: The Codex managed read ships only after a live trial answers 200, in its own pull request.
### Open
- none

## Review

Project Review track: Gemini 4 Neon on Copilot (High), then Gemini 4 Neon on Antigravity. Never Gemini CLI.

## Tasks

### T-01 Shared usage reading
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/providerUsageReading.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/providerUsageReading.test.ts | Test: `pnpm --dir repositories/anton-abyzov/specwithcode/packages/shared exec vp test run src/providerUsageReading.test.ts`

### T-02 Tracks status from the shared reading, and the dated clock
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/modelTrackRules.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelTrackRules.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/FallbackOrderList.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/FallbackOrderList.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.test.tsx | Test: `pnpm --dir repositories/anton-abyzov/specwithcode/packages/shared exec vp test run src/modelTrackRules.test.ts && pnpm --dir repositories/anton-abyzov/specwithcode/apps/web exec vp test run src/components/settings`

### T-03 Cards: usage line, sign-in word, on-demand read
- AC: AC-02, AC-03, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/modelOverview.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/modelOverview.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelProviderStrip.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelProviderStrip.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderUsageLine.tsx | Test: `pnpm --dir repositories/anton-abyzov/specwithcode/apps/web exec vp test run src/components/settings`

### T-04 Translations and their coverage test
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/i18n/ | Test: `pnpm --dir repositories/anton-abyzov/specwithcode/apps/web exec vp test run src/i18n`

### T-05 Headless before and after screenshot
- Gate: closure evidence | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/model-usage-cards/, .specweave/increments/1804-models-usage-every-provider/reports/ | Test: `ls .specweave/increments/1804-models-usage-every-provider/reports/*.png`

### T-06 Codex managed usage trial
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/CodexManagedProvider.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/CodexManagedUsage.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/CodexManagedUsage.test.ts, .specweave/increments/1804-models-usage-every-provider/reports/codex-managed-usage-trial.md | Test: `ls .specweave/increments/1804-models-usage-every-provider/reports/codex-managed-usage-trial.md`

### T-07 Review, checks, merge
- Gate: review, checks, merge | Files: .specweave/increments/1804-models-usage-every-provider/reports/ | Test: `gh pr checks --repo anton-abyzov/specwithcode --required`
