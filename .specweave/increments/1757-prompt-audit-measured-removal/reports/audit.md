---
title: "1757 audit: prompt and harness findings, verified"
date: December 9, 2026
type: audit
status: report only
---

# 1757 audit: prompt and harness findings, verified

Six auditors applied the `claude-api` skill rubrics (`shared/prompt-audit.md`, `shared/harness-audit.md`) to the app at `origin/main` (`fe852e37e`). A second, independent agent re-opened every cited line and applied the keep list. Nothing was changed by the audit. Line numbers are from that commit.

Findings marked gate touch an approval gate, safety rule or owner rule and are flag-only unless the action removes an exact agreeing duplicate.

Totals: 53 findings. Confirmed 31, confirmed with a corrected proposal 18, rejected 4.

| Id | Where | Pattern | Action | Confidence | Gate | Behavioural | Characters saved | Verdict |
|---|---|---|---|---|---|---|---|---|
| RT-1 | `packages/shared/src/advisor.ts:434` | 2: Volatile specifics (claim contradicted by repository) | rewrite | high |  | yes | -25 | confirmed |
| RT-2 | `apps/server/src/orchestration-v2/Adapters/piStudioMcpExtensionSource.ts:366` | 1d: Tool-use discouragement + 3: prose that shadows the tool list; 2: conflicting instruct | remove | medium |  | yes | 18000 | confirmed |
| RT-3 | `apps/server/src/provider/RuntimeInstructions.ts:231` | 1d: Update suppressors ("don't narrate") + 1f: numeric output ceilings, removed together | rewrite | medium |  | yes | 10 | confirmed-with-change |
| RT-4 | `apps/server/src/provider/StudioOrchestrationInstructions.ts:28` | 1c: Padding (repetition in one rule) + 2: ambiguity against line 32 (request_secret) | rewrite | medium |  | no | 20 | confirmed-with-change |
| RT-5 | `apps/server/src/orchestration-v2/Adapters/piStudioMcpExtensionSource.ts:323` | 2: Instructions that disagree across providers (rule missing on one route) | flag | medium | gate | yes | -900 | confirmed-with-change |
| RT-6 | `apps/server/src/provider/StudioOrchestrationInstructions.ts:47` | 2: Instructions that contradict each other (vs RuntimeInstructions.ts:128 headless rule) | flag | medium | gate | yes | 0 | confirmed |
| RT-7 | `apps/server/src/provider/CodexDeveloperInstructions.ts:181` | 2: Instructions that contradict each other (vs RuntimeInstructions.ts:220 REPORT_RULES and | flag | medium |  | yes | 0 | confirmed |
| RT-8 | `apps/server/src/provider/StudioOrchestrationInstructions.ts:15` | 1d: Standing delegation mandate (owner gate) + 1a booster "however small it looks" | flag | low | gate | yes | 0 | confirmed |
| RT-9 | `apps/server/src/provider/StudioOrchestrationInstructions.ts:53` | Agreeing duplicate of an owner gate (cloud deletion) | flag | medium | gate | no | 110 | confirmed-with-change |
| RT-10 | `apps/server/src/mcp/toolkits/orchestrator/tools.ts:94` | Agreeing duplicate of an owner gate (review rounds) | remove | low | gate | no | 100 | rejected |
| RT-11 | `apps/server/src/provider/RuntimeInstructions.ts:232` | 1c: Padding / agreeing duplicate within one assembled prompt | remove | low |  | no | 60 | rejected |
| RT-12 | `apps/server/src/provider/RuntimeInstructions.ts:235` | Agreeing duplicate (rule restated into every brief) | flag | low |  | yes | 130 | confirmed |
| OT-F1 | `apps/server/src/mcp/toolkits/orchestrator/tools.ts:94` | 3: embedded protocol in tool description (review-round workflow, title advice, briefing st | rewrite | high | gate | yes | 1710 | confirmed-with-change |
| OT-F2 | `apps/server/src/mcp/toolkits/orchestrator/tools.ts:95` | 3: embedded protocol in tool description (increment policy concatenated into delegate_task | move | medium |  | yes | 930 | confirmed |
| OT-F3 | `apps/server/src/mcp/toolkits/orchestrator/tools.ts:97` | 3: contract/behaviour mismatch - contract pushed past a harness truncation by front-loaded | measure | high |  | yes | 0 | confirmed |
| OT-F4 | `apps/server/src/mcp/toolkits/orchestrator/tools.ts:244` | 3: behaviour-smuggling / prohibition stack in tool description (1c prohibition lists, 1a c | rewrite | medium | gate | yes | 24 | confirmed-with-change |
| OT-F5 | `apps/server/src/mcp/toolkits/orchestrator/tools.ts:244` | 2: approval gate (owner gate) - flag only | flag | medium | gate | no | 0 | confirmed |
| OT-F6 | `apps/server/src/mcp/toolkits/orchestrator/tools.ts:256` | 3: scolding cross-reference / rival-tool routing in another tool's description | rewrite | medium |  | yes | 300 | confirmed-with-change |
| OT-F7 | `apps/server/src/mcp/toolkits/orchestrator/tools.ts:135` | 3: behaviour-smuggling and embedded protocol (verification/record-delivery workflow) in a  | rewrite | medium | gate | yes | 1250 | confirmed-with-change |
| OT-F8 | `packages/contracts/src/orchestratorMcp.ts:1523` | 3: parameter description does not match the schema contract | rewrite | medium |  | yes | -22 | confirmed |
| OT-F9 | `apps/server/src/mcp/toolkits/orchestrator/tools.ts:232` | 2: instructions that contradict each other (prohibition) - flag | flag | medium |  | yes | 0 | confirmed |
| OT-F10 | `apps/server/src/mcp/toolkits/orchestrator/tools.ts:94` | 2: deliberate duplicate of an owner rule (keep-list 8) - flag | flag | low | gate | no | 0 | confirmed |
| PT-1 | `apps/server/src/mcp/toolkits/project/tools.ts:351` | 3: scolding cross-reference / behavior-smuggling + 1c padding (duplicated rules) + 1a caps | rewrite | medium |  | yes | 2000 | confirmed-with-change |
| PT-2 | `apps/server/src/mcp/toolkits/project/tools.ts:352` | 3: behavior-smuggling (conversation-specific workflow in a tool description sent to every  | move | medium |  | yes | 300 | confirmed-with-change |
| PT-3 | `apps/server/src/mcp/toolkits/project/tools.ts:427` | 1c padding: the same Use-worktrees rule stated three times (description :351, workspaceStr | rewrite | high |  | no | 330 | confirmed |
| PT-4 | `apps/server/src/mcp/toolkits/project/tools.ts:235` | 3: contract/behavior mismatch + duplicated rule (result field next already carries the exa | rewrite | high |  | yes | 110 | rejected |
| PT-5 | `apps/server/src/mcp/toolkits/project/tools.ts:578` | 3: behavior-smuggling (reply-format instruction in a tool description), duplicated by the  | remove | medium |  | yes | 80 | confirmed |
| PT-6 | `apps/server/src/mcp/toolkits/project/tools.ts:624` | 3: behavior-smuggling inside an access-widening approval card (owner gate) | flag | low | gate | yes | 0 | confirmed |
| PT-7 | `apps/server/src/mcp/toolkits/project/tools.ts:206` | 3: near-duplicate overlapping tools | flag | low | gate | no | 0 | confirmed |
| PT-8 | `apps/server/src/mcp/toolkits/project/tools.ts:328` | 3: structural, tools invalid for the agent exposed with a prose ban (also :336 studio_fold | flag | medium |  | no | 0 | confirmed |
| TP-F1 | `apps/server/src/mcp/toolkits/thread/tools.ts:79` | 3: behavior-smuggling in a tool description (conversational and turn-policy rules inside t | move | medium |  | yes | 290 | rejected |
| TP-F2 | `apps/server/src/mcp/toolkits/pullRequests/tools.ts:27` | 2: instructions that contradict each other (tool description vs always-loaded runtime text | rewrite | high |  | yes | -80 | confirmed |
| TP-F3 | `apps/server/src/mcp/toolkits/pullRequests/tools.ts:283` | 3: behavior-smuggling / scolding cross-reference (a link_pull_request usage rule inside a  | remove | medium |  | no | 105 | confirmed |
| TP-F4 | `apps/server/src/mcp/toolkits/decision/tools.ts:50` | 3: over-steered trigger (cost-booster plus a broad 'use it whenever you would reason at le | rewrite | medium |  | yes | 70 | confirmed-with-change |
| TP-F5 | `apps/server/src/mcp/toolkits/thread/tools.ts:153` | 3: under-described one-liner (says nothing about the effect, the threadId default or the f | rewrite | medium |  | no | -75 | confirmed |
| TP-F6 | `apps/server/src/mcp/toolkits/thread/tools.ts:217` | 1d: migration-relative phrasing ('existing ... command/rules') that describes the implemen | rewrite | medium |  | no | 230 | confirmed-with-change |
| TP-F7 | `apps/server/src/mcp/toolkits/machines/tools.ts:16` | 3: embedded protocol and user-conversation steering spread through a contract (three separ | rewrite | medium | gate | yes | 300 | confirmed-with-change |
| TP-F8 | `apps/server/src/mcp/toolkits/machines/tools.ts:66` | 3: structural, tools that are invalid for the caller are exposed (same for studio_file_off | flag | medium |  | no | 0 | confirmed |
| UI-01 | `apps/server/src/mcp/toolkits/html/tools.ts:106` | 3: embedded protocol / teaching material in tool description (worked API reference) | move | medium |  | yes | 2600 | confirmed-with-change |
| UI-02 | `apps/server/src/mcp/toolkits/html/tools.ts:33` | 3: contract/behaviour mismatch (Group 2 volatile specifics: paths that do not resolve from | rewrite | high |  | yes | 95 | confirmed |
| UI-03 | `apps/server/src/mcp/toolkits/chrome/tools.ts:136` | 2: instructions that contradict each other (chrome_type vs chrome_sign_in_needed line 193: | flag | high | gate | yes | 0 | confirmed |
| UI-04 | `apps/server/src/mcp/toolkits/computer/tools.ts:78` | 1c padding: duplicate of an owner gate that disagrees with its source (omits 'organization | remove | medium | gate | no | 135 | confirmed-with-change |
| UI-05 | `apps/server/src/mcp/toolkits/environment/tools.ts:44` | 3: contract/behaviour mismatch (ambiguous limit on the wrong tool) | rewrite | high |  | yes | -80 | confirmed |
| UI-06 | `apps/server/src/mcp/toolkits/previewControls/tools.ts:30` | 3: under-described parameters (no description) | add | medium |  | yes | -120 | confirmed |
| UI-07 | `apps/server/src/mcp/toolkits/attachment/tools.ts:54` | 3: under-described parameters (no description; default target unstated) | add | medium |  | yes | -130 | confirmed-with-change |
| UI-08 | `apps/server/src/mcp/toolkits/projectConnections/tools.ts:29` | 3: under-described (vague purpose, no when-to-use, skill parameter has no description) | add | medium |  | yes | -230 | confirmed |
| UI-09 | `apps/server/src/mcp/toolkits/computer/tools.ts:63` | 2: approval gate (owner gate: spend, outward messages, security) | flag | low | gate | no | 0 | confirmed |
| H-ADV-1 | `apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts:1424` | H4: what the model is told differs from what the harness does (increment 1371 AC-11: a Cla | rewrite | high |  | yes | 960 | confirmed-with-change |
| H-ADV-2 | `packages/shared/src/advisor.ts:434` | H4: prompt sentence untrue of the harness | rewrite | medium |  | yes | -60 | confirmed-with-change |
| H-ADV-3 | `apps/server/src/mcp/toolkits/orchestrator/tools.ts:112` | 3: exact duplicate of the <advisor> paragraph in an always-loaded tool description | remove | medium |  | no | 190 | confirmed |
| H-ADV-4 | `apps/server/src/mcp/McpToolMeta.ts:24` | H1: every tool loaded in every session | flag | medium |  | yes | 1000 | confirmed |
| H-USE-1 | `apps/server/src/mcp/OrchestratorMcpService.ts:3832` | H3: usage reading shown to the model (answer to question 2) | flag | low |  | yes | 150 | confirmed |
| H-CMP-1 | `packages/contracts/src/settings.ts:1069` | H4: compaction trigger (at or above the API default, no measurement recorded) | measure | low |  | no | 0 | confirmed |

## Checked and found clean

**runtime-text**

- Group 1a: no all-caps MUST/NEVER/ALWAYS/CRITICAL/IMPORTANT, no '!!', no 'try to/if possible' hedges in RuntimeInstructions.ts, StudioOrchestrationInstructions.ts, advisor.ts guidance, agentInstructions.ts or the Pi extension text
- Group 1b: no think-step-by-step, scratchpad, think-less or show-your-reasoning text anywhere in the runtime surface (no reasoning_extraction risk)
- Group 1d/2 history narratives: incident dates and increment numbers appear only in code comments, never in model-facing strings
- Volatile specifics verified: `specweave-studio checks run` / `checks copy --ref` exist (apps/server/src/cli/checks.ts:393, 519-521); `specweave-studio db query` / `db snapshot` exist (apps/server/src/cli/db.ts:69, 92); advisor guidance 'Consults are limited per run' matches maxConsultsPerRun (apps/server/src/mcp/AdvisorConsult.ts:228-249). The advisor tool description at tools.ts:112 says 'per turn', which is that surface's issue
- Keep-list 11: StudioOrchestrationInstructions.ts:37 ('make one direct call ... before concluding they are missing') and :49 ('call preview_open before concluding that the browser is unavailable') name what to try before giving up; keep
- ADVISOR_GUIDANCE timing lines (advisor.ts:435-438) name when to consult and how to settle disagreement; not a generic verification ritual
- <writing> block (RuntimeInstructions.ts:170-177): 'short sentences, one idea each, active voice' matches the report text the Fable 5.2 guidance itself recommends; provenance documented (unslop, MIT); not flagged
- ACP Default/Plan mode texts (StudioOrchestrationInstructions.ts:56-62) are plain and scoped
- Agreeing duplicates left as working redundancy: secret rule StudioOrchestrationInstructions.ts:32 vs request_secret description tools.ts:213 (keep both: always-loaded plus point of use); Blockers paragraph in REPORT_RULES (RuntimeInstructions.ts:220) vs detailed style line 240 (they agree, and the parser accepts 'Blockers: none' per packages/shared/src/reportDocument.ts:407-415); 'put long ... in a file' in REPORT_RULES line 221 vs concise line 233
- WORKER_SUBAGENT_LINE (line 11) and the copy at line 23 are one string used for .replace(); the model sees only one
- Gated rules kept unchanged: cloud deletion (RuntimeInstructions.ts:147), headless browser (128), statev2.sqlite (agentInstructions.ts:44), coordinator role (StudioOrchestrationInstructions.ts:15), review approval (33)
- CodexDeveloperInstructions.ts plan-mode text (lines 41-169) is Codex/GPT-only upstream text and outside the Claude target, apart from the conflict in RT-7

**orchestrator-tools**

- advisor (tools.ts:112): contract only (purpose, focus param, result states, consult limit); no protocol to move.
- task_cancel, list_scheduled_tasks, update_scheduled_task, delete_scheduled_task (tools.ts:150, 176, 189, 201): plain contract descriptions.
- schedule_task (tools.ts:162): the schedule-shape examples pin a format-sensitive input (OpenCode string-serialization compatibility, orchestratorMcp.ts:180-198), so keep-list item 7 applies. At 2,599 characters it fits under the observed truncation point.
- request_secret (tools.ts:213): 'NEVER returned to you' is a contract statement, not steering. The 'never ask in chat' clause agrees with runtime line 32 (working redundancy).
- studio_thread_list, studio_thread_read, studio_thread_update, studio_thread_send, studio_thread_wait, studio_threads_wait, studio_thread_interrupt, studio_threads_stop_all, studio_threads_continue_all, studio_thread_migrate, studio_handoff_ready_list, studio_thread_continue_here (tools.ts:273-426): contract and failure modes; 'Use only when the user asks' lines are legitimate when-to-use text.
- orchestrator_capabilities (tools.ts:80): contract plus pagination mechanics.
- delegate_task parameter descriptions (orchestratorMcp.ts:360-394; target fields 234-268; taskClass 324; taskLane 355): contract-accurate; target.effort matches the schema filter at 272-282.
- Fable 5.2 'Limit unneeded subagents' guidance: delegate_task has no delegate-by-default mandate (the routing is a when-to-use rule), so no subagent-description rewrite is proposed without observed over-delegation.
- Pressure-language scan: no CRITICAL/IMPORTANT/MUST boosters in this surface. Caps appear only as STRUCTURED OBJECT/NEVER/ORDINARY TOP-LEVEL/THIS and mark contract terms.

**project-tools**

- studio_project_create (:137) is long but contract-heavy. 'Create a project only for the user's own work...' is legitimate when-not-to-use text, so keep it.
- studio_project_update (:155) and studio_project_request (:167): the user-approval rules (move, archive, delete, change_model, add_folder, 'Ask only when the user asked for the change') are owner gates and agree with each other. 'End your turn after calling' is async contract.
- studio_project_request (:167) refuses home, the filesystem root and ~/.ssh: a contract caveat, keep.
- needs field (:375): the Mac-build protocol is deliberately pointed at by runtime StudioOrchestrationInstructions.ts:27 and pinned by StudioOrchestrationInstructions.test.ts:133-150. It is a fragile multi-machine sequence (keep-list 3).
- machine field (:361): 'call studio_machine_list first and name only a ready machine' describes refusal behavior, so it is contract.
- request_specweave_setup (:649): its own 'Never run specweave create-increment' is the rule's natural home. Keep it there; it is removed only from studio_thread_launch (PT-1).
- studio_project_list (:86), studio_project_read (:105), studio_project_clone (:221), studio_model_preference (:637): plain contract, no steering found.
- studio_route_targets (:539): 'Call it before studio_project_route when the owner is not already certain' is a when-to-use line, fine.
- Result-field 'Tell the user' notes (:312, :482, :488, :494, :516) are short and tied to specific fields. They are acceptable result handling.
- JSDoc comments with increment numbers (:109, :116, :520) are code comments, not sent to the model.
- No MUST/ALWAYS shouting beyond 'TOP-LEVEL' and 'NOT' in :351, which PT-1 covers. No worked dialogue examples.

**thread-pr-tools**

- worktree/tools.ts:33,48,66,81: worktree handoff, status, add_repository and list are contract and mechanics (turn ends after handoff, continuationPrompt, the 8-repository cap, refusals). Keep.
- pullRequests/tools.ts:301: watch_pull_request is long but almost all contract (poll interval, wake events, end conditions, subagent restriction). 'call unwatch_pull_request first' agrees with RuntimeInstructions.ts:155 (keep-list 8).
- fileTransfer/tools.ts:41: the 'Never ask the user to enable SSH...' and 'rebuild instead' lines duplicate StudioOrchestrationInstructions.ts:28 but agree with it. Outside MCP clients without runtime text need them, so leave (keep-list 8). 'Never read, print or paste a secret' is a security control (keep-list 12).
- coordinatorMessage/tools.ts:17,39: 'cannot grant consent' and 'informs, never steers' are injection and consent controls. Keep.
- thread/tools.ts:36: studio_thread_organize self-settle rules ('Do not claim the thread is resolved without settled-state readback') guard a real false-claim failure. Keep.
- thread/tools.ts:75-78: record_delivery evidence and obligation contract, including 'do not resume Stop or authorize deletion'. Keep as contract or gate.
- thread/tools.ts:240: studio_thread_configure 'this is the way, not delegate_task' sits in the preferred tool's own description and agrees with StudioOrchestrationInstructions.ts:24. Keep.
- thread/tools.ts:296: studio_thread_search ranking, scope and no-exhaustiveness caveats are contract.
- specweave/tools.ts:84-190: all five SpecWeave tools are tight contract (commands run, ownership refusal, idempotent retry semantics, what is not done).
- No MUST/ALWAYS/CRITICAL booster capitals, worked examples or fake dialogue in any description on this surface.

**ui-tools**

- chrome/tools.ts: the chrome_click cloud-deletion sentence (line 128) matches the runtime cloud_resources list word for word and adds contract (the app holds the click on known consoles and shows a confirm card). It is working redundancy, so keep it.
- chrome/tools.ts: the USER_CHROME suffix repeats on all 14 chrome_* descriptions. Each deferred tool loads on its own, so the repetition is acceptable.
- chrome/tools.ts: chrome_profiles states a routing preference for its own tool and the pairing fallback, and does not scold rival tools. chrome_peer is clearly marked not for agents. chrome_sign_in_needed is a full contract (statuses, 4-minute wait, clientRequestId).
- computer/tools.ts: 'Take a screenshot afterwards' and 'take another screenshot to confirm' are legitimate. ComputerToolActionResult returns no image, so the action result cannot confirm the outcome. The iPhone Mirroring scroll and type limits are contract.
- preview/tools.ts: the inline JSON argument shapes (preview_navigate, preview_resize, preview_press) pin parameter formats. The snapshot cap, ref refresh rules, 64 KB evaluate cap and 50 MiB recording cap are contract. No boosters.
- office/tools.ts: the sheet_write formula and function list, the revision and merge semantics, and well-described nested parameters are contract. 'Compute totals with formulas' carries its reason.
- google/tools.ts: the propose_send and send_draft approval flow is enforced in code ('SpecWithCode checks their answer'). The UNTRUSTED and ACCOUNT_NOTE suffixes are contract. Undescribed parameters (query, timeMin/timeMax, text, modifiedAfter) are explained in the tool text.
- design/tools.ts and designSystems/tools.ts: complete contracts (operations, revision conflicts, owner rules, review flow). 'Check your work with it after design_apply' names a visual check the JSON result does not give.
- device/tools.ts: a deliberately small surface with a clear handoff to the agent-device CLI.
- report/tools.ts and resetAnnouncements/tools.ts: full contracts with described parameters. The source-trust rules in the reset tool are policy with reasons.
- projectKnowledge, projectMemory and projectPlan tools.ts: paging, revision, superseded-status and trust caveats are contract. The memory_write naming and size rules are enforced server-side.
- Group 3 signals: no CRITICAL/MUST/ALWAYS boosters, worked dialogue or fake turns anywhere in the surface.

**harness-code**

- Question 3 (problem report): unattended and scheduled threads already have a path that reaches a person. The always-loaded runtime text tells every thread to end with a **Blockers:** paragraph for a step only the user can take (provider/RuntimeInstructions.ts:220), and the app parses it into Needs you (packages/shared/src/reportDocument.ts:394-413, attentionAsk.ts:40). ask_user also marks the thread as needing the user. None of the three named tools is a broken-task report tool. studio_coordinator_message is coordinator-only and goes to another machine (mcp/toolkits/coordinatorMessage/tools.ts:39). studio_project_request is limited to archive, move, add_folder and change_model approval cards (mcp/toolkits/project/tools.ts:167). schedule_task only creates routines (mcp/toolkits/orchestrator/tools.ts:162). Because a path exists, the 'Worth adding - report tool' piece is not proposed. One small note for the owner: the Blockers rule does not say to leave out secret values and file contents.
- Question 2 (usage): no usage percentage, remaining-context count or token countdown is written into the system prompt or injected turns. runtime_info names only the harness, model and effort (RuntimeInstructions.ts:298). The Claude systemPrompt append is workflowPolicy.instructions only (ClaudeAdapterV2.ts:1393-1400). The 'Hit N% of Claude on <machine>' line (orchestration-v2/MachineLimitHandoff.ts:676-678) goes to the handoff transfer trigger and the thread's move-link note (LimitHandoffAdapter.ts:79-97, handoff/handoffLine.ts:53-82). Grep found no route from it into a prompt.
- Advisor guidance is kept out of native subagents (provider/ClaudeWorkflowPolicy.ts:233-234) and out of advisor children (packages/shared/src/advisor.ts:448). Advisor children also have Claude's built-in advisor switched off (advisor.ts:413).
- With the thread advisor on and the studio route chosen, the built-in advisor is switched off through CLAUDE_CODE_DISABLE_ADVISOR_TOOL (claudeModelOptions.ts:233-234), so AC-11 holds on that route. The double-advisor problem exists only on the built-in route (H-ADV-1).
- With the app advisor setting off and no thread choice, the adapter passes nothing (RuntimePolicy.ts:304-305) and no <advisor> paragraph is sent (advisor.ts:449). Only the person's own Claude setting applies, as AC-11 specifies.
- Thinking is sent as {type:'adaptive', display:'summarized'} (ClaudeAdapterV2.ts:1367-1369). No disabled thinking and no budget_tokens appear in the Claude path, so nothing is rejected on Opus 5.5 or Fable 5.2.
- Sub-agent model: Fable threads run their native subagents on claude-opus-5-5 (ClaudeAdapterV2.ts:1427-1449), which matches the Fable 5.2 note on checking subagent cost.
- Completion promises are real. The advisor's 'working' result says advice arrives as the next message (AdvisorConsult.ts:264-265), and async delegate_task results wake the thread. Neither is a poll loop or a notification that is never sent.
- Owner gates in the always-loaded runtime text were not proposed for change: cloud_resources (RuntimeInstructions.ts:146-148), browser_automation (127-129), heavy_checks (135-137), the coordinator role line (StudioOrchestrationInstructions.ts:15) and the review-approval line (StudioOrchestrationInstructions.ts:33).
- The prompt cache TTL is 1h for regular threads and 5m for advisor consults (ClaudeAdapterV2.ts:8692-8693). preserveWarmRoute keeps the advisor route while the cache is warm (ClaudeAdapterV2.ts:8716-8721), so route flips do not break a warm cache.

## Details

### RT-1: confirmed

`packages/shared/src/advisor.ts:434`, 2: Volatile specifics (claim contradicted by repository)

Quoted text:

> A stronger model can review your work on request.

Proposal:

"Another model, or a fresh read by the same model, can review your work on request. If your tool list has a built-in `advisor` tool, use that; otherwise call the studio-code `advisor` tool. Neither needs arguments." The code contradicts "stronger". preferredAdvisor (advisor.ts:272-283) gives a thread on the head model the same model as its advisor. claudeAdvisorPairAllowed (advisor.ts:265-270) accepts equal capability. advisorOrder (advisor.ts:106-113) is the saved model and then the Complex track, not a strength order, so the studio-code advisor can be weaker than the thread. The advisor tool description at apps/server/src/mcp/toolkits/orchestrator/tools.ts:112 ("Asks a stronger model") repeats the same claim and needs the same fix.

Verifier: The quote is at advisor.ts:434. The code contradicts "stronger". preferredAdvisor (advisor.ts:272-283) has the head model advise itself, and claudeAdvisorPairAllowed (265-270) accepts equal capability. advisorOrder (106-113) is the saved model followed by the Complex track, so the studio-code advisor can be weaker than the thread. tools.ts:112 repeats "Asks a stronger model" and needs the same fix. No keep-list item protects a false claim.

### RT-2: confirmed

`apps/server/src/orchestration-v2/Adapters/piStudioMcpExtensionSource.ts:366`, 1d: Tool-use discouragement + 3: prose that shadows the tool list; 2: conflicting instructions

Quoted text:

> promptGuidelines: [
>             `Use ${registeredName} from the studio-code MCP server when the user asks for SpecWithCode orchestration that this tool covers.`,
>           ],

Proposal:

Delete the promptGuidelines property (lines 366-368) and keep promptSnippet and description. The same sentence is written into Pi's system prompt once for each studio-code tool (144 Tool.make entries under apps/server/src/mcp). It limits every tool to "when the user asks for SpecWithCode orchestration", which conflicts with rules that need these tools without being asked: the coordinator line (StudioOrchestrationInstructions.ts:15, "your next call starts a worker with `delegate_task`"), review rounds that "start by itself" (line 33) and the preview/device tools, which are not orchestration. The conflict holds on every model Pi runs, so removing the sentence is safe on any provider.

Verifier: The quote is at piStudioMcpExtensionSource.ts:366-368. It is generated once per tool, and it limits every tool to cases where the user asks, which conflicts with the coordinator line (StudioOrchestrationInstructions.ts:15) and review rounds that start by themselves (line 33). description and promptSnippet keep all the contract. Not verified: whether Pi actually writes promptGuidelines into the system prompt. The worktree has no node_modules for @earendil-works/pi-coding-agent, so the 18000-character saving is unverified.

### RT-3: confirmed-with-change

`apps/server/src/provider/RuntimeInstructions.ts:231`, 1d: Update suppressors ("don't narrate") + 1f: numeric output ceilings, removed together

Quoted text:

> - Lead with the result. Skip narration, restating the request and closing recaps.
> - Answer a simple question in 1-3 plain sentences; ... (line 190: "lead with the visual that explains the result fastest, then 1-3 sentences.")

Proposal:

Line 231: "- Lead with the result. Skip restating the request and closing recaps." Line 232: "- Answer a simple question in a few plain sentences; lead anything with more than one part with a diagram or table. Give full detail when asked." Line 190: "The user's attention is scarce and tokens are cheap: lead with the visual that explains the result fastest, then a short explanation." On Fable 5.2 and Opus 5.5, notes written between tool calls come back as progress-update thinking blocks, and a "skip narration" line makes long turns go quiet. Re-test whether the UI shows enough updates after removing it. The 1-3 sentence clamps are a numeric ceiling of the same pattern. The comment at lines 180-188 records this as an owner rule from December 9, 2026, so the owner may decline the numeric part.

Verifier: The quotes are at RuntimeInstructions.ts:231, 232 and 190. Dropping "narration" is the update-suppressor fix the rubric supports on Fable 5.2 and Opus 5.5. The 1-3 sentence ceilings belong to the concise mode the user selected. Line 190 also sits in the block the comment at 180-188 records as Anton's standing rule of December 9, 2026. Those are a user preference and an owner rule, so they should be flagged, not rewritten.

Contract the proposal would lose: The rewrite of lines 190 and 232 would drop the user-selected concise length bound ("1-3 sentences") that the owner set as a standing rule.

Corrected proposal:

Rewrite line 231 only: "- Lead with the result. Skip restating the request and closing recaps." Leave lines 232 and 190 as they are. Flag the "1-3 sentences" ceilings for the owner to decide.

### RT-4: confirmed-with-change

`apps/server/src/provider/StudioOrchestrationInstructions.ts:28`, 1c: Padding (repetition in one rule) + 2: ambiguity against line 32 (request_secret)

Quoted text:

> - A file on another machine: rebuild it when its sources and toolchain are here and that is cheap; otherwise use `studio_file_transfer`, never SSH, chat or logs — and never ask to enable SSH, Remote Login, Tailscale, AirDrop, `scp`, or `rsync` between SpecWithCode machines. It is also the only route for secrets, and sends files ahead of a launch or move. If it refuses (access, size, or folder), do not fall back to SSH/Remote Login: ...

Proposal:

"- A file on another machine: rebuild it when its sources and toolchain are here and that is cheap; otherwise use `studio_file_transfer`, which also sends files ahead of a launch or move and is the only route for moving a secret between machines. Never move files over SSH, chat or logs, and never ask to enable SSH, Remote Login, Tailscale, AirDrop, `scp` or `rsync` between SpecWithCode machines. If `studio_file_transfer` refuses (access, size or folder), end your turn naming the file, machine and refusal so your coordinator sends it or resolves it." This states the SSH ban once instead of twice. It also scopes "the only route for secrets", which as written can be read against line 32 ("for a secret with `request_secret`").

Verifier: The quote is at StudioOrchestrationInstructions.ts:28. Scoping "the only route for secrets" to moving a secret between machines removes a real ambiguity against line 32 (request_secret). But the explicit "do not fall back to SSH/Remote Login" in the refusal case sits exactly where the model is tempted to break the rule, so it is a prohibition worth keeping (keep-list 5). Keep that clause.

Contract the proposal would lose: The original proposal drops the explicit no-SSH/Remote Login fallback at the moment of refusal.

Corrected proposal:

- A file on another machine: rebuild it when its sources and toolchain are here and that is cheap; otherwise use `studio_file_transfer`, which also sends files ahead of a launch or move and is the only route for moving a secret between machines. Never move files over SSH, chat or logs, and never ask to enable SSH, Remote Login, Tailscale, AirDrop, `scp` or `rsync` between SpecWithCode machines. If `studio_file_transfer` refuses (access, size or folder), do not fall back to SSH or Remote Login: end your turn naming the file, machine and refusal so your coordinator sends it or resolves it.

### RT-5: confirmed-with-change

`apps/server/src/orchestration-v2/Adapters/piStudioMcpExtensionSource.ts:323`, 2: Instructions that disagree across providers (rule missing on one route)

Quoted text:

> systemPrompt: [
>       event.systemPrompt,
>       responseStyleInstructions(),
>       MEDIA_INSTRUCTIONS,
>       HEADLESS_INSTRUCTIONS,
>       CLOUD_RESOURCES_INSTRUCTIONS,
>       ...(hasStudioMcp ? [...] : []),

Proposal:

Pi threads never receive LIVE_DATABASE_INSTRUCTIONS (packages/contracts/src/agentInstructions.ts:44, the never-touch-statev2.sqlite gate), <heavy_checks> (RuntimeInstructions.ts:135), <pull_requests> (RuntimeInstructions.ts:154) or the user's Settings > Agents text. PiAdapterV2.ts and piStudioMcpInjection.ts pass no agentInstructions, and agentInstructions.ts:40 says the database rule is "Added to every agent's instructions". Owner decision: export STUDIO_HEAVY_CHECKS_INSTRUCTIONS and the pull-request block, then add them and LIVE_DATABASE_INSTRUCTIONS to this array, or confirm Pi is exempt. This adds a gate rule, so it is flagged, not proposed as a diff.

Verifier: The systemPrompt array starts at line 323, not 322. It holds only response style, media, headless, cloud and orchestration/advisor text. Nothing in PiAdapterV2.ts passes agentInstructions: RuntimePolicy.ts:344 builds them with withServiceInstructions, but only the Claude, Codex, ACP, OpenCode and Cursor adapters use them. So Pi misses LIVE_DATABASE_INSTRUCTIONS, heavy_checks, pull_requests and Settings > Agents text. One correction: STUDIO_HEAVY_CHECKS_INSTRUCTIONS is already exported (RuntimeInstructions.ts:135); only PULL_REQUEST_LINKING_INSTRUCTIONS (line 154) is module-private. Keep it as a flag because it adds a gate rule.

Corrected proposal:

Flag for the owner: Pi threads never receive LIVE_DATABASE_INSTRUCTIONS (packages/contracts/src/agentInstructions.ts:44, the gate that forbids touching statev2.sqlite), <heavy_checks> (RuntimeInstructions.ts:135, already exported), <pull_requests> (RuntimeInstructions.ts:154, not exported) or the user's Settings > Agents text. Owner decision: import STUDIO_HEAVY_CHECKS_INSTRUCTIONS and LIVE_DATABASE_INSTRUCTIONS, export and import the pull-request block, and add them to this array (with agentInstructions passed through), or confirm Pi is exempt.

### RT-6: confirmed

`apps/server/src/provider/StudioOrchestrationInstructions.ts:47`, 2: Instructions that contradict each other (vs RuntimeInstructions.ts:128 headless rule)

Quoted text:

> When it exposes `preview_*` tools, prefer those tools for browser navigation, inspection, interaction, screenshots, and recordings.

Proposal:

RuntimeInstructions.ts:128 says "Run every automated browser check, screenshot, recording and scraper headless ... Never fall back to a visible browser". This block sends screenshots and recordings to the preview, which ServerBrowser.ts:747 mounts as a visible <webview> in the desktop app when one is open. Codex and ACP threads load both texts. Owner decision, because the headless rule is a gate: say in one of the two texts whether the SpecWithCode preview counts as the approved route, for example "The SpecWithCode preview tools satisfy this rule."

Verifier: The quote is at StudioOrchestrationInstructions.ts:47. CodexDeveloperInstructions.ts and the ACP prompt (line 110) load this block alongside the <browser_automation> headless rule at RuntimeInstructions.ts:128. ServerBrowser.ts:745-748 says tabs render in the desktop <webview> instead of headless when an app is attached. The conflict is real and touches a gate, so a flag is correct.

### RT-7: confirmed

`apps/server/src/provider/CodexDeveloperInstructions.ts:181`, 2: Instructions that contradict each other (vs RuntimeInstructions.ts:220 REPORT_RULES and StudioOrchestrationInstructions.ts:32)

Quoted text:

> ask the user directly with a concise plain-text question. Never write a multiple choice question as a textual assistant message.

Proposal:

Codex threads also get REPORT_RULES ("end with a paragraph opening **Blockers:** that asks the one question, with the options and your recommendation") and the orchestration line "Ask the user with `ask_user`". The Codex text bans a textual options question and points to plain text instead of ask_user. This affects GPT models on Codex only. The changing passage is a prohibition, so it is flagged. Suggested wording if the owner agrees: "If you must ask, use `ask_user` when it is listed; otherwise end with the **Blockers:** paragraph your response style describes."

Verifier: The quote is at CodexDeveloperInstructions.ts:181. "Never write a multiple choice question as a textual assistant message" conflicts with REPORT_RULES ("**Blockers:** ... with the options and your recommendation") and with the ask_user line at StudioOrchestrationInstructions.ts:32. It affects Codex only. A flag is appropriate because the text is a prohibition.

### RT-8: confirmed

`apps/server/src/provider/StudioOrchestrationInstructions.ts:15`, 1d: Standing delegation mandate (owner gate) + 1a booster "however small it looks"

Quoted text:

> You are this project's coordinator: you route work, you do not do it. ... Never use native subagents, native workflows, or your own file, shell, edit or web tools for that work, however small it looks.

Proposal:

This is an owner gate, so keep it. On Claude it matches how the harness divides tools: ClaudeWorkflowPolicy.ts:170-183 removes Agent, Task, Workflow, Bash, Read, Edit, Write, Glob, Grep, WebFetch and WebSearch from coordinators, so the prohibition is enforced in code there. On Codex, Pi, OpenCode, Cursor and ACP it is prose only. If the owner wants it to hold on those providers, enforce it in code there too. "however small it looks" is a booster the Claude route does not need; the owner decides whether to keep it for the other providers.

Verifier: The quote is at StudioOrchestrationInstructions.ts:15. CLAUDE_COORDINATOR_DISALLOWED_TOOLS (ClaudeWorkflowPolicy.ts:170-183) enforces the rule on Claude. It also lists NotebookEdit, which the finding omits. Codex, OpenCode and Cursor show no matching tool restriction, so the rule is prose there. The text is an owner gate and the action is flag, so this is correct.

### RT-9: confirmed-with-change

`apps/server/src/provider/StudioOrchestrationInstructions.ts:53`, Agreeing duplicate of an owner gate (cloud deletion)

Quoted text:

> confirm with the user before payments, purchases, sending messages, changing passwords, or deleting or shutting down a cloud project, account, billing account, domain or OAuth app.

Proposal:

Three copies agree: RuntimeInstructions.ts:147 (<cloud_resources>, always loaded on every provider including Pi via piStudioMcpExtensionSource.ts:328), this line (Codex and ACP browser block only), and the ask_user description at apps/server/src/mcp/toolkits/orchestrator/tools.ts:244 ("deleting or shutting down a cloud project, account, billing account, domain or OAuth app (even one you just created)"). Keep RuntimeInstructions.ts:147 as the canonical copy. You may remove the cloud clause from the ask_user description (tools.ts:244), because the rule stays in always-loaded runtime text and already names ask_user. This line is not a tool description, so whether its copy stays is the owner's call.

Verifier: The quotes are at StudioOrchestrationInstructions.ts:53 and tools.ts:244, and they agree with <cloud_resources> at RuntimeInstructions.ts:147. Keep-list 8 says agreeing, functioning redundancy is not cruft. In ask_user, the cloud clause is also part of the tool's when-to-use list next to spend, posts, payments, auth and migrations. Removing only that clause would leave the list inconsistent and weaken routing at the moment of asking. Flag without proposing any removal.

Contract the proposal would lose: Removing it from ask_user drops a case from the tool's enumerated list of user-only decisions, which is part of its when-to-use contract.

Corrected proposal:

Flag only: the three copies (RuntimeInstructions.ts:147, StudioOrchestrationInstructions.ts:53, tools.ts:244) agree and need no change. Keep all of them; RuntimeInstructions.ts:147 is the canonical copy.

### RT-10: rejected

`apps/server/src/mcp/toolkits/orchestrator/tools.ts:94`, Agreeing duplicate of an owner gate (review rounds)

Quoted text:

> Review rounds start automatically: never ask the user to approve a review, a re-review or another round.

Proposal:

Remove this sentence from the delegate_task description and keep "Rounds are counted per branch; ...". The rule stays at StudioOrchestrationInstructions.ts:33, which the comment at lines 6-8 places there deliberately because harnesses shorten tool descriptions. The ask_user copy at tools.ts:244 sits where the model is about to ask, so keep it. Caveat: Cursor workers get the orchestration text only in their first prompt (studioOrchestrationPromptForFirstRun, runOrdinal === 1), so after compaction the tool copy may be the only one left there. Drop this hunk if Cursor matters.

Verifier: The quote is at tools.ts:94. It is an agreeing duplicate of an owner rule and works as intended (keep-list 8). The finding's own caveat shows it may be the only copy left on Cursor after the first run. It touches a gate yet proposes removal rather than a flag.

Contract the proposal would lose: After compaction, Cursor workers may have no copy of the never-ask-to-approve-review-rounds rule left.

### RT-11: rejected

`apps/server/src/provider/RuntimeInstructions.ts:232`, 1c: Padding / agreeing duplicate within one assembled prompt

Quoted text:

> lead anything with more than one part with a diagram or table.

Proposal:

Line 191 of <presentation> already says "Prefer a diagram to a paragraph whenever the result has more than one part." Both blocks always load together in the concise style. Keep the <presentation> copy, which is shared by both styles, and cut line 232 to "- Answer a simple question in a few plain sentences. Give full detail when asked." (This combines with RT-3 on the same line.)

Verifier: Line 232 and line 191 agree. Keep-list 8 says functioning redundancy that causes no errors stays. The detailed style carries its own parallel line ("Open long answers with a diagram or table"), so the concise copy is deliberate. The proposal also folds in RT-3's "a few plain sentences" change, which was not confirmed.

### RT-12: confirmed

`apps/server/src/provider/RuntimeInstructions.ts:235`, Agreeing duplicate (rule restated into every brief)

Quoted text:

> - Ask workers and subagents you brief to report the same way.

Proposal:

Every SpecWithCode child already gets the same response_style block from buildRuntimeInstructions. Claude native subagents get it through append-subagent-system-prompt (ClaudeWorkflowPolicy.ts:245). So on those routes this line only makes the parent copy the rules into each brief. It may still matter for Codex spawn_agent children and Gemini or other native subagents, which this audit could not confirm receive the block. The same applies to "Pass this rule to agents you delegate to" at lines 128 and 147, but those are gates and stay. Owner decision: remove line 235 and line 242 if every subagent route gets the block.

Verifier: The quote is at RuntimeInstructions.ts:235, with the same line at 242 in the detailed style. ClaudeWorkflowPolicy.ts:245 passes the full runtime instructions, response_style included, to Claude native subagents. It is unverified for Codex spawn_agent and other native subagents. A low-confidence flag is appropriate.

### OT-F1: confirmed-with-change

`apps/server/src/mcp/toolkits/orchestrator/tools.ts:94`, 3: embedded protocol in tool description (review-round workflow, title advice, briefing style, mode/timeout restated)

Quoted text:

> Most changes need 1 or 2 rounds (auth, security, fleet sync and migrations up to 4); stop reviewing once the verdict is ship or only medium and low findings remain. A loop guard ends a review that does not converge (documentation after 4 rounds, a standard change after 6, high-risk work after 8): then settle the findings yourself or end your turn with them in your result for your coordinator. Pass title; it becomes the child thread's name and stays, so name the task's subject... End the task prompt by asking for a final result in your response style...

Proposal:

CONTRACT (stays): runs inside a thread; owned child; no parent history; when to use vs a native subagent; studio_thread_configure for a model change; target inheritance; unknown keys rejected; reviewer selection (owner gate, verbatim); review field; one call per round with its own clientRequestId and never studio_thread_send to childThreadId; app adds the last reviewed commit; rounds start without approval (owner rule, verbatim, pinned by tools.test.ts:27); already-reviewed and ceiling refusals start nothing; async wake-up. PROTOCOL (goes): 'then settle the findings yourself or end your turn...' is dropped because the refusal text says exactly this when it applies (apps/server/src/review/reviewRounds.ts:127-130). Title advice is dropped because the title param already carries THREAD_TITLE_RULE (orchestratorMcp.ts:81-84). The 'final result in your response style' line is dropped because RuntimeInstructions.ts:235/242 already say 'Ask workers and subagents you brief to report the same way'. The taskId and threadLink line is dropped because the threadLink field says it (orchestratorMcp.ts:405). The effort sentence is dropped because target.effort (orchestratorMcp.ts:265) and runtime line 31 cover it. The mode, timeout and waitTimedOut text is dropped because the mode, timeoutMs and waitTimedOut descriptions (orchestratorMcp.ts:377,382,487) cover it. 'so tell the user' is dropped because the skipped and warning fields say it (orchestratorMcp.ts:427,433). The increment text moves to F2. Full replacement for line 94 (with the lines 95-98 concatenation removed per F2):
"Needs an agent running inside a SpecWithCode thread. Starts one task in a SpecWithCode-owned child of this thread (a coordinator's child is a worker; any other thread's child is its subagent). The child gets only the task prompt, not this conversation's history. Use it for a model your native subagent tool does not offer (same provider included), for another provider, or when the child must be SpecWithCode-owned. It does not change this thread's model: use studio_thread_configure with continueWith for that. Provider, model, model options, runtime mode and interaction mode inherit unless target overrides them; unknown target keys are rejected. Reviews: pass taskClass 'review' and no model; the app picks the reviewer from the project's reviewer order (Settings > Adversarial review), from another model family than this thread's, narrowed by the increment's spec.md `## Review` policy, and refuses with each reason instead of substituting a same-family model. The result's review field names the reviewer and anything skipped. Name a model only when the user asks for that one. Each review round is a new delegate_task call with the original brief, the findings still open and your responses, and its own clientRequestId (stable across retries of that round), never a studio_thread_send to childThreadId; for an increment the app adds the last reviewed commit, so the reviewer reads only the change since it. Review rounds start automatically: never ask the user to approve a review, a re-review or another round. The app starts nothing, and says what to do instead, when the head commit was already reviewed or the branch reached its round ceiling (documentation 4, standard 6, high-risk 8); stop earlier once the verdict is ship or only medium and low findings remain. With mode='async' (default) the child's completion wakes this thread through a notification, so polling only costs turns; task_status reads it mid-turn."
That is 1,932 characters, down from about 4,220 for the whole concatenated description. The 'stop earlier once the verdict is ship' criterion stays because no other repository text states it. Update StudioOrchestrationInstructions.test.ts:46 ('call delegate_task again with the original brief'), :50 ('not the target for starting another delegated review round') and :123 ('not this round, its deadline or a PR number'). The dropped duplicates (effort, polling) stay in runtime lines 30-31. On Gemini and GPT first-prompt providers they may fall out after compaction.

Verifier: The quote is at tools.ts:94. Every cross-reference the finding relies on checks out: reviewRounds.ts:127-130 has the ceiling refusal text ('Decide it yourself... end your turn with the open findings in your result'); THREAD_TITLE_RULE is at orchestratorMcp.ts:81-84 and is the delegate_task title param (:367); C265, C377, C382, C405, C427, C433 and C487 say what the finding claims; RuntimeInstructions.ts:235/242 and StudioOrchestrationInstructions.ts:30-31 exist. The owner gates stay: reviewer selection is kept nearly verbatim, and 'never ask the user to approve a review, a re-review or another round' is kept, so the tools.test.ts:27 assertion still passes. The proposal does drop real contract. (1) 'Choose providers and models from orchestrator_capabilities' is gone from the tool, which leaves the model choice with no named source. (2) 'Rounds are counted per branch... so commit the fixes first' is lost; the refusal arrives only after a wasted call. (3) 'end the turn instead of polling' is softened to 'polling only costs turns'. That is weaker for Gemini and GPT, and runtime line 30 is a block-wait rule, not exactly this. The corrected text restores all three. 'Most changes need 1 or 2 rounds' is steering and may go.

Contract the proposal would lose: As proposed it drops: orchestrator_capabilities as the source of providers and models (only runtime line 23 keeps it); 'rounds are counted per branch' and 'commit the fixes first' before the next round; 'mode=wait blocks until completion or timeout' (only partly covered by the mode param); 'unless the user asks for a separate thread' on the model-change line; the expected round counts by risk (1-2, up to 4 for auth, security, fleet sync and migrations); and the directive 'end the turn instead of polling or spawning watchers', which is softened.

Corrected proposal:

Needs an agent running inside a SpecWithCode thread. Starts one task in a SpecWithCode-owned child of this thread (a coordinator's child is a worker; any other thread's child is its subagent). The child gets only the task prompt, not this conversation's history. Choose providers and models from orchestrator_capabilities. Use this for a model your native subagent tool does not offer (same provider included), for another provider, or when the child must be SpecWithCode-owned. It does not change this thread's model: use studio_thread_configure with continueWith for that, unless the user asks for a separate thread. Provider, model, model options, runtime mode and interaction mode inherit unless target overrides them; unknown target keys are rejected. Reviews: pass taskClass 'review' and no model; the app picks the reviewer from the project's reviewer order (Settings > Adversarial review), from another model family than this thread's, narrowed by the increment's spec.md `## Review` policy, and refuses with each reason instead of substituting a same-family model. The result's review field names the reviewer and anything skipped. Name a model only when the user asks for that one. Each review round is a new delegate_task call with the original brief, the findings still open and your responses, and its own clientRequestId (stable across retries of that round), never a studio_thread_send to childThreadId; for an increment the app adds the last reviewed commit, so the reviewer reads only the change since it. Review rounds start automatically: never ask the user to approve a review, a re-review or another round. Rounds are counted per branch and a commit is reviewed only once, so commit the fixes before the next round. The app starts nothing, and says what to do instead, when the head commit was already reviewed or the branch reached its round ceiling (documentation 4, standard 6, high-risk 8); stop earlier once the verdict is ship or only medium and low findings remain. With mode='async' (default) the child's completion wakes this thread through a notification, so end the turn instead of polling or spawning watchers; task_status reads it mid-turn.

### OT-F2: confirmed

`apps/server/src/mcp/toolkits/orchestrator/tools.ts:95`, 3: embedded protocol in tool description (increment policy concatenated into delegate_task, create_threads and studio_thread_launch; exact duplicate of StudioOrchestrationInstructions.ts:26)

Quoted text:

> INCREMENT_LAUNCH_INSTRUCTION + " " + SPECWEAVE_SETUP_INSTRUCTION + ' With increment "new" there it starts nothing and returns launched false, needs "specweave".'

Proposal:

Remove the concatenation at tools.ts:95-98 and :257-260 (and project/tools.ts:353, outside this surface). Move the parts that are not in runtime line 26 into the shared `increment` parameter description, which all three tools already use (orchestratorMcp.ts:332-333, used at :393, :526 and project/tools.ts:437). New text for OrchestratorMcpIncrementRef:
'SpecWeave increment for this work: an open increment number (NNNN) or full folder name, "new" when it must be planned first (anything past a small fix), or "none" for a question, a review or a small fix. Omitted, a worker inherits the increment its caller is bound to. A ref that does not resolve, or names a closed increment, launches nothing. In a project without SpecWeave, "new" starts nothing and returns launched false with needs "specweave"; call request_specweave_setup instead, and never run `specweave create-increment` there. Post the returned spec as [NNNN](<specPath>).'
The 'pass increment for feature work' rule and the request_specweave_setup rule stay in StudioOrchestrationInstructions.ts:26. Update tools.test.ts:14-22, which asserts that INCREMENT_LAUNCH_INSTRUCTION sits in each description, to assert it against the parameter schema instead. About 586 characters leave each of the two tools in this surface, and about 240 are added once to the parameter. On Gemini and GPT, check after the move that parameter descriptions are still read as well as the top-level description.

Verifier: The concatenation is at tools.ts:95-98 and :257-260, with INCREMENT_LAUNCH_INSTRUCTION at launchIncrement.ts:44-45 and SPECWEAVE_SETUP_INSTRUCTION at specweaveSetupRequest.ts:83-84. Runtime line 26 states the increment rule and the request_specweave_setup rule. OrchestratorMcpIncrementRef (orchestratorMcp.ts:329-333) is shared by delegate_task (:393), create_threads (:526) and studio_thread_launch (project/tools.ts:437). Keep-list 8 does not protect this duplicate, because it causes a real defect: the description is truncated (F3). The proposed parameter text keeps the parts runtime line 26 does not have: 'never run specweave create-increment there' and launched false with needs "specweave". tools.test.ts:14-22 must change, as the finding says.

Contract the proposal would lose: Nothing is lost if the parameter text is adopted as written. The 'never run `specweave create-increment`' rule moves from a top-level description into a parameter description, which non-Claude providers may weight less.

### OT-F3: confirmed

`apps/server/src/mcp/toolkits/orchestrator/tools.ts:97`, 3: contract/behaviour mismatch - contract pushed past a harness truncation by front-loaded protocol

Quoted text:

> In a project without SpecWeave, when the user asks for a plan, a spec or an increment, call request_specweave_setup and end your turn; never run `sp… [truncated]

Proposal:

The concatenated delegate_task description is about 4,220 characters. In this audit session's own Claude Code tool listing it was cut at about 4,096 with '… [truncated]'. So 'never run `specweave create-increment` there' and the return contract 'returns launched false, needs "specweave"' never reach Claude. StudioOrchestrationInstructions.ts:7-8 already notes that harnesses shorten long tool descriptions (1677). F1+F2 bring the description to 1,932 characters with contract first, which removes the cut. Add a unit test that keeps every orchestrator tool description under 4,000 characters. schedule_task (line 162) is 2,599 characters today and currently fits.

Verifier: The quoted truncation does not appear in the source file. It is harness output, and it is present in this verifier's own tool listing: the delegate_task description ends 'never run `sp… [truncated]'. So the SPECWEAVE_SETUP_INSTRUCTION tail and the 'returns launched false, needs "specweave"' contract do not reach Claude Code. The truncated text comes from line 97 (SPECWEAVE_SETUP_INSTRUCTION) and line 98, not line 94. The 1677 note on harness truncation is at StudioOrchestrationInstructions.ts:7-8. A length-guard test is a sound measure.

### OT-F4: confirmed-with-change

`apps/server/src/mcp/toolkits/orchestrator/tools.ts:244`, 3: behaviour-smuggling / prohibition stack in tool description (1c prohibition lists, 1a caps-free but stacked Nevers)

Quoted text:

> Never ask the user to relay internal agent messages or handoff receipts, or repeat an answered destination decision. Use supported thread messaging for internal coordination. ... Take the recommended option and go on. ... Never repeat the question in chat.

Proposal:

CONTRACT (stays): when to use, the user-only list (owner gate, verbatim), the not-for-process-steps list (owner rule, verbatim, pinned by tools.test.ts:28-31), the card layout, Needs you and the notification, returns at once, how the answer arrives, and links. STEERING (rewritten or removed): 'Take the recommended option and go on.' is removed. It sits between the process-step list and the card mechanics, and a model that reads it literally can pick its own recommended option instead of asking about a real user-only decision. The process-step sentence already says to proceed. The two relay sentences merge into one positive line. 'Never repeat the question in chat' becomes a plain reason. Full replacement:
"Ask the user a question you cannot answer from the request, the code or sensible defaults. Ask only a necessary user-only decision or external action, explaining the exact missing capability when relevant: spending money, a public post, a payment flow, an auth change, a data migration, discarding work that exists nowhere else, deleting or shutting down a cloud project, account, billing account, domain or OAuth app (even one you just created), or a physical check only they can do. Never ask them to approve a process step you can take yourself: a review, a re-review or another review round, merging a green pull request, a retry, a release the project's rules already allow, or continuing planned work. Internal coordination (relaying agent messages or handoff receipts, a destination decision already answered) goes through thread messaging, not this card. It shows a decision card in this thread: your question as the title, then lettered options (A, B, C) with a bold label and a one-line description, your recommended choice badged, and a 'reply in chat' link for a free answer. The thread shows as Needs you and the user is notified. This returns at once with status asked: the user's answer arrives as your next user message (the question, then the chosen label or their text), so end your turn or keep working on something else. The card already shows the question, so chat need not repeat it. Repository paths written as `path/to/file` and full URLs open from the card."
The existing tests keep passing. The relay rule is also stated in apps/server/src/mcp/toolkits/thread/tools.ts:79.

Verifier: The quote is at tools.ts:244, and the owner-gate lists are kept verbatim. Three parts of the proposal change meaning. (1) The relay prohibition 'Never ask the user to relay internal agent messages or handoff receipts, or repeat an answered destination decision' becomes 'goes through thread messaging, not this card'. That narrows a prohibition to the card, so asking in chat would become allowed. thread/tools.ts:79 covers it only for that tool. (2) 'Never repeat the question in chat' is softened to 'need not', which weakens a prohibition with no evidence the failure no longer occurs (keep-list 5). (3) The added 'with status asked' is not the full contract: the result status is 'asked' | 'answered' | 'dismissed' (orchestratorMcp.ts:1542). Removing the bare 'Take the recommended option and go on.' is sound, because its scope is ambiguous next to the user-only list. Better still, attach it to the process-step sentence.

Contract the proposal would lose: As proposed: the chat-wide ban on asking the user to relay agent messages or handoff receipts, the ban on re-asking an answered destination decision, and the ban on repeating the question in chat (softened). It also adds an inaccurate return claim ('status asked'; the status can be asked, answered or dismissed).

Corrected proposal:

Ask the user a question you cannot answer from the request, the code or sensible defaults. Never ask the user to relay internal agent messages or handoff receipts, or repeat an answered destination decision; use thread messaging for internal coordination. Ask only a necessary user-only decision or external action, explaining the exact missing capability when relevant: spending money, a public post, a payment flow, an auth change, a data migration, discarding work that exists nowhere else, deleting or shutting down a cloud project, account, billing account, domain or OAuth app (even one you just created), or a physical check only they can do. Never ask them to approve a process step you can take yourself: a review, a re-review or another review round, merging a green pull request, a retry, a release the project's rules already allow, or continuing planned work; for those, take the recommended option and go on. It shows a decision card in this thread: your question as the title, then lettered options (A, B, C) with a bold label and a one-line description, your recommended choice badged, and a 'reply in chat' link for a free answer. The thread shows as Needs you and the user is notified. This returns at once: the user's answer arrives as your next user message (the question, then the chosen label or their text), so end your turn or keep working on something else. Never repeat the question in chat. Write repository paths as `path/to/file` and full URLs so they open from the card.

### OT-F5: confirmed

`apps/server/src/mcp/toolkits/orchestrator/tools.ts:244`, 2: approval gate (owner gate) - flag only

Quoted text:

> spending money, a public post, a payment flow, an auth change, a data migration, discarding work that exists nowhere else, deleting or shutting down a cloud project, account, billing account, domain or OAuth app (even one you just created)

Proposal:

Owner gate. Leave it unchanged. Of this list, only the cloud-deletion item is also stated in always-loaded runtime text (RuntimeInstructions.ts:147 <cloud_resources>). The spend, public-post, payment, auth and data-migration approvals are stated only in this tool description, so a harness that drops or truncates tool descriptions drops them too (see F3). The owner decides whether to add one line with these named actions to the runtime instructions. The gate is already scoped to named actions, so the Group 2 narrowing does not apply.

Verifier: The quote is at tools.ts:244. A grep confirms that spend, public-post, payment-flow, auth-change and data-migration approvals appear in no always-loaded runtime text. RuntimeInstructions.ts:147 covers only cloud deletion. StudioOrchestrationInstructions.ts:53 covers payments and purchases only for chrome_* actions. The finding is a flag on an owner gate and proposes no edit, which is correct.

### OT-F6: confirmed-with-change

`apps/server/src/mcp/toolkits/orchestrator/tools.ts:256`, 3: scolding cross-reference / rival-tool routing in another tool's description

Quoted text:

> For delegated work, choose models from orchestrator_capabilities. Prefer native subagents only when they support the chosen model; otherwise call delegate_task, including for same-provider work. ... never ask the agent to create a worktree or clone in its prompt. Each run of a new thread that completes or fails wakes this thread, so end the turn instead of polling.

Proposal:

The delegate_task routing rule belongs in delegate_task, which keeps it in F1, and in runtime line 23. It is removed here. Full replacement for line 256 (the increment concatenation at 257-260 goes per F2):
"Needs an agent running inside a SpecWithCode thread. Creates one or more ordinary top-level SpecWithCode conversations that share this checkout, for when the user asks for separate, new or top-level threads. It is not delegation and starts no child agents (that is delegate_task). For a single thread, or independent implementation that should get a workspace under the project's Use worktrees setting, use studio_thread_launch. Each entry may override provider, model, options, effort (target.effort, e.g. 'xhigh'), runtime mode and interaction mode; omitted settings inherit. Project, branch and worktree always inherit and cannot be overridden here, so a new thread's prompt should not ask it to create a worktree or clone. Give each thread a title that names the lasting goal it owns. Each run of a new thread that completes or fails wakes this thread, so polling only costs turns."
That is 886 characters, down from 1,185 before the F2 tail. StudioOrchestrationInstructions.test.ts:124 ('names the lasting goal it owns') still passes.

Verifier: The quote is at tools.ts:256. The routing sentence about delegate_task duplicates runtime line 23 and delegate_task's own description, so removing it here is sound. Test :124 ('names the lasting goal it owns') still passes. The proposal softens three directives: 'Both require the user to request separate/new/top-level threads' becomes 'for when the user asks', 'never ask the agent to create a worktree or clone in its prompt' becomes 'should not', and 'end the turn instead of polling' becomes 'polling only costs turns'. These are prohibitions against real misuse and should keep their force, especially on Gemini and GPT.

Contract the proposal would lose: As proposed: the hard precondition that the user asked for separate threads (softened), the never-ask-for-worktree-or-clone prohibition (softened to 'should not'), and the end-the-turn directive (softened).

Corrected proposal:

Needs an agent running inside a SpecWithCode thread. Creates one or more ordinary top-level SpecWithCode conversations that share this checkout. Use it only when the user asks for separate, new or top-level threads. It is not delegation and starts no child agents (that is delegate_task). For a single thread, or for independent implementation that should get a workspace under the project's Use worktrees setting, use studio_thread_launch. Each entry may override provider, model, options, effort (target.effort, e.g. 'xhigh'), runtime mode and interaction mode; omitted settings inherit. Project, branch and worktree always inherit and cannot be overridden here; never ask the agent to create a worktree or clone in its prompt. Give each thread a title that names the lasting goal it owns. Each run of a new thread that completes or fails wakes this thread, so end the turn instead of polling.

### OT-F7: confirmed-with-change

`apps/server/src/mcp/toolkits/orchestrator/tools.ts:135`, 3: behaviour-smuggling and embedded protocol (verification/record-delivery workflow) in a read tool's description

Quoted text:

> When you tell the user, relay its outcome in your response style and link the child; do not paste summary verbatim, but quote provider errors, failing tests and security warnings in it exactly. ... " + DELEGATED_RESULT_VERIFY_SENTENCE

Proposal:

Remove the DELEGATED_RESULT_VERIFY_SENTENCE concatenation at line 136. It is about 1,220 characters of verify-and-record protocol, and the completion wake-up already carries it at the moment it applies (DelegatedCompletionText.ts:39). The coordinator 'routes verification to a worker' line is an owner rule and stays there. Drop 'relay its outcome in your response style and link the child; do not paste summary verbatim', which RuntimeInstructions.ts:221 and the response style cover. Replace line 135 with:
"childRunId identifies the original delegated run. workState distinguishes working, waiting_for_children, and result_available; a completed turn with live nested work is not a completed task. summary is the final task result, including provider errors on failure, and remains stable after publication; when you relay it, quote provider errors, failing tests and security warnings in it exactly. A project coordinator does not relay: the result stays in the worker's thread. hasPendingChildRuns reports later queued or executing turns in the backing child thread, even after the task is terminal; it does not reopen the task, and task_cancel stops those turns too. latestTerminal* provides later non-monitor turn results. Reading a terminal result acknowledges its automatic parent delivery. Record verified delivery with studio_thread_record_delivery, using latestTerminalRunId, or childRunId when no later run is reported."
Risk: a parent that uses mode='wait' or reads mid-turn gets no wake-up text, so the last sentence keeps a pointer to record delivery. Test before adopting.

Verifier: The quote is at tools.ts:135-136. DELEGATED_RESULT_VERIFY_SENTENCE (DelegatedCompletionText.ts:14-19) is used by the async wake text at :39. A thread that used mode='wait', or that reads task_status mid-turn, never gets the wake text, so removing the sentence from task_status loses two things on those paths. First, 'check the child's claim against the deliverable before relying on it'. Second, the owner-gate line 'A project coordinator routes verification to a worker' (coordinator-only-coordinates). COORDINATOR_SUBAGENT_LINE also lists verification as worker work, but this tool is where the delivery step happens. Dropping 'do not paste summary verbatim' is not covered: RuntimeInstructions.ts:221 covers quoting errors, not paraphrasing. The corrected text keeps these short sentences and still drops the long follow-up and receipt protocol.

Contract the proposal would lose: As proposed, on the mode=wait and mid-turn paths: verify the child's claim before relying on it; the coordinator-routes-verification gate line; 'do not paste summary verbatim'; and 'after a follow-up, confirm the current completed run with studio_thread_read; record only a current successful result with no newer work pending; skip already settled threads'.

Corrected proposal:

childRunId identifies the original delegated run. workState distinguishes working, waiting_for_children, and result_available; a completed turn with live nested work is not a completed task. summary is the final task result, including provider errors on failure, and remains stable after publication. When you tell the user, relay its outcome in your response style and link the child; do not paste summary verbatim, but quote provider errors, failing tests and security warnings in it exactly. A project coordinator does not relay: the result stays in the worker's thread. hasPendingChildRuns reports later queued or executing turns in the backing child thread, even after the task is terminal; it does not reopen the task, and task_cancel stops those turns too. latestTerminal* provides later non-monitor turn results. Reading a terminal result acknowledges its automatic parent delivery. Check the child's claim against the actual deliverable before relying on it, then record verified delivery with studio_thread_record_delivery, using latestTerminalRunId, or childRunId when no later run is reported. A project coordinator routes verification to a worker.

### OT-F8: confirmed

`packages/contracts/src/orchestratorMcp.ts:1523`, 3: parameter description does not match the schema contract

Quoted text:

> options: Schema.Array(OrchestratorMcpAskUserOption).check(Schema.isMaxLength(9)).annotate({ description: "Two to five distinct choices. Leave empty for a free-text answer; the user can always reply in chat instead."

Proposal:

"Up to nine distinct choices; two to five read best. Leave empty for a free-text answer; the user can always reply in chat instead." Or, if five is the real limit, change isMaxLength(9) to 5. The owner decides which value is meant.

Verifier: orchestratorMcp.ts:1523 has isMaxLength(9) and the description says 'Two to five distinct choices'. The schema also accepts one option, which the description does not mention. The finding correctly leaves the choice of the intended limit to the owner.

### OT-F9: confirmed

`apps/server/src/mcp/toolkits/orchestrator/tools.ts:232`, 2: instructions that contradict each other (prohibition) - flag

Quoted text:

> Never tell the user to open System Settings yourself.

Proposal:

Read literally, this is a global ban. StudioOrchestrationInstructions.ts:29 says: 'For a required macOS System Settings step, name the machine, give the OS path, and link the allowlisted x-apple.systempreferences: URL'. The ban's context is the full-disk-access card, which opens System Settings by itself. A narrower wording is 'For full-disk-access the card opens System Settings, so do not send the user there separately.' That narrowing changes a prohibition, so the owner decides.

Verifier: tools.ts:232 ends with 'Never tell the user to open System Settings yourself.' StudioOrchestrationInstructions.ts:29 tells agents to give the OS path and an x-apple.systempreferences: link for a required System Settings step. Read globally, the two conflict. A flag-only action is right because narrowing it changes a prohibition.

### OT-F10: confirmed

`apps/server/src/mcp/toolkits/orchestrator/tools.ts:94`, 2: deliberate duplicate of an owner rule (keep-list 8) - flag

Quoted text:

> Review rounds start automatically: never ask the user to approve a review, a re-review or another round.

Proposal:

This one rule appears three times: delegate_task line 94, ask_user line 244 and runtime StudioOrchestrationInstructions.ts:33. The copies agree, are deliberate (the comment at StudioOrchestrationInstructions.ts:5-8) and are pinned by tools.test.ts:24-39. F1 and F4 keep both tool copies verbatim. Dropping the delegate_task copy would be allowed because runtime line 33 keeps the rule, but it would save only about 100 characters and would need test changes, so it is not proposed.

Verifier: The quote is at tools.ts:94. Agreeing copies are at tools.ts:244 and StudioOrchestrationInstructions.ts:33. The deliberate-repeat comment is at :3-8, and tools.test.ts:24-39 pins both tool copies. Flag only, no edit, which is correct under keep-list 8 and the owner-gate rule.

### PT-1: confirmed-with-change

`apps/server/src/mcp/toolkits/project/tools.ts:351`, 3: scolding cross-reference / behavior-smuggling + 1c padding (duplicated rules) + 1a caps emphasis

Quoted text:

> 'Create an ordinary TOP-LEVEL thread with an explicit workspace binding before its agent starts. Use this when the user requests independent work or a new thread; use delegate_task for child subagents. Omit workspaceStrategy so the project\'s Use worktrees setting decides; ... Pass effort when the user names one ("extra high" is xhigh). Pass provider (and tier frontier for the strongest model) when the user names a provider but no model. ... Put the task in message. ... so end the turn instead of polling. ... ' + INCREMENT_LAUNCH_INSTRUCTION + ' ' + SPECWEAVE_SETUP_INSTRUCTION + ' With increment "new" there ...'

Proposal:

Replace lines 351 and 353-356 with this (the Persi sentence at 352 is PT-2): 'Create a top-level thread, listed on its own in the sidebar, with its workspace bound before its agent starts. For a child task of the calling thread use delegate_task. Where it runs is workspaceStrategy (see that field). Omitted, it is the project root, or a new worktree off the project\'s checked-out branch when the project\'s Use worktrees setting is on, never the caller\'s worktree. Work on a branch needs no worktree: name the branch in message. A worktree the agent creates in its own shell is not bound to the thread. Omit projectId, modelSelection and modes to inherit them from the calling thread (a project coordinator uses the project worker model, else this host\'s default worker model). A caller outside a SpecWithCode thread must pass projectId and gets the project\'s default model. The new thread may not run with broader runtime or interaction modes than the caller: the calling SpecWithCode thread\'s own modes, or the permission mode an outside agent was approved with. For a thread without a project, see scratch. Attachments must be pending uploads. Each call creates a new launch with no retry key: keep threadId and follow preparation with studio_thread_read or studio_thread_wait. After an error or a lost response, check studio_thread_list before calling again. Called from a thread, each run of the new thread that completes or fails wakes the caller, on this machine too. ' + INCREMENT_LAUNCH_INSTRUCTION + ' With increment "new" in a project without SpecWeave it starts no thread and returns launched false with needs "specweave"; call request_specweave_setup then.' Also move these two facts into the workspaceStrategy field (PT-3): 'startFromOrigin:true for upstream commits' and 'a baseRef missing in that repository fails rather than falling back'. Move the helper exception into the scratch field: 'on a machine with no copy of the project, scratch:true alone starts this project\'s helper there in a scratch folder; it stays listed under this project and reports back'. Removed as duplicates: the effort rule (effort field :413 and runtime StudioOrchestrationInstructions.ts:31), the provider/tier rule (provider field :404, tier schema), 'Put the task in message' (message field :433), 'end the turn instead of polling' (runtime :30), the worktree JSON shapes (workspaceStrategy field and schema), and SPECWEAVE_SETUP_INSTRUCTION (runtime :26 and request_specweave_setup :649). The trigger 'Use this when the user requests independent work' duplicates the worker line at runtime :12/:23. It also disagrees with the coordinator line at :15 ('or studio_thread_launch where this project runs its workers'), and dropping it removes that disagreement without touching the coordinator rule. On prompt-prepend providers, the effort and polling duplicates may still help after the first prompt leaves context. Keep those two sentences if Gemini or GPT runs regress.

Verifier: Quote verified at tools.ts:351. The duplicates it names are really stated elsewhere: effort at field :413 and runtime StudioOrchestrationInstructions.ts:31; provider at :404 and the tier schema (packages/contracts/src/orchestratorMcp.ts:231 'frontier on its strongest'); message at :433; no polling at runtime :30; SPECWEAVE_SETUP_INSTRUCTION at runtime :26 and request_specweave_setup :649, which also keeps 'Never run specweave create-increment'. The trigger disagreement is real: worker line :12/:23 vs coordinator line :15. Keep-list item 8 means the agreeing duplicates are working redundancy, so this rests on the disagreement plus the ignored-parameter confusion, and it stays medium confidence. Two defects in the proposal. (1) It adds an unverified fact, 'listed on its own in the sidebar'. (2) The moved helper exception drops the '(studio_machine_list project.match none)' pointer that tells the model how to recognise such a machine. Corrected below. No owner gate is touched: the mode-ceiling sentence is kept word for word.

Contract the proposal would lose: The original proposal dropped the 'studio_machine_list project.match none' test for the helper exception. It also added an unsupported claim about sidebar listing. The corrected text restores the test and drops the claim.

Corrected proposal:

Replace lines 351 and 353-356 (keep the INCREMENT_LAUNCH_INSTRUCTION constant) with: 'Create a top-level thread with its workspace bound before its agent starts. For a child task of the calling thread use delegate_task. Where it runs is workspaceStrategy (see that field). Omitted, it is the project root, or a new worktree off the project\'s checked-out branch when the project\'s Use worktrees setting is on, never the caller\'s worktree. Work on a branch needs no worktree: name the branch in message. A worktree the agent creates in its own shell is not bound to the thread. Omit projectId, modelSelection and modes to inherit them from the calling thread (a project coordinator uses the project worker model, else this host\'s default worker model). A caller outside a SpecWithCode thread must pass projectId and gets the project\'s default model. The new thread may not run with broader runtime or interaction modes than the caller: the calling SpecWithCode thread\'s own modes, or the permission mode an outside agent was approved with. For a thread without a project, see scratch. Attachments must be pending uploads. Each call creates a new launch with no retry key: keep threadId and follow preparation with studio_thread_read or studio_thread_wait. After an error or a lost response, check studio_thread_list before calling again. Called from a thread, each run of the new thread that completes or fails wakes the caller, on this machine too. ' + INCREMENT_LAUNCH_INSTRUCTION + ' With increment "new" in a project without SpecWeave it starts no thread and returns launched false with needs "specweave"; call request_specweave_setup then.' Move into the workspaceStrategy field: 'startFromOrigin:true for upstream commits' and 'a baseRef missing in that repository fails rather than falling back to another branch'. Replace the scratch field's exception clause with: 'except with machine naming one that has no copy of this project (studio_machine_list project.match none): then scratch:true alone starts this project\'s helper there in a scratch folder; it stays listed under this project and reports back.' On Gemini and GPT, keep the effort and polling sentences if runs regress.

### PT-2: confirmed-with-change

`apps/server/src/mcp/toolkits/project/tools.ts:352`, 3: behavior-smuggling (conversation-specific workflow in a tool description sent to every thread)

Quoted text:

> " In a Persi conversation, to search a paired machine, start a separate worker with studio_thread_launch, name the machine and describe only its task. The destination checks its grant: a machine that lets this one work only in some projects refuses a worker outside them, so pass machineProjectId when the user names a project that machine allows. Read the worker’s reply and use studio_file_transfer with direction get to fetch a file into the inbox. "

Proposal:

Delete line 352 from the description. Move the grant fact to the machineProjectId field (:367): 'The project on that machine, when studio_machine_list reports no single match. Its id there, not here. A machine that grants this one only some projects refuses a worker outside them; pass the id of a project it allows.' Move the Persi workflow ('to search a paired machine, start a separate worker naming the machine with only its task; read its reply; fetch files with studio_file_transfer direction get') into the instructions that only Persi conversations receive. Those were not located in this audit; the nearest Persi text is apps/server/src/project/assistantAccess.ts:197, a refusal message. Every non-Persi thread on every provider currently pays for this text.

Verifier: Quote verified at tools.ts:352. Moving the grant fact to machineProjectId (:367) keeps it next to the parameter it governs. But the Persi workflow sentence has no other home. A grep finds 'Persi conversation' only here and at assistantAccess.ts:197, a transfer refusal message, and the finding itself says the destination was not located. Deleting it now would drop the only statement of how a Persi conversation searches a paired machine. So: move the grant fact now, and keep a shortened Persi sentence until a Persi-only instruction surface is identified.

Contract the proposal would lose: As proposed, the Persi paired-machine workflow is lost: start a separate worker that names the machine with only its task, read its reply, then fetch files with studio_file_transfer direction get into the inbox. No other text states it.

Corrected proposal:

Set the machineProjectId field (:367) to: 'The project on that machine, when studio_machine_list reports no single match. Its id there, not here. A machine that grants this one only some projects refuses a worker outside them; pass the id of a project it allows.' Replace line 352 with: ' In a Persi conversation, search a paired machine through a worker launched here that names the machine and only its task; read its reply, and fetch a file into the inbox with studio_file_transfer direction get. ' Delete that sentence only once the Persi-only instructions that will carry it are found.

### PT-3: confirmed

`apps/server/src/mcp/toolkits/project/tools.ts:427`, 1c padding: the same Use-worktrees rule stated three times (description :351, workspaceStrategy :421, userAskedForWorktree :427)

Quoted text:

> "Accepted for compatibility and ignored. A project whose Use worktrees setting is off never gets a new worktree, even when the user asked for one: the user must turn on Use worktrees in the project's settings first. Until then the thread starts in the project folder on its checked-out branch, and the agent switches branches itself."

Proposal:

userAskedForWorktree (:427): 'Ignored; accepted for compatibility.' workspaceStrategy (:421): 'Where the thread runs. worktree creates and binds a new checkout from baseRef (startFromOrigin:true starts from the remote\'s commits; for a PR stack use the parent branch as baseRef and startFromOrigin:false). existing_worktree binds worktreePath, which must be one of the project\'s git worktrees. root uses the project checkout. On worktree and existing_worktree, repository picks one of the project\'s environment repositories (id or checkout path) to run git in; without it git runs in the project root. A baseRef missing in that repository fails rather than falling back to another branch. Omitted means root, not the caller\'s worktree, unless the project\'s Use worktrees setting is on: then a new worktree off the project\'s checked-out branch. A new worktree is made only when Use worktrees is on. With it off, the thread starts in the project folder on its checked-out branch even if the user asked for a worktree; the user turns the setting on in project settings, and the agent switches branches itself. Uncommitted changes are not copied.' An ignored parameter carrying a three-sentence behavior rule invites the model to set it.

Verifier: Quotes verified at :427 (userAskedForWorktree) and :421 (workspaceStrategy). The parameter is ignored, and the same Use-worktrees rule appears three times. The proposed workspaceStrategy text keeps every fact: types, repository, omitted-means-root, Use-worktrees off behavior, the user turning the setting on, the agent switching branches, PR stack, and uncommitted changes. It also absorbs startFromOrigin:true and the missing-baseRef failure from :351. Only the clause 'before starting its agent' goes, and the description keeps 'bound before its agent starts'. No gate is touched.

### PT-4: rejected

`apps/server/src/mcp/toolkits/project/tools.ts:235`, 3: contract/behavior mismatch + duplicated rule (result field next already carries the exact launch call)

Quoted text:

> "Returns the project's id on that machine: launch with machine and machineProjectId set to it. For a branch of a cloned project, launch with workspaceStrategy {type:\"worktree\",baseRef:branch,startFromOrigin:true}."

Proposal:

Replace the last two sentences with: 'Returns the project\'s id on that machine and next, the exact studio_thread_launch call that starts work there, including the branch when one was passed.' addToMachine.ts:344/:353 (clone) builds startFromOrigin:true, but :394/:404 (folder copy) builds startFromOrigin:false. So the hand-written 'startFromOrigin:true' is wrong for a copied project, and next already gives the right call.

Verifier: Quote verified at :235. The stated defect is false: the description scopes startFromOrigin:true to 'a branch of a cloned project', and the clone path (addToMachine.ts:344) builds startFromOrigin:true. Only the folder copy (:394) uses false, and the description does not claim that case. The replacement also states a fact that is untrue: next does not always include the branch. The existing-copy path at addToMachine.ts:238 builds next with no workspaceStrategy. What remains is agreeing, working redundancy (keep-list item 8).

Contract the proposal would lose: The proposal's claim 'including the branch when one was passed' is false for the existing-copy path (addToMachine.ts:238). With the cloned-branch sentence removed, nothing would tell the model how to launch on a branch when next omits it.

### PT-5: confirmed

`apps/server/src/mcp/toolkits/project/tools.ts:578`, 3: behavior-smuggling (reply-format instruction in a tool description), duplicated by the coordinatorLink field

Quoted text:

> "Answer the user in one line with the returned coordinatorLink copied verbatim."

Proposal:

Delete this final sentence of the studio_project_route description. The coordinatorLink result field (:604) already says 'Ready-made Markdown link to the target coordinator. Copy it verbatim.' The response style comes from the runtime and response-style text. The routing gate sentences (userAsked check, confirm card, 'Only the user answers that card') stay unchanged.

Verifier: Quote verified at :578. The coordinatorLink field (:604) already says 'Copy it verbatim', so the reply-format sentence is behavior steering, not contract. The routing gate sentences (the userAsked check, the confirm card, 'Only the user answers that card') stay. It loses only the 'one line' reply length. That affects style, not a gate.

Contract the proposal would lose: The one-line reply length for the Persi answer. This is style, not tool contract.

### PT-6: confirmed

`apps/server/src/mcp/toolkits/project/tools.ts:624`, 3: behavior-smuggling inside an access-widening approval card (owner gate)

Quoted text:

> "Never present the card as a formality; the user may well prefer adding one folder instead."

Proposal:

Owner decides. This is an approval card that widens an assistant's reach to every project, an auth-like gate, so it is not proposed for rewrite. A suggested contract-style form names the real alternative instead of telling the model how to talk: 'The user can instead approve one folder with studio_project_request action add_folder.' This keeps the honesty intent and points at an existing action (:167).

Verifier: Quote verified at :624. It sits on an access-widening approval card, so flagging it is correct and nothing is rewritten. The suggested alternative names a real action: add_folder on studio_project_request (:167).

### PT-7: confirmed

`apps/server/src/mcp/toolkits/project/tools.ts:206`, 3: near-duplicate overlapping tools

Quoted text:

> "Ask the user to delete a project. Same as studio_project_request with action delete: SpecWithCode shows an approval card in your thread and deletes the project only if the user approves. End your turn after calling. Deleting removes the project's threads, memory, plans and routines but never its folders or Git branches."

Proposal:

Owner decides whether to keep studio_project_delete. It is a strict subset of studio_project_request action delete, and the last sentence repeats :167 word for word. Both sit on the delete-approval gate, so no edit is proposed. If kept, the descriptions agree today; nothing is wrong beyond a duplicate always-loaded schema.

Verifier: Quote verified at :206. Its last sentence repeats the end of :167 word for word, and the tool is a subset of studio_project_request action delete. The finding is flag-only on the delete-approval gate, which is correct.

### PT-8: confirmed

`apps/server/src/mcp/toolkits/project/tools.ts:328`, 3: structural, tools invalid for the agent exposed with a prose ban (also :336 studio_folder_copy_receive)

Quoted text:

> "Internal, between SpecWithCode machines. After studio_project_add_to_machine adds a project here, the machine it came from links that copy to its own project. Agents never call this."

Proposal:

Filter studio_project_link_accept and studio_folder_copy_receive (and the same pattern in machines/tools.ts:66, fileTransfer/tools.ts:88 and :115) out of the agent-facing tool list. Keep them only on the machine-to-machine route, rather than relying on 'Agents never call this'. They appear in agent tool listings today, including this session's deferred list. This is an architecture change for the owner, not a text edit.

Verifier: Quotes verified at :328 and :336, and 'Agents never call this.' appears at machines/tools.ts:66 and fileTransfer/tools.ts:88 and :115. studio_project_link_accept and studio_folder_copy_receive do appear in this session's agent-facing deferred tool list. Flagging it as an architecture change is correct.

### TP-F1: rejected

`apps/server/src/mcp/toolkits/thread/tools.ts:79`, 3: behavior-smuggling in a tool description (conversational and turn-policy rules inside the studio_thread_record_delivery contract)

Quoted text:

> Preserve permissions and Stop. Route an actionable change to its owner, avoid acknowledgment-only turns, unrelated fanout and repeated checks, and reuse one event-driven observer for a real dependency. Use thread tools and never ask the user to carry internal messages or handoff receipts.

Proposal:

Replace line 79 with: "Closure rules for whoever owns the goal: keep it open through verified activation, cleanup and acceptance; completing an increment or merging source never discharges a parent obligation. An answered destination decision stays answered and does not release a live owner's work. Give an external-session limit an owner and nextEvent." Move the removed turn-policy sentences (acknowledgment-only turns, fanout, repeated checks, one event-driven observer, routing changes to their owner) to the goal owner's skill (sw-done or the coordinator role text). The model reads this description only when it records delivery, which is the end of the work, but these rules govern every turn before that. "Preserve permissions and Stop" repeats line 78 ("do not resume Stop or authorize deletion"). "never ask the user to carry internal messages or handoff receipts" stays stated in the ask_user description (apps/server/src/mcp/toolkits/orchestrator/tools.ts:244, "Never ask the user to relay internal agent messages or handoff receipts"), where that action happens. Update RuntimeInstructions.test.ts:432-448 to match. On Gemini and GPT, move the text rather than delete it, because those models get no Claude-specific defaults for it.

Verifier: The quote is at thread/tools.ts:79. The finding reverses a documented owner decision. RuntimeInstructions.test.ts:428-447 says the closure protocol left the per-turn block on November 14, 2026 to save about 200 tokens a turn, so the goal-owning thread reads it where it records delivery. The test pins every sentence the finding would move. The proposed destination is vague ('sw-done or the coordinator role text'). sw-done is a skill that Gemini and GPT threads may never load, and coordinator text does not reach non-coordinator goal owners. 'Preserve permissions and Stop' does not duplicate line 78: line 78 says goal requirements do not resume Stop or authorize deletion, while line 79 tells the owner how to act. The ask_user duplicate at orchestrator/tools.ts:244 agrees with it and works, so keep-list item 8 protects it.

Contract the proposal would lose: Under the proposal, the goal-owner turn-policy rules (route an actionable change to its owner, no acknowledgment-only turns, no unrelated fanout or repeated checks, one event-driven observer) would leave the only place a goal owner reliably reads them, and no concrete always-loaded destination is named. 'Preserve permissions and Stop' as an owner instruction would also be lost.

### TP-F2: confirmed

`apps/server/src/mcp/toolkits/pullRequests/tools.ts:27`, 2: instructions that contradict each other (tool description vs always-loaded runtime text and the code contract)

Quoted text:

> Register every pull request you open for this thread, including each layer of a stack, right after creating it.

Proposal:

const REGISTER_EVERY_PR = "SpecWithCode tracks the pull request for this thread's own branch by itself. Register any other pull request this thread opens or works on (each layer of a stack, another repository) right after creating it."; This matches RuntimeInstructions.ts:155 and the code comment at RuntimeInstructions.ts:150-152 ("The thread's own branch pull request is detected by ThreadPullRequestService, so only pull requests the server cannot see need the tool"). The current wording tells the model to make a redundant link call for every own-branch PR. Update McpHttpServer.test.ts:594.

Verifier: The quote is at pullRequests/tools.ts:27. It contradicts the always-loaded <pull_requests> block at RuntimeInstructions.ts:155 and the code comment at :151-152: the own-branch PR is detected automatically, so only other PRs need link_pull_request. The constant reaches the link and list descriptions (256, 283). The rewrite keeps the stack-layer and right-after-creation timing and adds the other-repository case. McpHttpServer.test.ts:594 asserts 'Register every pull request you open' and must be updated.

### TP-F3: confirmed

`apps/server/src/mcp/toolkits/pullRequests/tools.ts:283`, 3: behavior-smuggling / scolding cross-reference (a link_pull_request usage rule inside a read-only tool)

Quoted text:

> List the pull requests linked to a thread (omit threadId for this thread) with their last known host state, and how they chain into stacks (bottom to top). ${REGISTER_EVERY_PR}

Proposal:

Drop ` ${REGISTER_EVERY_PR}` from the list_thread_pull_requests description. The rule stays in link_pull_request's own description (line 256) and in the always-loaded <pull_requests> block (RuntimeInstructions.ts:155). A rule about when to call tool X belongs in X's description.

Verifier: The quote is at pullRequests/tools.ts:283. It puts a link_pull_request usage rule inside a read-only listing tool. The rule stays in link_pull_request's own description (256, via REGISTER_EVERY_PR) and in the always-loaded <pull_requests> block (RuntimeInstructions.ts:155). This is not a gate. Apply it after F2, or together with F2.

### TP-F4: confirmed-with-change

`apps/server/src/mcp/toolkits/decision/tools.ts:50`, 3: over-steered trigger (cost-booster plus a broad 'use it whenever you would reason at length' mandate); 1d: line that pushes delegation, a Fable 5.2 re-test candidate

Quoted text:

> It answers in well under a second, costs almost nothing, and returns the choice with every option's probability instead of prose. Use it when you face a multiple-choice decision you would otherwise reason through at length: which thread should own a follow-up, whether a result meets the bar, which of several approaches fits the brief, which lane (complex or routine) a task belongs in.

Proposal:

"Ask the decision model (TypeSafe's Jev, through OpenRouter or TypeSafe) to pick one of a fixed list of options. It answers in under a second and returns the choice with every option's probability, not prose. Use it for a closed routing or triage choice whose facts fit in context, such as which thread should own a follow-up or which lane (complex or routine) a task belongs in. It sees only question and context, so it is not for choices that depend on files, diffs or tool results you have not put in context. Treat a probability under 0.7 as unsure and decide yourself, or ask the user. Fails with model_unavailable when the user has not set up the decision model in Settings > Providers > Decision model; then decide yourself, and mention the setting only if the user asks about it." This drops "whether a result meets the bar". That example sends an acceptance judgment to a context-blind small model, and on Opus 5.5 and Fable 5.2 the calling model already makes that call itself.

Verifier: The quote is at decision/tools.ts:50. 'Costs almost nothing' plus the broad 'decision you would otherwise reason through at length' mandate push the model to use the tool too often. Routing an acceptance judgment ('whether a result meets the bar') to a small model that sees only the call's context is a real risk. The proposal keeps the 0.7 threshold, the model_unavailable failure mode and the Settings path. One correction: the model sees the options as well as question and context (DecideInput has question, options and context), so the wording should name all three.

Contract the proposal would lose: The original's 'Put everything the decision needs in context; the model sees nothing else' must survive as an instruction. The corrected text restores it.

Corrected proposal:

Ask the decision model (TypeSafe's Jev, through OpenRouter or TypeSafe) to pick one of a fixed list of options. It answers in under a second and returns the choice with every option's probability, not prose. Use it for a closed routing or triage choice whose facts fit in context, such as which thread should own a follow-up or which lane (complex or routine) a task belongs in. It sees only question, options and context, so put everything the decision needs there; it is not for choices that depend on files, diffs or tool results you have not put in context. Treat a probability under 0.7 as unsure and decide yourself, or ask the user. Fails with model_unavailable when the user has not set up the decision model in Settings > Providers > Decision model; then decide yourself, and mention the setting only if the user asks about it.

### TP-F5: confirmed

`apps/server/src/mcp/toolkits/thread/tools.ts:153`, 3: under-described one-liner (says nothing about the effect, the threadId default or the failure mode)

Quoted text:

> Cancel a queued run using the existing queue command.

Proposal:

"Cancel a queued message so it is not delivered. Omit threadId for this thread. Get queuedRunId from studio_queue_list. The service rejects a run that is no longer queued." Handler at thread/handlers.ts:566 dispatches queued-run.cancel. The rejection clause mirrors studio_queue_edit (line 145). Confirm it against the queued-run.cancel decider before shipping.

Verifier: The quote is at thread/tools.ts:153. queueTarget (line 99) has optional threadId and queuedRunId. The handler dispatches queued-run.cancel (handlers.ts:569). The decider at Orchestrator.ts:9838 fails with 'Run <id> is not queued.' when the run is missing or not queued, so the rejection clause is accurate. studio_queue_list exists (line 118).

### TP-F6: confirmed-with-change

`apps/server/src/mcp/toolkits/thread/tools.ts:217`, 1d: migration-relative phrasing ('existing ... command/rules') that describes the implementation instead of the contract

Quoted text:

> Answer a pending user-input request using the existing runtime response command.

Proposal:

Delete the implementation phrases that give the model nothing to act on. Line 145 keeps its text. Line 153 becomes F5. Line 164: drop "Existing provider and run-state rules apply." Line 208: "Read a pending user question. Answer it with studio_pending_request_respond." Line 217: "Answer a pending user-input request. This cannot approve a permission request." Line 240: drop "with the existing selection command". Line 256: drop "using the existing fork command". Line 267: drop "Existing lineage and transfer rules apply." Line 311: "Run a scheduled task now through the scheduler." Where a rule really does apply (lineage or same-project limits on merge-back), state that rule instead.

Verifier: Every quoted 'existing ...' phrase is at the cited lines (153, 208, 217, 240, 256, 311). Line 164 has 'Existing provider and run-state rules apply.' Line 267 has 'Existing lineage and transfer rules apply.' These phrases describe the implementation, not the contract. As written, though, the line 311 replacement drops that line's contract sentences. They must stay. Line 145 contains no such phrase, so it needs no change. Line 153 is covered by F5.

Contract the proposal would lose: Line 311 as proposed would drop 'Requires a full-access/default caller', 'Each call is a new manual run' and the meaning of completion (dispatch and bookkeeping, not the provider turn). The corrected text keeps all three.

Corrected proposal:

Line 145: unchanged. Line 153: use F5's text. Line 164: drop "Existing provider and run-state rules apply." and keep the rest. Line 208: "Read a pending user question. Answer it with studio_pending_request_respond." Line 217: "Answer a pending user-input request. This cannot approve a permission request." Line 240: drop " with the existing selection command" and keep the rest. Line 256: drop " using the existing fork command" and keep the rest. Line 267: drop "Existing lineage and transfer rules apply.", or replace it with the concrete lineage or same-project rule the merge-back decider enforces. Line 311: "Run a scheduled task now through the scheduler. Requires a full-access/default caller. Each call is a new manual run; completion means dispatch/bookkeeping completed, not that the provider turn finished."

### TP-F7: confirmed-with-change

`apps/server/src/mcp/toolkits/machines/tools.ts:16`, 3: embedded protocol and user-conversation steering spread through a contract (three separate 'tell the user / end your turn' scripts plus a duplicated needs-routing line already at StudioOrchestrationInstructions.ts:25)

Quoted text:

> Only the user allows workers on a machine: on this one, in Settings > Machines, on that machine's card, Allow on the line "Agents on <this machine> can start work on <machine>"; ... so tell the user before planning work there (they widen it on that machine in Settings > Machines > Who can run work here). ... to start a session on, fetch a file from or move a thread to one, quote its allow step to the user (one click on that machine) and end your turn. When machines and incoming are empty, tell the user to add one in Settings > Machines > Add a machine; a Linux VPS they rent joins the same way.

Proposal:

'List the other machines in the owner\'s private fleet that workers can run on. Each entry gives status ("ready" when this machine may start workers there; "project_not_in_grant" when that machine does not share this project), access (the most a worker there may do), the matching project there, its providers and models, and its platform (operating system; iosSimulators and xcodeBuild once the machine has reported them). projectScope "linked" or "listed" means that machine shares only some of its projects with this one and refuses studio_project_add_to_machine. projectWorkerMachines lists the machines the user chose for this project\'s workers, in the order a launch without machine tries them ("local" is this machine); a launch skips one that cannot take the thread, and its placement result says where it went. incoming lists machines that run work on this one but that this one may not use yet. Start a worker with studio_thread_launch {machine:"<id or label>"} (for simulator or Xcode work pass needs instead) and follow it with studio_thread_read, wait, send or interrupt {machine}, or studio_threads_wait for several. An outside MCP client the user approved on this machine may do the same within its approved access; a read-only one may only list, read and wait. Only the user grants machine access: use of another machine is allowed on this machine in Settings > Machines, on that machine\'s card ("Agents on <this machine> can start work on <machine>"); which projects a machine shares is set on that machine in Settings > Machines > Who can run work here; a new machine, including a rented Linux VPS, is added in Settings > Machines > Add a machine. When work needs one of these steps, give the user that step and end your turn. Never offer to run work in a provider cloud.' The user-only grant rule and the provider-cloud rule stay unchanged in substance. One instruction to the user replaces three scattered scripts.

Verifier: The quote is at machines/tools.ts:16, and the needs-routing line does duplicate StudioOrchestrationInstructions.ts:25. The finding marks touchesGate true because the text states the user-only machine-access grant. The action is a rewrite, so per the rules it becomes flag. The rewrite also drops contract.

Contract the proposal would lose: The proposed rewrite drops: 'Allow' as the control on the card line; 'one click on that machine'; that an incoming machine cannot be used to fetch a file or move a thread (only 'start' is implied); '(OAuth or a static token from auth mcp-token)'; that iosSimulators and xcodeBuild report can or cannot and are each absent when the machine has not said; 'tell the user before planning work there' as a step that comes before planning, specific to project_not_in_grant.

Corrected proposal:

Flag only, for the owner: studio_machine_list (machines/tools.ts:16) gives three separate user-facing scripts (project_not_in_grant, incoming, empty fleet) and repeats the needs routing in StudioOrchestrationInstructions.ts:25. Consider consolidating them into one 'only the user grants machine access; give the user that step and end your turn' sentence. Keep the exact Allow-line wording, the one-click allow step on incoming entries, the incoming-machine limits (no session start, file fetch or thread move), the auth mcp-token detail and the iosSimulators/xcodeBuild absence semantics. No edit is proposed.

### TP-F8: confirmed

`apps/server/src/mcp/toolkits/machines/tools.ts:66`, 3: structural, tools that are invalid for the caller are exposed (same for studio_file_offer at fileTransfer/tools.ts:88 and studio_file_chunk at fileTransfer/tools.ts:115)

Quoted text:

> Internal, between SpecWithCode machines. A machine that took over as a linked project's coordinator claims its epoch here. Agents never call this.

Proposal:

Owner decision: filter studio_coordinator_claim_epoch, studio_file_offer and studio_file_chunk out of the tool list that agent threads see, and serve them only on the machine-to-machine MCP route. They currently appear in agents' deferred tool lists, as in this session's own catalog. Each costs a name and a schema in every listing, and 'Agents never call this' is a prose guard against a call that code could make impossible. This needs a code change, not a description edit. Measure the schema bytes before and after.

Verifier: The quotes are at machines/tools.ts:66, fileTransfer/tools.ts:88 and fileTransfer/tools.ts:115, each ending 'Agents never call this.' All three tools appear in this session's deferred tool list. The finding is a flag that needs a code change, with no text edit and no gate touched.

### UI-01: confirmed-with-change

`apps/server/src/mcp/toolkits/html/tools.ts:106`, 3: embedded protocol / teaching material in tool description (worked API reference)

Quoted text:

> description: `Show a finished HTML page ... ${PAGE_RULES} ${HTML_RENDER_LAYOUT_GUIDE} ${HTML_RENDER_THEME_GUIDE} ${APP_POWERS_GUIDE} ${STAGE_PAGES_GUIDE}`

Proposal:

Take APP_POWERS_GUIDE (line 41, ~1,250 chars: JSON-RPC methods app/notify, app/tray/set and the rest, the icon rules) and STAGE_PAGES_GUIDE (line 33, ~1,600 chars: the SpecWithCodeDeck API, ctx.world().sky()/.terrain(), transition and post enums, style direction such as 'never a dark void') out of the html_render description. Serve them on demand instead. Options: a bundled skill or doc tool, or html_preview returning the stage guide when the page carries <meta name="specwithcode-page" content="stage"> and the app guide when it carries application/specwithcode-app+json. In html_render keep one contract sentence: 'A page can opt into a full-viewer stage (<meta name="specwithcode-page" content="stage">, offline libraries specwithcode:three and specwithcode:motion-deck) or declare desktop app powers (<script type="application/specwithcode-app+json">); <where the guide is served> gives the APIs.' Without that sentence, models lose the stage and app-power features, so the move must give them another route to the text.

Verifier: The quote is at html/tools.ts:106. STAGE_PAGES_GUIDE is at line 32-33 (1,607 chars) and APP_POWERS_GUIDE at line 40-41 (1,518 chars). Both are API reference for page authoring, not html_render parameter contract, so the Group 3 row for embedded protocol and teaching material applies. Keep-list item 4 protects tool contract, and these limits only stay protected if the move keeps them reachable. The proposed keep sentence drops one fact that html_preview's description depends on: a stage page is captured only after it sets window.specwithcodeReady. The on-demand route must be an MCP tool result or a served doc, not a Claude-only skill, because the same text goes to Gemini and GPT.

Contract the proposal would lose: If the route is not in place, the move loses: the window.specwithcodeReady requirement (html_preview waits for it); the rule that app-power requests are refused in the thread or when the reader declines, so the page must work without them; the icon limits (square PNG, 16 to 1024 px, at most 256 KB, own icon only on the publishing machine); the accelerator rule (two modifiers and a key); the JSON-RPC method and reply shapes; and the SpecWithCodeDeck API, transition and post enums.

Corrected proposal:

Move APP_POWERS_GUIDE (html/tools.ts:40-41) and STAGE_PAGES_GUIDE (html/tools.ts:32-33) out of the html_render description. Serve them through a route every provider can reach: an MCP tool result (for example, html_preview returns the stage guide when the page carries <meta name="specwithcode-page" content="stage"> and the app guide when it carries application/specwithcode-app+json) or a doc tool. Do not use a Claude-only skill. In html_render, keep this sentence: 'A page can opt into a full-viewer stage (<meta name="specwithcode-page" content="stage">; offline libraries specwithcode:three and specwithcode:motion-deck; the page must set window.specwithcodeReady, which the deck does) or declare desktop app powers (<script type="application/specwithcode-app+json">), which are refused in the thread, so the page must work without them; <served route> gives the APIs and limits.'

### UI-02: confirmed

`apps/server/src/mcp/toolkits/html/tools.ts:33`, 3: contract/behaviour mismatch (Group 2 volatile specifics: paths that do not resolve from the caller's workspace)

Quoted text:

> docs/studio/motion-pages.md has the full API; examples/motion-deck/demo.html is the reference deck.

Proposal:

Both files exist only in the SpecWithCode app repository. No server code serves them (grep found no .ts reference outside comments), so an agent working in a user's project cannot open them. Drop the sentence, or replace it with whatever UI-01 uses to serve the full API, e.g. 'The full API is in <served guide>.'

Verifier: The sentence is at the end of html/tools.ts:33. Both files exist only in the app repository (docs/studio/motion-pages.md, examples/motion-deck/demo.html). The only .ts reference is the comment at line 31, and no code serves either file, so an agent in a user's project cannot open them. This is a contract/behaviour mismatch. It merges with UI-01.

### UI-03: confirmed

`apps/server/src/mcp/toolkits/chrome/tools.ts:136`, 2: instructions that contradict each other (chrome_type vs chrome_sign_in_needed line 193: 'Never type a password yourself, read one from a file, or ask for one in chat.')

Quoted text:

> Never type passwords or payment details unless the user gave them to you for this.

Proposal:

Both tools load together. chrome_type allows typing a password the user handed over. chrome_sign_in_needed forbids typing a password at all and sends sign-in to the user's live tab. The runtime text 'Never ask for, invent or repeat a secret in chat' (StudioOrchestrationInstructions.ts:32) leans toward the stricter rule. The owner should decide which rule holds. If it is the stricter one, the chrome_type sentence could become: 'Never type passwords or one-time codes; use chrome_sign_in_needed. Type payment details only when the user gave them to you for this task.' This is a security prohibition, so it is flagged and not rewritten.

Verifier: Both quotes are present: chrome/tools.ts:136 (chrome_type) and the chrome_sign_in_needed description at chrome/tools.ts:193 ('Never type a password yourself, read one from a file, or ask for one in chat.'). They conflict on typing a password the user handed over. This is a security and approval rule, so flag is the correct action, and no edit is made.

### UI-04: confirmed-with-change

`apps/server/src/mcp/toolkits/computer/tools.ts:78`, 1c padding: duplicate of an owner gate that disagrees with its source (omits 'organization')

Quoted text:

> Ask the user with ask_user before a click that deletes, shuts down or closes a cloud project, account, billing account, domain or OAuth app.

Proposal:

Remove this sentence from computer_click. The full cloud-deletion rule stays in the always-loaded <cloud_resources> block (RuntimeInstructions.ts:146-148), which every agent gets on every turn and every provider, and which names 'by any route (browser, computer use, CLI or API)'. This copy leaves out 'organization', so it is a drifted near-duplicate and not working redundancy. The removal is safe on Gemini and GPT as well, because the runtime block goes to them too. If the owner prefers to keep a tool-local copy, rewrite it to match the runtime list: '...a cloud project, account, billing account, organization, domain or OAuth app.' The owner gate itself must not change.

Verifier: The quote is at computer/tools.ts:78. The runtime <cloud_resources> block (RuntimeInstructions.ts:146-148) is always added by buildRuntimeInstructions (line 298) and names 'organization' and 'computer use', so the rule does stay stated. But this copy is not an exact agreeing duplicate, and the task allows removal only for an exact duplicate. computer_click also has no code-enforced hold: cloudDeleteApproval covers chrome_click, not computer_*. So this tool-local sentence is the only point-of-action reminder for desktop clicks. It is an owner gate, so the action changes to flag. The suggested fix aligns the wording and does not remove it.

Contract the proposal would lose: Removal would drop the only point-of-action reminder of the cloud-deletion gate on computer_click, which has no code-enforced hold.

Corrected proposal:

Flag for the owner, with no removal. The sentence omits 'organization', which the runtime <cloud_resources> block (RuntimeInstructions.ts:147) includes. computer_click has no code hold like chrome_click's cloudDeleteApproval. If the owner agrees, align the sentence with the runtime list: 'Ask the user with ask_user before a click that deletes, shuts down or closes a cloud project, account, billing account, organization, domain or OAuth app.'

### UI-05: confirmed

`apps/server/src/mcp/toolkits/environment/tools.ts:44`, 3: contract/behaviour mismatch (ambiguous limit on the wrong tool)

Quoted text:

> Writing instructions are limited to 4,000 characters.

Proposal:

The limit is applied at read time. handlers.ts:33-34 cuts sourceControlWritingStyle.customInstructions to its first 4,000 characters and sets truncated. As written, the sentence reads like a write limit and sits on the read tool. Replace it with: 'preferences.sourceControlWritingStyle.customInstructions returns at most its first 4,000 characters; truncated is true when more are stored.'

Verifier: The quote is at environment/tools.ts:44. environment/handlers.ts:26-34 cuts customInstructions to 4,000 characters at read time and sets truncated. The write path (contracts settings.ts TrimmedString, and the update tool at line 73) has no 4,000 cap, so the current sentence misstates where the limit applies.

### UI-06: confirmed

`apps/server/src/mcp/toolkits/previewControls/tools.ts:30`, 3: under-described parameters (no description)

Quoted text:

> cursor: Schema.optional(NonNegativeInt),
>     limit: Schema.optional(Schema.Int.check(Schema.isBetween({ minimum: 1, maximum: 50 }))),

Proposal:

Annotate cursor with: 'Index to start from: 0 for the first page, then the previous result's nextCursor.' Annotate limit with: 'Tabs per page, 1-50, default 20.' The defaults come from previewControls/handlers.ts:19-20.

Verifier: previewControls/tools.ts:30-31 has cursor and limit with no description. handlers.ts:19-24 shows start = cursor ?? 0, a default limit of 20, and nextCursor = end or null. The proposed text matches. This is the under-described pattern.

### UI-07: confirmed-with-change

`apps/server/src/mcp/toolkits/attachment/tools.ts:54`, 3: under-described parameters (no description; default target unstated)

Quoted text:

> threadId: Schema.optional(ThreadId),
>     message: Schema.optional(Schema.String.check(Schema.isMaxLength(120000))),

Proposal:

Annotate threadId with: 'Target thread; omit to send to this thread.' The handler resolves undefined to the caller's thread through readThread(input.threadId). Annotate message with: 'Text sent with the attachments as the same message, up to 120,000 characters.'

Verifier: attachment/tools.ts:54-55 has no descriptions. readThread goes through resolveThreadId (threadAccess.ts:206-216), which falls back to the caller's thread. Outside a SpecWithCode thread it fails with target_required. The proposed threadId text leaves out that failure mode. The handler sends input.message ?? '' as the text (handlers.ts:69).

Contract the proposal would lose: The target_required failure when threadId is omitted outside a thread.

Corrected proposal:

Annotate threadId with: 'Target thread; omit to send to this thread. Required when the caller is not a SpecWithCode thread (otherwise the call fails with target_required).' Annotate message with: 'Text sent with the attachments in the same message, up to 120,000 characters.'

### UI-08: confirmed

`apps/server/src/mcp/toolkits/projectConnections/tools.ts:29`, 3: under-described (vague purpose, no when-to-use, skill parameter has no description)

Quoted text:

> Read dependency evidence for one skill in this calling project's execution folder. Separates configuration, discovery, registered session tools and local checks.

Proposal:

Prepend a purpose sentence: 'Check whether a skill's dependencies (configuration, installed tools, registered MCP tools) are present here before you rely on the skill.' Annotate skill (line 31) with: 'Skill name, alias or a provider's name for it, as the project's skill list shows it.' The handler matches name, aliases and provider names (projectConnections/handlers.ts:59-61). Keep the existing caveat sentences.

Verifier: The quote is at projectConnections/tools.ts:29, and skill at line 31 has no description. handlers.ts:59-61 matches name, aliases and provider presence names, as the finding says. The description has no plain purpose or when-to-use sentence, so adding one fits the under-described row. The existing caveat sentences stay, so no contract is lost. projectId (line 32) is also undescribed and could be annotated in the same edit.

### UI-09: confirmed

`apps/server/src/mcp/toolkits/computer/tools.ts:63`, 2: approval gate (owner gate: spend, outward messages, security)

Quoted text:

> Ask the user before deleting data, sending messages, purchases or changing security settings.

Proposal:

No edit is proposed. This is an owner gate. It roughly agrees with the browser block at StudioOrchestrationInstructions.ts:53, which also names payments and changing passwords. Note that only the click and cloud actions have a code-enforced hold (cloudDeleteApproval for chrome_click). Purchases and sending messages through computer_* rely on this prose alone.

Verifier: The sentence is in the computer_screenshot description at computer/tools.ts:63. It is an owner approval gate and is correctly flagged with no edit. StudioOrchestrationInstructions.ts:53 names payments, purchases, sending messages and changing passwords, but not 'deleting data', so the two agree only roughly, as the finding says. cloudDeleteApproval is wired only for chrome (and thread) handlers, not computer_*. Purchases and messages sent through computer_* rest on prose alone.

### H-ADV-1: confirmed-with-change

`apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts:1424`, H4: what the model is told differs from what the harness does (increment 1371 AC-11: a Claude session never gets two advisors)

Quoted text:

> return input.hasStudioTools || input.claudeAdvisor?.kind === "model" ? guidance : undefined;

Proposal:

Answer to question (1): yes, a Claude session can get both. All of these conditions must hold: the thread's advisor is on (by settings or by the thread's choice); settings.advisor.claudeBuiltIn is true; claudeBuiltInAdvisorModel returns a slug (Claude Code signed in to a plan, the advisor is a Claude model allowed by claudeAdvisorPairAllowed); and the context is under builtInContextLimit (packages/shared/src/advisor.ts:416-422). claudeSessionAdvisor then returns {kind:"model"}. The adapter's resolveClaudeSessionAdvisor (ClaudeAdapterV2.ts:8716-8721) keeps the outcome as "model". compileClaudeModelSelection then sets advisorModel (claudeModelOptions.ts:230), so Claude Code loads its built-in advisor tool and that tool's own text. On the same route, line 1424 returns the guidance because claudeAdvisor.kind === "model" (and hasStudioTools is true anyway). The text then passes through ClaudeWorkflowPolicy.ts:223-227 to RuntimeInstructions.ts:284-285, which wraps it as <advisor>A stronger model can review your work on request...</advisor>. The studio-code `advisor` tool also stays loaded: it is always loaded (mcp/McpToolMeta.ts:24), and its gate (mcp/AdvisorConsult.ts:230-259) has no built-in-route refusal. The session therefore has two advisor tools and two advisor texts. Smallest fix, two lines: (a) make line 1424 `return input.claudeAdvisor?.kind !== "model" && input.hasStudioTools ? guidance : undefined;` so that the <advisor> paragraph reaches only sessions on the studio route; (b) in buildClaudeQueryOptions, pass `disallowedTools: [...(input.disallowedTools ?? []), ...(input.claudeAdvisor?.kind === "model" ? ["mcp__studio-code__advisor"] : [])]` into compileClaudeWorkflowPolicy (ClaudeAdapterV2.ts:1326) so that only one advisor tool exists. Make the same change at the second call site, ClaudeAdapterV2.ts:8731-8735, so the process key matches. A route flip already reopens the process today (the outcome changes the compiled settings and env), and preserveWarmRoute limits flips to cold caches, so this adds no new kind of mid-session edit. Before you apply (a), read the built-in advisor tool's description in a live session and confirm it says when to consult; if it does not, keep the paragraph and apply only (b). This is Claude-only code, so other providers are unaffected.

Verifier: The quote is at ClaudeAdapterV2.ts:1424. Increment 1371 AC-11 says 'Claude sessions never get two advisors', and that AC is still unchecked. On the built-in route, claudeModelOptions.ts:230 sets advisorModel. The studio-code advisor tool stays in ALWAYS_LOAD_TOOLS, and advisorConsultGate (AdvisorConsult.ts:230-259) has no built-in-route refusal. No code disallows mcp__studio-code__advisor, so two advisor tools load. Fix (a) is wrong. The 'kind === "model"' clause at 1424 exists so the built-in route keeps the timing guidance. ADVISOR_GUIDANCE says on purpose 'If your tool list has a built-in `advisor` tool, use that', so removing the paragraph on that route would leave the built-in tool with no guidance on when to consult. Keep 1424 and apply only (b). With only (b), the characters saved are the studio advisor tool description, about 1,000, and only on built-in-route sessions; the 960 estimate tied to (a) does not hold.

Contract the proposal would lose: Fix (a) would drop ADVISOR_GUIDANCE (when to consult, how to weigh advice, the per-run consult limit) for sessions on Claude's built-in advisor route. A session on that route with no studio tools would get no advisor guidance at all.

Corrected proposal:

Keep ClaudeAdapterV2.ts:1424 unchanged. Its 'claudeAdvisor?.kind === "model"' clause gives built-in-route sessions the timing guidance, and ADVISOR_GUIDANCE already tells the model to prefer a built-in `advisor` tool. Close AC-11 (increment 1371: 'Claude sessions never get two advisors') by removing the second tool. In buildClaudeQueryOptions, pass `disallowedTools: [...(input.disallowedTools ?? []), ...(input.claudeAdvisor?.kind === "model" ? ["mcp__studio-code__advisor"] : [])]` to compileClaudeWorkflowPolicy (ClaudeAdapterV2.ts:1326). Make the same change where the process key is built (ClaudeAdapterV2.ts:8716-8735), using sessionAdvisor.outcome, so the key and the CLI agree. A route flip already reopens the process, so the tool set changes only at open. When the route falls back to studio (context over builtInContextLimit), the studio tool returns. Claude-only code. Behavioral: measure consults per task and whether both advisors are ever called in one run.

### H-ADV-2: confirmed-with-change

`packages/shared/src/advisor.ts:434`, H4: prompt sentence untrue of the harness

Quoted text:

> A stronger model can review your work on request. If your tool list has a built-in `advisor` tool, use that; otherwise call the studio-code `advisor` tool. Neither needs arguments.

Proposal:

The sentence is false in a case the harness creates on purpose. preferredAdvisor (advisor.ts:273-282) says "A thread on the model that heads the order is advised by that same model" (increment 1420), and claudeAdvisorPairAllowed (advisor.ts:265-270) accepts advisorLevel >= threadLevel, so a Claude Fable 5.2 thread is advised by Claude Fable 5.2, as the Fable 5.2 advisor pairing also requires. Replace line 434 with: "An advisor model can review your work on request; it may be the model you run on, reading your work fresh. If your tool list has a built-in `advisor` tool, use that; otherwise call the studio-code `advisor` tool. Neither needs arguments." In mcp/toolkits/orchestrator/tools.ts:112, also replace "Asks a stronger model to review this thread's work so far" with "Asks an advisor model (possibly your own, reading fresh) to review this thread's work so far". This is safe on every provider.

Verifier: The quote is at advisor.ts:434. preferredAdvisor (advisor.ts:273-282) documents that the model heading the order advises itself (increment 1420), and claudeAdvisorPairAllowed accepts equal levels. 'A stronger model' is therefore false in a case the harness creates on purpose. The same phrase appears in tools.ts:112. The proposal's 'as the Fable 5.2 advisor pairing also requires' could not be verified in the repo, so drop it. Safe on every provider.

Corrected proposal:

Replace advisor.ts:434 with: "An advisor model can review your work on request; it may be the model you run on, reading your work fresh. If your tool list has a built-in `advisor` tool, use that; otherwise call the studio-code `advisor` tool. Neither needs arguments." In apps/server/src/mcp/toolkits/orchestrator/tools.ts:112, replace "Asks a stronger model to review this thread's work so far" with "Asks an advisor model (possibly your own, reading fresh) to review this thread's work so far". Update any test that asserts the old wording.

### H-ADV-3: confirmed

`apps/server/src/mcp/toolkits/orchestrator/tools.ts:112`, 3: exact duplicate of the <advisor> paragraph in an always-loaded tool description

Quoted text:

> Good moments: once you understand the task and before the substantive work, before you report the work as done (save results first), and when you are stuck or about to change approach.

Proposal:

Delete this sentence from the AdvisorTool description. The same three moments stay in ADVISOR_GUIDANCE (packages/shared/src/advisor.ts:435-437). That paragraph reaches every thread whose advisor is on and that has the studio-code tools: Claude through ClaudeAdapterV2.ts:1314-1318, and Codex, Pi, OpenCode and Cursor through runtimePolicy.advisorGuidance (CodexAdapterV2.ts:838, piStudioMcpInjection.ts:343, OpenCodeAdapterV2.ts:530, CursorAdapterV2.ts:224). The tool refuses when the advisor is off, so no thread that can use the tool loses the timing text. This removal is safe on non-Claude providers because they get the paragraph through the same policy field.

Verifier: The quote is in the AdvisorTool description at tools.ts:112. The same three moments are in ADVISOR_GUIDANCE (advisor.ts:435-437). advisorGuidance() (advisor.ts:442-450) returns it whenever the thread's advisor is on and the thread is not an advisor child. RuntimePolicy.ts:269-351 puts it in runtimePolicy, and every adapter with studio MCP forwards it: Claude, Codex:838, OpenCode:530, OpenCode2:3301, Pi via piStudioMcpInjection:343, Cursor, and ACP (AcpAdapterV2.ts:7512) for Grok, Antigravity and AcpRegistry. When the advisor is off or the thread is an advisor child, the tool refuses, so no working caller loses the timing text. The rest of the description (results, consultsRemaining, focus) stays.

### H-ADV-4: confirmed

`apps/server/src/mcp/McpToolMeta.ts:24`, H1: every tool loaded in every session

Quoted text:

> export const ALWAYS_LOAD_TOOLS: ReadonlySet<string> = new Set([
>   "ask_user",
>   "request_secret",
>   "studio_thread_send",
>   "delegate_task",
>   "advisor",
> ]);

Proposal:

The roughly 1,000-character `advisor` description is always loaded in every Claude thread. That includes threads whose advisor is off, where the tool only refuses (AdvisorConsult.ts:238-248), and threads on Claude's built-in advisor route (see H-ADV-1). Owner decision: always-load `advisor` only when the thread's advisor is on and the route is studio, and defer it otherwise. ALWAYS_LOAD_TOOLS is static and shared, and an advisor toggle mid-session would change the tool set, so this needs session-aware tool metadata that takes effect at the next process open. Measure always-loaded tool tokens per Claude thread before and after.

Verifier: The quote is at McpToolMeta.ts:24-30: 'advisor' is always loaded. The ~1,000-character description reaches threads whose advisor is off, where advisorConsultGate refuses. Flagging this is right: ALWAYS_LOAD_TOOLS is a static shared set, and making it session-aware changes the tool list. It touches no owner gate.

### H-USE-1: confirmed

`apps/server/src/mcp/OrchestratorMcpService.ts:3832`, H3: usage reading shown to the model (answer to question 2)

Quoted text:

> usage: providerUsageSummary(provider, nowMs),

Proposal:

Answer to question (2): no system prompt, appended runtime text or injected reminder carries a usage percentage, a remaining-context count or a token countdown (see clean[]). The only usage number the model can see arrives when it calls orchestrator_capabilities: each provider entry carries usage.usedPercent, resetsAt, observedAt and limited (schema at packages/contracts/src/orchestratorMcp.ts:1054-1063, built in usage/providerUsageSummary.ts:55-91). This is subscription usage, not remaining context. Owner decision: the umbrella rule says usage readings never stop work, and the Claude Fable 5.2 notes say cautious context builds up, so return only `limited` and `signedIn` in the model-facing capabilities result, and keep the full summary for peer handoff reads (handoff/handoffPlanReceiver.ts:157). This is a flag, not a rewrite, because OrchestratorMcpProviderUsage is an exported schema whose comment says it serves limit handoff targets, and other machines may read it from this result. The change applies to all providers, since every provider sees the same tool result.

Verifier: The quote is at OrchestratorMcpService.ts:3832. The schema (orchestratorMcp.ts:1054-1063) and providerUsageSummary (usage/providerUsageSummary.ts:55-91) match the finding. The search for usage percentages in prompt text could not be checked fully, but flag at low confidence is the right action. One correction: handoffPlanReceiver.ts:157 calls providerUsageSummary directly and does not read the MCP result. Trimming the model-facing result therefore would not affect the peer handoff read, but the exported schema is shared. Keep-list item 1 applies in part: usedPercent and resetsAt are facts a coordinator cannot supply itself when picking a delegation target. The owner should weigh that.

Contract the proposal would lose: Trimming to limited/signedIn would hide usedPercent and resetsAt from coordinators choosing a provider for delegate_task. Those are facts the model cannot get any other way (keep-list item 1), and they let it avoid a provider that is about to hit its limit but is not yet limited.

### H-CMP-1: confirmed

`packages/contracts/src/settings.ts:1069`, H4: compaction trigger (at or above the API default, no measurement recorded)

Quoted text:

> export const DEFAULT_CLAUDE_AUTO_COMPACT_WINDOW = 400_000;

Proposal:

Keep the value; this audit gives it no new value. The comment ties 400,000 to Claude Code 2.1.334's own default, not to a measurement on Claude Opus 5.5 or Claude Fable 5.2. Both have a 1M window, and 400,000 is above the API's 150K default trigger. Measure compactions per task and the fixed part's share of the window (preset system prompt, appended runtime and orchestration text, and always-loaded studio-code tools; see H-ADV-4). The trigger is set via claudeSessionAutoCompactWindow at ClaudeAdapterV2.ts:1295-1306.

Verifier: The quote is at settings.ts:1069. The comment ties the value to Claude Code 2.1.334's default, not to a measurement on the target. It is at or above the default trigger, so harness-audit Group H4 calls for 'measure' with no new value. The proposal does that and names the fixed part (always-loaded tools) as the lever. The trigger's call site at ClaudeAdapterV2.ts:1295-1306 is verified.

