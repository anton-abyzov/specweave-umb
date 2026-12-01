# Needs you count matches its list, and usage-limit stops need you

## Problem

On November 30, 2026 the owner sent a screenshot of the specweave project on M5. The sidebar badge read 11, and the Threads header read "11 need you · partial, 1 on M5 · 8 working". The Needs you group listed one thread, "Remote desktop to m1". In his words: "white shows 11 on project SpecWeave, which needs my attention, but on the right, we only need one ... Seems weird."

The cause is in the app's Threads pane (`apps/web/src/components/studio/shell/ThreadsPane.tsx`):

- The badge and header count come from `aggregateProjectAttention`. It counts the waiting roots of every machine the project runs on.
- The list obeys the machine filter. That filter is remembered per project in `studio:project-threads-machine:v1`, and here it was M5. So the list showed only M5's one waiting thread.
- The only hints were the ", 1 on M5" suffix (added in #69 on November 8) and a bare dot on the m4 chip. Neither says how many are hidden, where they are, or how to reach them.

He also wrote: "in idle, it seems like 'usage limit reached,' and it should be somehow visualized differently ... Should be in needs you." The thread "Redesign the GitHub README" sat under Idle with an orange "Usage limit reached". Two rules put it there:

- `resolveSidebarThreadStatus` names a failed run with class `usage_limit` "limited".
- `projectThreadGroup` follows "Failures are not attention", so a limited thread lands in Idle. Nothing counts it, even though nothing continues it until the person acts or the limit resets.

Live M5 data on November 30 shows 4 unsettled threads stopped on a limit. All 4 have an automatic resume armed for their reset, on December 1 or December 5.

## Scope

In:

- The Threads header says what the machine filter hides and where, and has one control that shows them.
- Machine chips give their waiting count.
- A thread stopped by a usage limit is an attention item with its own reason and look, in every surface that reads project attention: the Threads list, the header, the badge and Overview.

Out:

- The phone apps' needs-you rules (proof limit).
- Changing what "· partial" means.
- Server-side limit recovery.

## Acceptance Criteria

- [ ] AC-01: With a machine filter on, when the project's waiting count is larger than what the list shows, the header shows a control naming how many more wait and where. Examples: "10 more on m4", or "10 more on other machines" when they are on several. Pressing it clears the filter so they are listed.
- [ ] AC-02: A machine chip that hides waiting threads shows their count next to its dot, and its tooltip and accessible name say "N need you".
- [ ] AC-03: A thread whose latest run stopped on a usage limit, with no run since, is listed under Needs you. Its row reads "Usage limit reached" with a distinct limit tone, not the question tone.
- [ ] AC-04: Such a thread counts once in the project's waiting count (badge and header). The count clears when a new run starts: an automatic fallback to another model or account, a resume, or a message from the person.
- [ ] AC-05: The rule does not fire in these cases:
  - The thread was handed to another machine (a stale execution copy).
  - The thread is a subagent that reports to an agent.
  - The thread was resolved before the stop.
- [ ] AC-06: A limit stop raises one desktop notification, the existing "Usage limit reached" alert, and no second attention alert.

## Approach

1. `packages/shared/src/projectAttention.ts`: add `"limit"` to `AttentionReason`.
2. `packages/client-runtime/src/state/projectAttention.ts`: `observeProjectThread` adds a `limit` request when all of these hold:
   - `runtime.status === "failed"` and `lastErrorClass === "usage_limit"`.
   - The thread is not a stale execution copy (`executionState` is not fenced, and `executionMachineId` is unset or equals `environmentId`).
   - `!reportsToParentAgent`.
   - No person request is open.

   The id is `limit:<latest run id>`, so revisions do not re-alert. `createdAt` is `lastErrorAt`, so only a stop after a resolve reopens the thread. `projectThreadGroup`, the pane groups, the badge and Overview all read this one rule.
3. `apps/web/src/studio/shellModel.ts`:
   - Add `ATTENTION_WORDS.limit` ("Usage limit reached").
   - Add a `limited` tone, checked before `waiting`, with its own label.
   - Add a pure `hiddenWaiting()` helper that returns the hidden count and the machines from `machinesWaiting`. It falls back to "other machines" or "elsewhere" when the per-machine counts don't add up.
4. `ThreadsPane.tsx`:
   - Render the "N more on <machine> · Show all" control.
   - Render the chip counts.
   - CSS for the limit tone and the waiting count.
5. `ThreadNotificationCoordinator.tsx`: drop `limit` actions, because the existing limited-status alert already fires. `ProjectWorkspaceSurface.tsx`: a coordinator `limit` action opens the conversation, not the requests page.

Rejected:

- Showing every machine's waiting threads under an M5 filter. The filter is the person's choice.
- Changing the badge to count only the filtered machine. The badge is project-wide by the earlier decision in `reference_threads_ui`.

Risk: this deliberately reverses "Failures are not attention" for usage limits only. Other failures stay in Idle.

## Decisions

### Asked

- D-01: Should a usage-limit stop be Needs you? Yes. The owner said so on November 30, 2026: "Should be in needs you, I believe", unless it was already moved automatically to another model or account.

### Defaulted (change any before sw-do)

- D-02: A stop with an automatic resume armed for its reset still counts as Needs you until a run starts. The shell does not carry `limitRecovery.autoResume`, and a reset days away (December 5) is still a decision the person may want to make sooner. Reversible.
- D-03: The filter keeps its remembered machine, and the header offers "Show all" instead of resetting the filter by itself.

### Open

- none

## Tasks

### T-01 Usage-limit stops are an attention reason

- AC: AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/projectAttention.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectAttention.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectAttention.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx | Test: node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/state/projectAttention.test.ts apps/web/src/studio/shellModel.test.ts

### T-02 Header names what the machine filter hides, chips count it

- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/studio/shellModel.test.ts

### T-03 Headless before and after screenshots, PR, merge, release handoff

- AC: AC-01, AC-02, AC-03 | Files: .specweave/increments/1578-needs-you-count-usage-limit/reports/ | Test: headless capture of the Threads pane fixture, before (origin/main) and after
