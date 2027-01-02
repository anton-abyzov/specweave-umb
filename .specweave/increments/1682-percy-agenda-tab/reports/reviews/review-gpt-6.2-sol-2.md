<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=unknown depth=standard repo=repositories/anton-abyzov/specwithcode base=6fcbfa6ad597dd15cfe3ea1ff7c74e415fde2597 head=c8acda66ed87a5530bb907369201925fd343d339 at=2026-12-06T07:28:44.820Z -->
# Review: 1682 Percy Agenda, PR 1354, round 1
Verdict: fix first
Reviewer context: GPT-6.2-Sol on Codex in a fresh review thread. Author: Claude Fable 5.2. Reviewed head: `c8acda66ed87a5530bb907369201925fd343d339`. PR merge base: `bf141d1dc62bc1ea369422faa6fe6277fb8463c9`.

## [high] apps/web/src/components/studio/ProjectRoutines.tsx:140 Pause can lose keyboard focus when the list update arrives after the action response

If the busy state blurs the focused button, the response can re-enable that same button before the refreshed row arrives. The effect focuses the old button and clears the intent. The later snapshot moves the row and unmounts the button, leaving focus on the document body. The test at `apps/web/src/components/studio/ProjectRoutines.test.tsx:704` puts the updated row into the action response's render, so it skips that sequence. Capture the originating focus and group, preserve the intent through any interim focus restoration, and consume it after the row moves. Test the response and refreshed snapshot in separate commits. AC-06.

## [medium] apps/web/src/components/studio/ProjectRoutines.tsx:165 The restore can focus a button that never had focus

Every personal action arms restoration. When an activation leaves focus on the document body, the next render focuses the action button even if the same row and button are still mounted. Arm restoration only for an action whose initiating control owns focus. Cancel the intent when the user takes focus elsewhere. The 10-second expiry uses a timestamp and creates no timer. AC-06.

## [medium] apps/web/src/studio/routineAgenda.ts:89 Pausing an unspent one-time routine can leave it in To check

A manual Run now failure leaves a future one-time slot armed because only a scheduled fire of that slot consumes it (`apps/server/src/scheduledTasks/ScheduledTaskOccurrence.ts:486`). Pausing then clears the next run and preserves the prior failure and run timestamp (`apps/server/src/scheduledTasks/ScheduledTaskService.ts:1946`). After that day's end the row still goes to To check because `routineState` treats every disabled one-time routine with a last run as finished. Distinguish scheduler retirement from explicit Pause with a reliable server-backed signal and test both paths. The current list contract has no retirement field, so the correction may need a scope decision. AC-01.

## [medium] apps/web/src/components/studio/ProjectRoutines.tsx:268 An idle Agenda can carry yesterday's groups past midnight

Grouping reads the current date only when the component renders. The scheduled task stream sends a list on subscribe and after a change (`apps/server/src/scheduledTasks/ScheduledTaskService.ts:1721`). Leave a failed-to-start slot in Today with no server changes over local midnight and it can remain there until another render. A completed briefing can likewise remain in Today. Invalidate the personal Agenda at local midnight, with a refresh on visibility return for a sleeping tab, and pass one clock snapshot to both lists. AC-01.

## [low] apps/web/tests/project-workspace/routines-layout-check.mjs:135 A pre-existing wall-clock assertion can fail the fixture late in the evening

The coordinator fixture puts the watch three hours ahead (`apps/web/tests/project-workspace/routines-fixture.ts:52`). At 10:00 PM in New York that renders as “Next Tomorrow 1:00 AM EST”, which fails the unconditional “Next Today” check. Pin the browser clock and time zone for this scenario. The personal fixture's three-day and 30-day offsets do not have this rollover problem.

## Acceptance and evidence

- AC-01 and AC-02. All six contract schedule variants were checked. Active deferrals and retries use failed status and retain their next retry time. The explicit day-boundary and DST tests, interval with both timestamps today, and title/id tie-breakers agree with the spec. See findings for the paused once and live midnight cases.
- AC-03 through AC-05 and AC-07. The existing tab ID and controls are retained. The pane and project settings pass the expected personal flag, and both grouped lists preserve their machine-specific action, refresh, receipt and thread routing. The template and quick-save paths remain connected. The two timestamps are limited to the personal pane when a next run is shown.
- AC-06. The unknown-run notice moves with its row. The focus findings above cover cases missing from the test.
- AC-08. The retained headless fixture evidence records the desktop and phone checks with zero page errors. The desktop and phone PNGs are present in this increment's reports. The checks were not rerun for this review.
- The three added fixture stubs model absent answer presence, successful session reads and an empty report map. The cadence, template and wording expectations match the current UI. The removed billing assertion had no effective billing coverage with this fixture's empty provider config. The plan-billed rendering remains covered by `apps/web/src/components/studio/ProjectRoutines.test.tsx:321`. The fixture still covers the actual proactive briefing save. The Agenda helper only compares task IDs, so accepting plain strings does not widen the IDs used by mutation calls.
- GitHub PR Gate, typecheck and both web shards passed for the reviewed SHA (Actions run 47621446249). Reproduced the focus transitions with the extracted effect in jsdom and the date cases with the reviewed grouping and presentation helpers. Evidence log: `/Users/anton/.specwithcode/m5/scratch/review-specwithcode-pr1354/confirmed-reproductions.log`.
