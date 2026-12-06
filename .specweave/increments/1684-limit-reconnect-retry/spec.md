# Retry usage-limit stops when an account reconnects, and try the same model on another harness first

## Problem

On December 6, 2026, about 1:40 AM EST, the owner sent a screenshot of the m1 thread "Tactics sketching and animated training dri..." on Fable 5.2. It shows "Usage limit reached." at 12:59, 1:05, 1:25 and 1:30 AM, each followed by an automatic "Continue where you left off.", the status "Failed", and the card "Usage limit reached. Reset time unavailable" with both auto-continue boxes checked and the text "The provider did not say when this limit resets, so the thread cannot continue by itself." Its first button is "Continue with Grok Build · Claude Fable 5.2". The owner had reconnected the Claude account on m1 about 5 minutes earlier and wrote: "it never tried again to use the native harness of Claude and retrieve Fable 5.2 from there".

The thread belongs to another project on m1 and could not be read from this one (the coordinator has no id for it), so the harness and account are not confirmed. m1's own state supports the reading below: on December 5 its Claude sign-in read Fable 100% until December 8 (increment 1664), and on December 6 at 1:38 AM it reads 1% on another account (`studio_machine_list`), so the reconnect was a move to another subscription. m1's Grok Build (a Cursor account) lists `claude-fable-5-2`.

What the code does in that layout (a thread the `switch` rule moved from Claude Code · Fable 5.2 to Grok Build · Fable 5.2, which then refused with no reset time):

1. The way home is tied to the old account's evidence. `limitFallbackReturnCommand` (`apps/server/src/orchestration-v2/limitFallbackReturn.ts`) sends a thread home before the recorded reset only when the home read carries the home model's own live window (`needsModelWindow`: the reset is ahead and home is Claude Code), and after a way back that stopped again only once five hours have passed. The recorded reset (December 8), the missing Fable window and that stop all describe the account that was signed out. Nothing looks at `usageLimits.accountChangedAt` there.
2. The source hold is tied to it too. A stop holds its exact source (instance and model) until the reset it named (`limitSourceHolds.ts`). `usageReadReleasesHold` releases it on a later read that shows room, but only for Claude Code and Codex, and it does not ask whether the account changed: a reseller instance (Cursor, Copilot, Grok Build) signed in to another account stays held for its full hold.
3. A stop with no reset time retries on the clock alone: 5, 20, 80 and 300 minutes after each stop, then never (`limitRearmDelayMs`, `LIMIT_REARM_MAX`). That is the 12:59, 1:05 and 1:25 sequence. A sign-in on the stopped instance shortens the wait only when the account identity differs from the remembered one and the change is later than the last stop (`accountChangeShowsRoom`). Signing the same account in again stamps nothing (`makeManagedServerProvider.ts`, `switched`), and after the fourth try the stop is not armed at all.
4. With a fallback list the person wrote and no ranked sources, a different model from the list is tried before the same model on another harness (`resolveProviderFallbackPass`, `explicitOrder` branch). On Tracks the same model elsewhere already goes first.
5. The card says the thread "cannot continue by itself" while it is in fact armed to try again.

## Scope

In: the server sends a thread home when the home instance moved to another subscription with room; a source hold ends on that change for any driver; a sign-in on the stopped instance retries a stop that has no reset time at once, re-arms one whose tries ran out, capped and backed off; the same model on another source with verified room goes before a different model of a written list; the no-reset card text says the truth.

Out: reading or resuming the m1 thread (not reachable from this project; the owner continues it from its card); moving a thread under the `ask` or `wait` rule (the person's rule stands); relaying a sign-in on one machine to another machine's threads (each machine watches its own instances, as 1301 decided); a published sign-in time in the provider contract (the worker observes sign-ins from the snapshots it already reads); Copilot and other agents that report no account identity.

## Acceptance Criteria

- [ ] AC-01: A thread a `limit-fallback:` continuation moved off its home source, now stopped on the fallback, gets a `limit-return:` continuation home on the first sweep after the home instance's `accountChangedAt` is later than the home stop and a complete read at most 5 minutes old shows room, although the recorded reset is still ahead, the read has no window scoped to the home model, and an earlier way back stopped there. Without that change, or with a new account that is spent too, today's rules decide.
- [ ] AC-02: A source hold ends when its instance's account changed after the stop that set it and a complete recent read of the new account shows room, on any driver. A reseller's read alone, with no account change, still releases nothing.
- [ ] AC-03: A sign-in seen on the stopped instance after the stop (not signed in then signed in, or another account identity) resumes an armed stop that has no usable reset as soon as a read shows room, with one `limit-resume:` command carrying `:signin:<ms>:`, before its backoff ends. The orchestrator accepts that mark only for such a stop, with the time after the stopped run ended and not in the future.
- [ ] AC-04: A stop whose automatic tries ran out is armed again for a sign-in when auto-continue is on, keeping its place in the chain so a limit that comes back does not start the chain over. A stop a person turned off or stopped stays as they left it.
- [ ] AC-05: Sign-in retries are capped: at most 3 per thread in 5 hours, at least 5 and then 20 minutes apart. The first read after a server start, and a check that fails and recovers (unknown, then signed in), are no sign-in. Paused or archived projects, settled threads, a blocking request, a handoff hold and a thread moved to another instance get nothing.
- [ ] AC-06: With a fallback list the person wrote, the same model on another source whose usage read shows room is chosen before a different model from that list. "Only these models" still makes the list the whole chain, and a source that reports no usage still waits behind the list.
- [ ] AC-07: The thread says where it moved: the existing line in place of the continuation ("Usage limit reached · continued on …", "Usage limit reset · continued on …", `apps/web/src/studio/runIdentity.ts`) covers the way home after an account change too, so the continuation text stays "Continue where you left off." (a longer text would be resent as the undelivered request if that turn stopped).
- [ ] AC-08: The card for a stop with no reset time says that the thread tries again by itself a few times and as soon as its account is signed in again, in every shipped language, instead of "cannot continue by itself".

## Approach

1. `apps/server/src/orchestration-v2/providerOpenFailure.ts`: `ApiCreditOrigin` gains `stoppedAtMs` (the home stop's end), set in `apiCreditOrigin`.
2. `apps/server/src/orchestration-v2/limitFallbackReturn.ts`: `limitFallbackReturnCommand` computes `lifted = accountChangeShowsRoom(home, max(stoppedAtMs, wayBackStoppedAtMs), now, model)`; when lifted, the recorded reset, the model-window requirement and the wait after a failed way back no longer apply.
3. `apps/server/src/orchestration-v2/ProviderFallbackWorker.ts`: `usageReadReleasesHold` also releases on `accountChangeShowsRoom` for any driver.
4. `apps/server/src/orchestration-v2/signInWatch.ts` (new, pure): `observeSignIns(previous, providers, nowMs)` returns per instance when a sign-in was last seen, and `signInRetryAllowed` holds the cap. `usageLimitRecovery.ts` adds `signInMark` / `signInOf`; `limitLifted.ts` adds `signInArmCommand`.
5. `UsageLimitRecoveryWorker.ts`: the sweep observes sign-ins on every tick (before the quiet check, like the limit-blocked pass), `limitRecoveryCommand` takes `signInMs` as early permission for a derived arm, and the unarmed branch sends `signInArmCommand` when the policy resumes.
6. `Orchestrator.ts` `limitRecoveryResumeAllowed`: accept the `:signin:` mark for a derived arm.
7. `packages/shared/src/providerFallback.ts`: in the `explicitOrder && !listOnly` branch, try `resolveSameModelElsewhere` with `verifiedOnly: true` over every source when none is ranked.
8. `apps/web/src/i18n/messages/*.ts`: `limit.noReset` and `limit.noReset.withHandoffs`.

Rejected: a new `signedInAt` field on the provider contract (wider change across web, mobile and fleet for what the worker can observe itself); retrying every stopped thread on any provider refresh (a failed check that recovers would loop); moving threads under `ask` (overrides the person's rule).

Risk: a sign-in that shows room while the provider still refuses costs one failed turn; the mark is unique per stop and sign-in, the cap bounds it, and the chain place is kept. The cap lives in memory, so a server restart allows three more.

## Decisions

### Asked
- none (owner asked to investigate and fix; recommended options used per project rule)
### Defaulted (change any before sw-do)
- D-01 The m1 thread is not read or resumed from here → the owner continues it from its card (coordinator, December 6).
- D-02 Sign-ins are observed by the recovery worker from provider snapshots, no contract field → reversible.
- D-03 Same model elsewhere goes before a written list only with a usage read that shows room → reversible.
- D-04 Under `ask` and `wait` nothing moves a thread to another source by itself → unchanged.
### Open
- none

## Tasks

### T-01 Way home and source hold follow an account change
- AC: AC-01, AC-02, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/providerOpenFailure.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/limitFallbackReturn.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/limitFallbackReturn.accountChange.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/orchestration-v2/limitFallbackReturn src/orchestration-v2/limitSourceHolds src/orchestration-v2/ProviderFallbackWorker

### T-02 Sign-in retry for stops with no reset time
- AC: AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/signInWatch.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/signInWatch.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/usageLimitRecovery.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/limitLifted.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/UsageLimitRecoveryWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/UsageLimitRecoveryWorker.signIn.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Orchestrator.signInResume.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/orchestration-v2/signInWatch src/orchestration-v2/UsageLimitRecoveryWorker src/orchestration-v2/Orchestrator.signInResume

### T-03 Same model elsewhere before a written list
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/providerFallback.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/providerFallback.sameModelFirst.test.ts | Test: cd repositories/anton-abyzov/specwithcode/packages/shared && npx vp test run src/providerFallback

### T-04 No-reset card wording
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/ | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run --project unit src/components/chat/UsageLimitRecoveryBanner

### T-05 Review, merge and close
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: .specweave/increments/1684-limit-reconnect-retry/reports/ | Test: adversarial review on Gemini 4 Neon, PR green and merged
