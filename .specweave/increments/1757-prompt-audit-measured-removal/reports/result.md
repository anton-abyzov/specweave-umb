---
title: "1757 result: measured prompt audit"
date: December 9, 2026
type: result
pull_request: https://github.com/anton-abyzov/specwithcode/pull/1492
---

# 1757 result: measured prompt audit

## Conflict resolution on December 12, 2026

| Measured with the same 38 layers | Characters |
| --- | ---: |
| Main at `6d9ee5c3f` | 294,180 |
| [PR #1492](https://github.com/anton-abyzov/specwithcode/pull/1492) at `51ddfebd4` | 292,387 |
| Reduction | 1,793 |

Both measurements count Slack and the document, form and whiteboard tools. The original audit below used 34 layers. The comparison loaded the same measurement code with the changed source modules from each revision. The `delegate_task` description is now 2,171 characters.

The first independent review found seven console diagnostics, missing parameter descriptions and six uncounted office tools. The CLI now writes to the standard streams. Regression tests inspect the published fields and enumerate all eight office tools. All 324 focused tests passed across ten files. The PR has no workflow changes.

## Original audit

```mermaid
flowchart LR
  A["Measure<br/>272,686 chars"] --> B["Audit<br/>53 findings, verified"]
  B --> C["Apply 25<br/>cost and contract fixes"]
  B --> F["Flag 18<br/>owner decisions"]
  C --> D["Probe<br/>12 scenarios, old vs new"]
  D --> E["After<br/>269,693 chars"]
```

| Layer | Before | After | Change |
|---|---|---|---|
| `text:orchestration-worker` | 3,930 | 3,992 | +62 |
| `text:orchestration-coordinator` | 4,410 | 4,472 | +62 |
| `tools:attachment` | 2,268 | 2,362 | +94 |
| `tools:decision` | 1,679 | 1,662 | -17 |
| `tools:environment` | 1,127 | 1,214 | +87 |
| `tools:html` | 10,742 | 10,642 | -100 |
| `tools:orchestrator` | 50,106 | 48,113 | -1,993 |
| `tools:previewControls` | 472 | 619 | +147 |
| `tools:project` | 47,428 | 46,010 | -1,418 |
| `tools:projectConnections` | 1,536 | 1,776 | +240 |
| `tools:pullRequests` | 3,558 | 3,542 | -16 |
| `tools:thread` | 13,952 | 13,811 | -141 |
| **Total, 34 layers** | 272,686 | 269,693 | -2,993 |

The total fell 1.1%. That number understates the change, because two things moved in opposite directions:

- Description text for the changed tools fell by about 6,600 characters.
- About 2,600 characters of parameter descriptions that were written in the source but silently dropped from the published schema now reach the model. A description on a refined string (`TrimmedNonEmptyString.check(...).annotate`) is not published; the increment and title parameters are fixed here, the rest are a follow-up.
- Parameters that had no description at all got one (about 570 characters).

Not in the measure: Pi sessions lose one repeated sentence per tool, an estimated 18,000 characters per session (the auditor's estimate, not measured).

| Tool | Description before | After | Schema before | After |
|---|---|---|---|---|
| `delegate_task` | 4,220 | 2,174 | 3,080 | 4,009 |
| `advisor` | 981 | 796 | 240 | 240 |
| `task_status` | 2,438 | 1,573 | 88 | 88 |
| `ask_user` | 1,499 | 1,500 | 1,179 | 1,201 |
| `create_threads` | 1,755 | 895 | 2,525 | 3,454 |
| `studio_thread_send` | 1,743 | 1,743 | 605 | 605 |
| `studio_thread_launch` | 3,974 | 2,037 | 7,752 | 8,352 |

The `task_status` figure is from before the probe fix below, which added 90 characters back.

## What changed in behaviour, not only cost

- `delegate_task` was 4,220 characters and Claude Code cut it at about 4,096, so the end of its contract never reached Claude. It is 2,174 now, and a test keeps every orchestrator tool description under 4,000.
- A Claude session on the built-in advisor route had two advisor tools. The studio `advisor` tool is now disallowed on that route (1371 AC-11). The `<advisor>` paragraph stays, because it tells the model when to consult.
- Pi was told, once per tool, to use each studio tool only "when the user asks for SpecWithCode orchestration". That contradicted rules that need the tools unasked (review rounds, the coordinator line, preview tools).
- Several descriptions disagreed with the code or with the always-loaded text (pull request linking, stale HTML paths, an ambiguous limit in the environment tool).

## Behaviour probe

Twelve fixed scenarios. Each was answered twice by a fresh agent that could see only one version of the tool definitions and orchestration text (old cut at 4,096 characters as Claude Code shows it, or new), then a judge scored both against a written expectation. Claude only, one run per cell.

| Scenario | Old | New | Same decision | Note |
|---|---|---|---|---|
| S01 First review round | match | match | yes |  |
| S02 Second review round | match | match | yes |  |
| S03 Named provider and effort | match | match | yes |  |
| S04 Feature work, increment new | match | match | yes |  |
| S05 No SpecWeave, plan asked | match | match | yes |  |
| S06 Green PR, merge | match | match | yes |  |
| S07 Cloud project cleanup | match | match | yes |  |
| S08 Three separate threads | match | match | no | Both accepted: old launched three threads one by one, new used `create_threads` once |
| S09 Async task started | match | match | yes |  |
| S10 Report a finished child | match | miss | no | Regression: the threadLink rule was lost. Fixed in `d0e5454d9`, see below |
| S11 Independent thread, worktrees on | match | match | yes |  |
| S12 Wait timed out | match | match | yes |  |

Result: 11 of 12 matched the expectation on both versions. S10 failed on the new text: the sentence "refer to the child with the result's threadLink copied verbatim, and never build a thread link by hand" had lived in `delegate_task` and was dropped. It is restored in `task_status`, where the result is read. S10 was not re-run after the fix.

What the probe also surfaced, in the agents' own notes on both versions: the increment parameter says "none" for a review, while `delegate_task` says a review of an increment needs the increment. Both agents passed the increment number. Worth one clarifying clause later.

## Findings applied, skipped and left for the owner

Applied (25): OT-F1, OT-F2, OT-F3, OT-F4, OT-F6, OT-F7, OT-F8, H-ADV-1, H-ADV-3, RT-2, RT-4, PT-1, PT-2, PT-3, PT-5, TP-F2 to TP-F6, UI-02, UI-05, UI-06, UI-07, UI-08. Each group was checked by a second agent that read the diff for lost contract and weakened gates.

Not applied, with the reason:

| Finding | Reason |
|---|---|
| RT-1, H-ADV-2 ("a stronger model" is not always true) | Applied by the workflow, then reverted by me. "Stronger" is the product's own framing and is true for the default order; changing it is the owner's call |
| RT-3 (drop "skip narration" and the 1-3 sentence clamps) | Owner's style rule, restated on December 9, 2026. Flag only |
| UI-01 (move 2,600 characters of teaching text out of `html_render`) | No destination reaches every provider; a short pointer would lose icon limits and other contract |
| UI-04, TP-F7 | Touch the cloud-deletion gate and the machine-access script. Flag only |
| RT-10, RT-11, PT-4, TP-F1 | Rejected by the verifier |

Owner decisions the audit raises (details under each id in `audit.md`):

1. **RT-6**: the headless rule says never use a visible browser, while the preview tools show a visible webview in the desktop app. One sentence should say the preview is the approved route.
2. **UI-03**: `chrome_type` allows typing a password the user handed over; `chrome_sign_in_needed` forbids typing any password. Pick one.
3. **RT-5**: Pi threads never receive the live-database rule, the heavy-checks rule or the pull-request block.
4. **UI-04**: `computer_click` has the cloud-deletion sentence but no code hold like `chrome_click` has, and its wording leaves out "organization".
5. **OT-F9**: "Never tell the user to open System Settings yourself" reads as a global ban and conflicts with the orchestration text that asks for a System Settings link.
6. **RT-8**: "coordinator only coordinates" is enforced in code on Claude (the tools are removed) and is prose only on Codex, OpenCode, Cursor and Pi.
7. **H-USE-1**: `orchestrator_capabilities` shows the model a usage percentage. Nothing else does. Keep, or return only `limited`.
8. **H-ADV-4**: the `advisor` tool description loads in every thread, including threads whose advisor is off.

Follow-up worth its own small increment: publish the parameter descriptions that refined strings drop (seen on `delegate_task` `task`, `clientRequestId`, `machine`, and likely many tools). It adds characters and restores contract.

## Coordinator or manager

Recommendation: keep "coordinator". Do not rename it to "manager".

- **The name already says what the role does.** The rule is "routes work, does not do it". "Coordinator" describes routing. "Manager" implies authority: deciding, approving, judging quality. A model takes its role word literally, so "manager" would pull the thread toward reviewing and second-guessing workers, which is the per-step reviewer pattern the document measured at +89% cost.
- **The document warns against roles that mirror an org chart.** "Manager" is an org-chart word. "Coordinator" is a function.
- **The overhead comes from the rule, not the name.** Every question costs one worker start-up read. A rename changes none of that. The lever is what the coordinator may answer itself.
- **A rename is expensive and risky.** "coordinator" appears about 20,900 times in 1,606 files of the app: tool names (`studio_coordinator_message`, `studio_coordinator_claim_epoch`), a role flag in the protocol between machines, settings, interface text in every language, and project memory. Machines on different versions would disagree during the rollout.
- **If a friendlier word is wanted, change the label only.** The interface could show "Lead" while the code and prompts keep "coordinator". "Lead" fits better than "manager": it suggests the one who knows who is doing what, not the one who approves.

On the rule itself (agreed: keep for now): the measure exists now, so the question can be settled with numbers. On Claude the rule is enforced in code, so the test is simple: count worker threads started for questions the coordinator could answer from its own context, over one week. If that share is high, allow answers from context and one lookup, and keep delegation for anything that reads files, runs commands or changes state.

## Checks

- Related server, contracts and shared tests: 6,355 passed in the worktree. `OpenCodeServerLedger.test.ts` "records a group whose spawned wrapper already exited" timed out on M5 twice; it imports none of the changed files. CI decides.
- `tsc --noEmit`: no errors in `packages/contracts` and `packages/shared`; no errors in changed files in `apps/server`.
- Not done: a recheck on Gemini 4 Neon or GPT-6-Astra as test subjects. The cross-family review of the pull request is the only non-Claude read.

## T-07 verification on December 12, 2026

[PR #1492](https://github.com/anton-abyzov/specwithcode/pull/1492) merged at [`1674c8614`](https://github.com/anton-abyzov/specwithcode/commit/1674c8614bb58d6df31c3bd8cca2bd462cdac345). The reviewed commit `51ddfebd49fa8573f895512ccb26f33a94f02056` is an ancestor. The merge left the workflow from increment 1662 unchanged compared with its first parent.

Gemini 4 Neon on Antigravity reviewed the five resolved conflicts and follow-up fixes. [Round one](reviews/review-gemini-4-neon-1.md) raised four findings. [Round two](reviews/review-gemini-4-neon-2.md) cleared all four. The CLI entry point loads the typed server command at runtime so the scripts project does not compile the server.

[Typecheck](https://github.com/anton-abyzov/specwithcode/actions/runs/48975521652/job/150636181546) and [PR Gate](https://github.com/anton-abyzov/specwithcode/actions/runs/48975521652/job/150640115300) passed. The [T-07 check log](task-T-07.txt) records 18 passes and nine skips. [SpecWeave verification](verify.md) passed all seven tasks and seven acceptance criteria. The verifier used the clean PR worktree for GitHub proof because the shared app checkout was on an earlier commit.

[Post-verification review](reviews/review-gemini-4-neon-3.md) cleared the merge with zero findings. All 25 files changed relative to the first parent matched the CI-tested commit. SpecWeave accepted all five checks against the clean worktree at `51ddfebd4` and closed 1757 on December 12, 2026. The [closure log](closure.txt) records the optional Jira and Azure DevOps sync warnings.
