# 1448: review findings and criteria, December 29, 2026

App pull request: https://github.com/anton-abyzov/persi/pull/2219. Review and merge: Gemini 4 Neon said ship at `b9c629f1986b5893ce5f213ac73d770b9ef21c9b`; all 47 checks were green on that commit; merged on December 29, 2026 as `e56065137ff3155a646ccc23bc10d75d7f804c2c`.

**Current spec.** The reworked spec (AC-01 to AC-26, T-13 to T-20) is the current one. PR 872 shipped it, its rework section says it wins over the older text, and the December 1 ledger note says to merge that record. It came from `origin/1448-one-percy-per-account` (`38a358b7f`); the two ledgers are merged without losing a line.

## Findings

Server paths are under `apps/server/src/` in the app repository. "Read" means the cited code or test was read, not run again for this record.

| Finding | State |
|---|---|
| AC-01: a code project could list the assistant's routines | Fixed in PR 2219 (`mcp/OrchestratorMcpService.ts`). Update and delete were refused already |
| AC-04: the preview was not an exact allow-list | Fixed in PR 2219 |
| AC-05: a settings change that lost a race was not sent again | Fixed in PR 2219 |
| AC-06: the secret scan missed common shapes | Fixed in PR 2219. A secret named only in a table header row, and a passphrase of several words, are still missed |
| AC-07: a removed machine could stay or return | Fixed in PR 2219 for machines removed in Settings or by the CLI. Each removal is a dated note on the machine that made it (`project/personalRemovalNotes.ts`) |
| AC-09: copied userdata could run a routine twice | Fixed in PR 2219 for new links. See the limits below |
| One-way grant leaves one side behind | Works as the reworked AC-18 describes (`project/PersonalPeerSync.driver.test.ts:241`) |
| Android ignored the link and the runner | Fixed earlier by PR 1989 (`apps/android/sync/src/test/kotlin/com/specwithcode/sync/OnePercyTest.kt:69,107,143,170`) |
| Round 1, thread reads from other projects | Fixed (`mcp/toolkits/orchestrator/personalBoundary.test.ts:240,277,301`) |
| Round 1, a peer that does not name its seat | Fixed (`project/LinkedPeerRoute.personal.test.ts:144,152,167`) |
| Round 1, runner choice in Settings | Fixed in code (`ScheduledTasksSettings.tsx`); no test covers the order in the window |
| Round 1, join wizard | Obsolete: the rework removed the wizard |
| Round 1, repository list | Fixed (`project/PersonalLink.threeSeat.test.ts:476`) |
| Round 1, a leaving seat | Fixed (`project/PersonalLink.threeSeat.test.ts:569`, `project/PersonalShareEngine.departure.test.ts:87`) |
| Round 1, fleet removal left the seat listed | Fixed in PR 2219 |
| Round 1, phone picks the wrong assistant | Fixed in code (`apps/mobile/src/features/home/homeThreadList.ts`); its test has no assistant case |

## Review rounds on PR 2219

Gemini 4 Neon on Antigravity, a different model family from the author, reviewed every round and was told to attack linking and removal.

| Round | Commit | Verdict | What it led to |
|---|---|---|---|
| 1 | `512409bd2e` | Fix first (3 high) | A third machine could bring a removed one back, a settings retry could overwrite a newer local edit, running work ignored a waiting removal |
| 2 | `b813f6f377` | Fix first (3 high) | The first removal note waited for other machines; it was replaced by a dated note |
| 3 | `2cb109187e` | Fix first (1 high) | A machine could be left behind on a link when the one between it and the others left |
| 4 | `dce1b4ae57` | Ship (2 low) | Both low findings are listed under the limits |
| 5 | `b9c629f198` | Ship (0) | A small follow-up for the CI typecheck, behaviour unchanged |

## Follow-up: a machine that returns to a link of three

App pull request: https://github.com/anton-abyzov/persi/pull/2227. Gemini 4 Neon said ship at `870cd7e872c87a3c54a489087a31717992280c12`; the required checks were green on that commit; merged on December 29, 2026 as `ae5ad315cd32e4ae33ed60b23073824544b14aae`. The full `src/project/` suite passed on it: 3,253 tests.

**Cause.** The third machine, asleep while the first left and came back, still remembered the old removal and answered "you were removed". The answer had no time, so the returning machine believed it and unlinked itself.

**Fix.** The answer names the time of the removal. The returning machine takes it only from a seat it lists on that link, and only while the removal still holds by the rule every seat uses to let a machine back in: its owner has not turned Persi on there since. Comparing with the time of the last join was tried and dropped: a really removed machine can join again by itself through a member that has not heard of the removal.

**Tests.** `project/PersonalShare.multiSeat.test.ts` ("a machine that returns to a link of three") fails on `main` at `e56065137f` and passes now; a second test shows that a real removal still takes the machine out for good. `project/PersonalContinuation.removal.test.ts` covers the stop of a chat copy while a removal waits; both of its tests fail with the PR 2219 change to `PersonalContinuation.ts` reverted.

**Removal-note tests against the old code.** With the callers as they were before PR 2219 and the notes module kept, these fail: the note written on removal (`studioFleetJoin.test.ts`), the removal over HTTP (`studioFleetHttp.test.ts`), the peer guard (`LinkedMemoryPeers.personal.test.ts`) and the memory pass (`LinkedPeerSync.personalStop.test.ts`). Six of the seven `forgetRemoved` tests in `PersonalShare.test.ts` fail there too, most only because the function did not exist, so each of the seven was also run against six small breaks of the new code: every test fails under at least one.

**Review.** Round 1 at `6329f038df` said ship with one medium finding: a dated removal could hide one without a time. It was fixed in `870cd7e872`. Round 2 at `870cd7e872` said ship with two low findings: a removal time that nobody can read is sent as it is, which still takes the machine out, and the difference between two members' lists named in the limits below.

## Criteria

"Proven" means automated tests cover the main behaviour with synthetic data. No criterion was checked between two real machines.

| Criterion | State | Evidence or gap |
|---|---|---|
| AC-01 | Proven | `personalBoundary.test.ts:240,277,301`; routine list in `mcp/toolkits/activity.test.ts`. Run-now from another project was not examined |
| AC-02 | Proven | `fleet/personalSyncPolicy.test.ts:40`, `fleet/workGrantPolicy.test.ts:256` |
| AC-03 | Proven | `project/PersonalLinkService.test.ts`, `project/ProjectLink.test.ts:298`, `project/PersonalShare.test.ts` |
| AC-04 | Proven | `project/PersonalLinkService.test.ts` |
| AC-05 | Proven | `project/PersonalLink.threeSeat.test.ts:449,476`, `project/PersonalPeerSync.round2.test.ts` |
| AC-06 | Partly | `project/memorySecretScan.test.ts`, `project/LinkedMemorySync.test.ts`. A table-header secret and a passphrase of several words are missed |
| AC-07 | Partly | `project/PersonalShare.multiSeat.test.ts`, `fleet` removal tests. Cloud and SSH record removal does not touch the assistant |
| AC-08 | Partly | Guards tested one by one (`handoff/HandoffMode.test.ts:166`, `handoff/handoffMove.test.ts:262`, `orchestration-v2/ThreadMoveService.test.ts:561`, `orchestration-v2/MachineLimitHandoff.test.ts:442`, `away/AwayPlanner.test.ts:120,238`). Remote launch now starts a separate worker (`mcp/toolkits/project/remoteLaunch.test.ts:918`), so "remains closed" no longer describes it |
| AC-09 | Partly | `scheduledTasks/ScheduledTaskPersonalRunner.test.ts`, `project/personalShareLink.test.ts`. Pairs of copied folders linked earlier keep both runners until the owner picks one; resting briefings are untested |
| AC-10 | Partly | `project/PersonalPeerSync.test.ts:192`. "Clone here" is untested |
| AC-11 | Proven | `StudioSidebar.test.tsx:782`, `personalAssistant.linkOffer.test.ts:34` |
| AC-12 | Proven | `assistantEntries.test.ts:171` |
| AC-13 | Proven | `project/personalAutoMerge.test.ts:381,475,538` |
| AC-14 | Partly | Android and iOS tests. A seat the person chose or used last wins over the runner, unlike the text |
| AC-15 | Partly | `project/PersonalShare.test.ts`, `PercySharedSetting.test.tsx:345`. No test that the switch survives an update |
| AC-16 | Proven | `project/personalLinkId.test.ts:6`, `project/PersonalShareEngine.test.ts:183` |
| AC-17 | Proven | `project/PersonalShareReconciler.test.ts:41`, `project/PersonalShareEngine.test.ts:162` |
| AC-18 | Proven | `project/PersonalShareReconciler.test.ts:62`, `project/PersonalPeerSync.driver.test.ts:165,241` |
| AC-19 | Proven | `project/PersonalShare.undo.test.ts:205,375`, `project/personalRestorePoint.test.ts:461,501,585,634` |
| AC-20 | Partly | The full chat list with an unreachable seat is not covered end to end |
| AC-21 | Proven | `assistantEntries.test.ts:100,171` |
| AC-22 | Proven | `PercySharedSetting.test.tsx:368,587,679,1040` |
| AC-23 | Partly | Only the refusal texts are tested |
| AC-24 | Not built | Second release, T-20 |
| AC-25 | Not built | Second release, T-20 |
| AC-26 | Unverified | Needs the live check on the owner's machines, T-19 |

## Known limits

- A machine that still runs a version before PR 2227 sends no removal time, so a returning machine still believes an old removal from it.
- A machine can be let back in by one member that has not yet heard of a removal made by another. Both then keep different lists until its owner turns Persi off and on there. This exists on `main` before PR 2227 too.
- Two copies of one data folder that join at the same moment can both run a routine.
- Repairing copied pairs that already run twice would change stored links, so it was left alone.
- Two copies can also both run when the second joins through a third machine before the starting one, or when the runner returns after another copy took over. Before PR 2219 both always ran.
- Removal and switch times come from two machines' clocks. A clock that is minutes off can let a removed machine back early or keep it out longer.
- `personalLink.leave` for a two-machine link writes no removal note, so joining a third machine's link later can list that machine again.
- The command layer's `remove-member` does not know which seat is its own machine. Every caller refuses to remove its own seat.
- Round 4, low: a machine that is offline while the other one leaves and links with a fourth machine can stay behind on the old list. This exists on `main` before PR 2219 too. It was checked again for PR 2227 and has another cause: the machine that left keeps no record of the old link once it is back on the same account link, so there is no old removal to judge. A fix would have to store a new fact about a finished link. It resolves by itself when the machine that left has confirmed the other one.
- Round 4, low: if the server stops between storing a new confirmation and ending the old removal, the machine stays out until Persi is turned on again here or there.
