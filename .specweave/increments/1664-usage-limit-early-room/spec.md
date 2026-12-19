# Resume a usage-limit stop as soon as a fresh read shows room

## Problem

On December 5, 2026 the owner saw the m1 thread "EasyChamp animated dues tutorials" (Claude Fable 5.2) stopped with "Usage limit reached. Retry after 12/8 8:59 PM" and auto-continue ticked, while claude.ai Settings > Usage showed 0% used and a "Fable reset" offer. M5 refused a Fable 5.2 start the same afternoon with "Claude's weekly Fable limit is used up; it resets at 2026-12-11T02:00:00.047Z".

Evidence (December 5, 2:00 to 2:15 PM EST):

1. The readings were correct for the accounts the machines use. m1's Claude CLI is signed in to `an••••ov@easychamp.com`; its own `get_usage` read Fable 100% (resets December 8, 9 PM EST) every 30 minutes up to 1:44 PM, weekly 63%. The claude.ai screenshot is the "AntonOly · Ultra" account (resets Sat 8:00 AM), which no Mac in the project uses; the win machine's Claude reads 0% with that reset. M5 is `admin@…` with Fable 100% until December 10, 9 PM EST (read 2:08 PM). M5's refusal is the app's own admission (`apps/server/src/studio/Capacity.ts:174`) built from that fresh read, not a stale cache.
2. Even when a read does show room, a stopped thread does not resume early on the same account. An armed stop with a known reset resumes only when the clock reaches that reset (`derivedLimitResumeAt` returns null at attempt 0, `usageLimitRecovery.ts`), or after a sign-in to another account (1047, `accountChangeShowsRoom`). A Fable reset redeemed on the same account, or any earlier refill, leaves the thread stopped for days. The worker already takes a fresh read of the stopped instance every 2 minutes while a thread waits (`accountChange`, `SUBSCRIPTION_CHECK_INTERVAL_MS`) and ignores what it says about room.
3. "Check now" on the limit banner is Codex-only (`UsageLimitAvailability.ts`), so a person cannot ask a Claude stop to try again either.
4. The banner's "Other models" menu lists only the project's saved fallback order (`limitCardOrder` → `describeFallbackOrder`). On m1 that order holds one entry, `grok` · `claude-fable-5-2`, saved where Cursor's model list includes Claude models (m4's Grok instance lists `claude-fable-5-2`); m1's Grok instance does not, so the entry shows "Grok Build (Cursor account) · claude-fable-5-2, not on this machine". Opus 5.5 and Sonnet 5.5 on the same Claude account, which still had room (only the Fable weekly was spent), were never offered, and there was no way into the full model picker (owner, December 5, 2026).

## Scope

In: the server resumes an armed usage-limit stop before its stored reset when a fresh provider read taken after the stop shows the stopping window with room on the same instance; the orchestrator accepts that resume; the banner text says the thread continues at the reset or sooner when the limit clears; the banner's menu offers other models of the same account with room first, then the project's order, then every other ready provider here, then "Choose any model…" (One model and Tracks alike).

Out: the stale `grok` · `claude-fable-5-2` entry in EasyChamp's saved order (data, not code: it stays, marked "not on this machine"); a Claude "Check now" button and a cheap test turn (the 2-minute read makes them unnecessary for detection; revisit if owners want a manual trigger); the "Continue on <machine>" candidate when the other machine shares the spent account (separate follow-up, ChatView is being edited by other workers); Copilot refusing `claude-fable-5` (separate report); cross-machine signalling (each machine's worker reads its own instance, so a shared account clears on every machine within 2 minutes).

## Acceptance Criteria

- [ ] AC-01: An armed stop (auto-continue on, attempt 0, reset still ahead) on an instance whose cached snapshot holds a valid read taken after the stop, at most `LIMIT_CHECK_INTERVAL_MS` old, with `limitReadShowsRoom` "room" for the stopped model, in which the window that stopped it (same model, reset within 5 minutes of the stop's) and every window seen spent for the stop read at most 90%, produces exactly one `limit-resume:` command carrying `:room:<stopMs>:` before the reset. Repeated sweeps build the same id. A stop that comes back after it waits for the reset (one early try per reset).
- [ ] AC-02: The orchestrator accepts a `:room:` resume only when its stop time equals the stopped run's `completedAt`, the arm is attempt 0 with no Codex availability check, and the reset is still ahead; otherwise it refuses it as today, and a refused early resume never blocks the resume at the reset.
- [ ] AC-03: Stale, partial or spent reads change nothing: a read from before the stop, a read that leaves out the window that stopped the thread, a read of that window above 90%, an unavailable read, a read older than `LIMIT_CHECK_INTERVAL_MS`, a read that still shows the stopped model's window at 100% (Fable spent while weekly has room), a live native denial, or a Codex stop bound by its availability check gives no early resume.
- [ ] AC-04: Stop intent is kept: auto-continue off, a person's snooze, a settled or archived thread, a blocking request, a machine handoff hold, a paused project and a thread moved to another instance give no early resume (same gates as the reset-time resume).
- [ ] AC-05: The limit banner says "This thread continues by itself at the reset, or sooner if the limit clears early." in every shipped language.
- [ ] AC-06: When one model's limit stops a thread, the banner's menu lists up to three other models of the same account that can take a turn and are under 100% (Opus 5.5, Sonnet 5.5, Haiku 5.5 for a Fable-only stop; never a model sharing the spent window), before the project's own order, and the recommended pick (when no automatic fallback exists) is the first of them.
- [ ] AC-07: After the project's order, every other ready provider on this machine offers its first model under 100% and not billed per token; an entry whose usage was not read recently says so. Works for One model and Tracks projects.
- [ ] AC-08: The menu always ends with "Choose any model…", which opens the composer's full model picker without disarming the stop.

## Approach

1. `apps/server/src/orchestration-v2/usageLimitRecovery.ts`: add `earlyRoomShowsRoom(provider, stopMs, nowMs, model)` returning the complete-read ms or null (same proof as `accountChangeShowsRoom` without the account change), plus `earlyRoomMark` / `earlyRoomOf` like `accountChangeMark` / `accountChangeOf`.
2. `UsageLimitRecoveryWorker.ts`: `limitRecoveryCommand` takes `earlyRoomMs`; it counts as early permission (not for Codex availability-bound stops) and adds the `:room:` mark when the reset has not been reached. The sweep computes it from the cached snapshot after `accountChange` (which already refreshes it every 2 minutes), so no new provider calls.
3. `Orchestrator.ts` `limitRecoveryResumeAllowed`: accept the `:room:` mark like the `:acct:` mark.
4. `apps/web/src/i18n/messages/*.ts`: the banner sentence and "Choose any model…".
5. `apps/web/src/components/chat/limitCardChoices.ts`: `limitCardExtras` (same account, other providers) merged into `limitCardOrder`, deduplicated by selection. `UsageLimitRecoveryBanner.tsx` gets `onChooseAnyModel`; `ChatView.tsx` passes `composerRef.current?.openModelPicker()` (2 lines; other workers edit ChatView).

Rejected: a cheap test turn per stopped thread (spends quota, and Claude's `get_usage` is already the authority); trusting a cached "wait" without reading (that is the bug).

Risk: a read that shows room while the provider still refuses would start a turn that fails again; the existing re-arm chain (`LIMIT_REARM_MAX`) caps that loop.

## Decisions

### Asked
- none (owner asked to "rethink" and fix; recommended options used per project rule)
### Defaulted (change any before sw-do)
- D-01 Early detection reuses the existing 2-minute fresh read instead of adding a new probe or a test turn → reuse (reversible).
- D-02 No Claude "Check now" button in this increment → out of scope (reversible).
- D-03 Same-account models first, capped at three, in the provider's own model order; other providers one model each → default (reversible).
- D-04 Implemented on Opus 5.5: Fable 5.2 on M5 is spent until December 10 (owner asked for Fable 5.2; coordinator approved the substitution).
### Open
- none

## Tasks

### T-01 Early-room proof and resume command
- AC: AC-01, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/usageLimitRecovery.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/UsageLimitRecoveryWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/UsageLimitRecoveryWorker.earlyRoom.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/UsageLimitRecoveryWorker.accountChange.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/orchestration-v2/UsageLimitRecoveryWorker

### T-02 Orchestrator accepts the early-room mark
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.earlyRoomResume.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/orchestration-v2/Orchestrator.earlyRoomResume

### T-03 Banner sentence
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/ | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run --project unit src/components/chat/UsageLimitRecoveryBanner

### T-04 Same-account and machine choices on the limit banner
- AC: AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/limitCardChoices.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/limitCardChoices.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/UsageLimitRecoveryBanner.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/UsageLimitRecoveryBanner.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/ | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run --project unit src/components/chat/limitCardChoices src/components/chat/UsageLimitRecoveryBanner

### T-05 Review, ship and verify
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: .specweave/increments/1664-usage-limit-early-room/reports/ | Test: adversarial review on Gemini 4 Neon, PR green, release requested, installed version checked on M5
