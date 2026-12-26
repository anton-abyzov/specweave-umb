# 2060 Minimize Full access and Jarvis confirmation prompts

## Problem

On December 26, 2026, a Full access thread on m3 stopped with a "Waiting on you" card asking: "Do you authorize me to temporarily minimize and restore ordinary windows on m3 so I can proceed independently with the recording checks?"

A review of the m4 database (`orchestration_v2_projection_turn_items` and `orchestration_v2_projection_blocker_verdicts` from December 21 to December 26, 2026) showed the same pattern across Full access threads even after increment 2027 added prompt text:

1. `OrchestratorMcpService.askUser` had no server-side enforcement. On Full access outside plan mode it blindly created a "Waiting on you" card for ordinary window management (minimizing/restoring ordinary windows, a Finder window writing `.DS_Store`), routine process approvals (green PR merges, reviews, rescans, locked dependency installs, scoped Git work), agent-written brief gates ("blocked at Gate 2 because the preserved PowerPoint window occupies the screen", "The brief says to keep codes out of logs"), and verified-duplicate local cleanup.
2. Shared Full access instructions and orchestration tool descriptions did not explicitly cover ordinary window management (including Finder) or forbid coordinators and agents from inserting unrequested stop gates into delegated briefs.
3. Persi Jarvis desktop hands (`packages/shared/src/liveAgent/safetyRules.ts` and `apps/server/src/liveAgent/LiveAgentRiskText.ts`) treated ordinary reversible window shortcuts (`Cmd+M`, `Cmd+H`, `Cmd+Ctrl+F`, `Cmd+1..9`), non-destructive macOS window-chrome buttons (`AXMinimizeButton`, `AXFullScreenButton`, `AXZoomButton`), common view/media labels (`Minimize`, `Full Screen`, `Hide Sidebar`, `Reload`, `Play`, `Pause`, `Mute`), and ordinary tasks using words like `minimize`, `restore`, `hide`, `move`, `switch` as ambiguous, routing them to the risk model and failing closed into confirmation pills.

## Scope

In:
- Server-side Full access question guard (`fullAccessAskGuard.ts`) wired into `OrchestratorMcpService.askUser` and native provider question adapters (`ClaudeAdapterV2.ts`, `CodexAdapterV2.ts`, `AcpAdapterV2.ts`, `OpenCodeAdapterV2.ts`, `OpenCode2AdapterV2.ts`, `PiAdapterV2.ts`) to refuse avoidable cards on Full access outside plan mode while preserving every safety boundary.
- Shared runtime instructions, orchestration instructions, MCP tool descriptions, and `docs/user/permission-modes.md` covering ordinary computer use (Finder included, restoring windows, never closing unsaved work) and forbidding unrequested agent-written stop gates in briefs.
- Persi Jarvis safety rules (`packages/shared/src/liveAgent/safetyRules.ts`) and risk-check wording (`apps/server/src/liveAgent/LiveAgentRiskText.ts`) to eliminate confirmation pills on ordinary reversible window, view, overlay-dismiss, and media actions while keeping all safety confirmations intact.
- Unit and integration tests plus prompt-size baseline check.

Out:
- Changing Plan mode or lower permission modes (Supervised, Auto-accept edits, Auto).
- Weakening desktop Jarvis `op: "handoff"` anti-injection boundaries (`liveAgentLoop.ts`) or `ProjectAgent.tsx` `approval-required` modal delegation (increment 1964).
- Weakening free-form `NO_BLOCKER` parsing in `reportDocument.ts` (kept conservative so genuine owner asks in prose are never dropped).
- Weakening any must-ask boundary: passwords, lock screen, Touch ID, TCC/privacy consent, Keychain/password managers, System Settings, macOS permissions, new spend, public posts or messages to people, data migrations, auth/credential/payment changes, discarding work that exists nowhere else (including unsaved work), deleting/shutting down cloud resources, another person's device, legal/rights confirmations, or user-set Stop/limits.

## Acceptance Criteria

- [x] AC-01: On Full access outside plan mode, `ask_user` refuses cards asking to minimize, hide, move, resize, restore, focus or switch ordinary windows/apps (including Finder), open ordinary files/players, approve routine process steps (green PR merge, review/re-review, rescan, tests, scoped Git work, locked dependency installs, starting/continuing/closing assigned work), waive an agent-written brief gate on an ordinary reversible step, or delete verified local duplicates, returning an actionable error telling the agent to proceed or return to the delegating agent instead of creating a "Waiting on you" card.
- [x] AC-02: `ask_user` still allows every must-ask card on Full access (passwords/2FA/lock screen/Touch ID, System Settings/TCC/macOS permissions, new spend/payments/credits, public posts/messages/emails/DMs, data migrations, auth/credential changes, discarding unique or unsaved work, deleting/shutting down cloud resources, another person's device/physical checks, legal/rights confirmations, user-set Stop/limits) and leaves Plan mode and lower permission modes (Supervised, Auto-accept edits, Auto) completely unchanged.
- [x] AC-03: Every provider on Full access outside plan mode receives instructions covering ordinary computer use without asking (minimize/move/resize/restore windows including Finder, switch apps, open files/players, restore windows afterward, never close unsaved work) and forbidding unrequested agent-written stop gates in delegated briefs; tool descriptions (`ask_user`, `delegate_task`, `studio_thread_launch`, `studio_thread_send`, `computer_screenshot`) and `docs/user/permission-modes.md` reflect the same rules.
- [x] AC-04: Persi Jarvis classifies ordinary reversible window shortcuts (`Cmd+M`, `Cmd+H`, `Cmd+Ctrl+F`, `Cmd+1`..`Cmd+9`; keeping `Cmd+R`/`Cmd+Shift+R` gated), non-destructive window chrome (`AXMinimizeButton`, `AXFullScreenButton`, `AXZoomButton`, never `AXCloseButton`), unambiguous reversible view/media controls, ordinary window/app/media task wording (never stripping sensitive `COMMITS_WORD` modifiers), and explicit non-destructive overlay dismissal (`close the popup/dialog/sidebar/modal/banner/panel/menu/notification`, never waiving `AXCloseButton`/`AXMenuItem`/`AXTabButton` or window/tab/document/all close labels) without confirmation pills, and `RISK_QUESTION` explicitly rates ordinary reversible window/navigation/media actions near 0 while keeping every destructive, credential, send/post, payment, close-unsaved, and `AXCloseButton`/`Cmd+W`/`Cmd+Q` gate intact.

## Approach

### Why code-level enforcement alongside instructions

Increment 2027 added Full access instructions only, and models still emitted avoidable `ask_user` cards (for example the December 26 m3 window-minimization card and December 21–25 brief-gate/Finder/rescan cards). To stop this reliably across every model and provider:

1. **Card-level enforcement in `OrchestratorMcpService.askUser` and native provider question adapters via `apps/server/src/mcp/fullAccessAskGuard.ts`**: A pure, safety-first guard runs only when `takesRecommendedOptions({ runtimeMode, interactionMode })` is true. It first checks the combined text of all headers, questions, and option labels/descriptions for any must-ask safety signal (credentials/passwords/2FA/System Settings/TCC/permissions, spend/payments, public posts/messages, migrations, auth changes, unique/unsaved work or irreversible/force operations, cloud deletion, another person's device, legal/rights, or explicit user-set limits). If any safety signal is present, the card is always allowed. Only when no safety signal is present does the guard match and refuse the four verified avoidable categories (`ordinary_computer_use`, `process_step_approval`, `agent_written_gate`, `verified_duplicate_cleanup`).
2. **Instruction & tool-description alignment across all providers**: Update `STUDIO_FULL_ACCESS_DECISIONS_INSTRUCTIONS` (`RuntimeInstructions.ts`), `STUDIO_CODE_ORCHESTRATION_INSTRUCTIONS` (`StudioOrchestrationInstructions.ts`), tool descriptions (`ask_user`, `delegate_task`, `studio_thread_send`, `studio_thread_launch`, `computer_screenshot`), and `docs/user/permission-modes.md`, keeping `promptSize.test.ts` ceilings updated intentionally.
3. **Persi Jarvis rule-level and risk-prompt tightening**:
   - `packages/shared/src/liveAgent/safetyRules.ts`: add reversible window/tab-switch chords to `PLAIN_CHORDS` (keeping `Cmd+R`/`Cmd+Shift+R` gated); clear `AXMinimizeButton`, `AXFullScreenButton`, and `AXZoomButton` (never `AXCloseButton`) in `stepClass` for single left-click/`pressElement` when no kept control is reachable; add unambiguous reversible window/view/media labels to `VIEW_ONLY`; extend `isLoaded` phrase stripping to ordinary reversible window/app/media requests without stripping risky modifiers or tasks like `"pause the production database"` or `"switch to production"`; extend `ASKS_CLOSE` to non-destructive UI overlays (`popup`, `dialog`, `modal`, `banner`, `sidebar`, `panel`, `menu`, `notification`, `drawer`, `inspector`, `overlay`, `sheet`) guarded by `canWaiveOverlayClose`.
   - `apps/server/src/liveAgent/LiveAgentRiskText.ts`: explicitly tell the risk model that ordinary reversible window/app/navigation/media steps are harmless (near 0) while preserving high scores for irreversible/external/security/unsaved-work actions.
   - Keep `liveAgentLoop.ts` `op: "handoff"` (anti-injection physical click boundary) and `ProjectAgent.tsx` `approval-required` (increment 1964) untouched.

### Risks & Mitigations

- False-positive refusal of a legitimate safety card in `fullAccessAskGuard.ts`: mitigated by the safety-first short-circuit that runs before every refusal pattern and by comprehensive unit tests covering every must-ask category and non-Full-access/plan modes.
- Jarvis clearing a dangerous action on a loaded task (e.g. `"pause the production database"` clicking `Pause`, or clicking `AXCloseButton` on unsaved work): mitigated by never clearing `AXCloseButton`, keeping `VIEW_ONLY` gated behind `!loaded`, and scoping `isLoaded` phrase stripping strictly to ordinary window/app/media objects.

## Decisions

### Asked
- none (Anton's December 26, 2026 directive specified the scope, Full access ordinary computer use, no agent-written stop gates, Jarvis audit, code-level enforcement, and all safety boundaries.)

### Defaulted (change any before sw-do)
- D-01 Keep desktop Jarvis `op: "handoff"` and `ProjectAgent.tsx` `approval-required` intact (security boundaries pinned by increment 1964; reversible).
- D-02 Keep free-form `NO_BLOCKER` parsing in `reportDocument.ts` conservative and enforce at the structured `ask_user` card boundary instead (avoids silently hiding genuine owner blockers written in prose; reversible).
- D-03 Keep `AXCloseButton`, `Cmd+W`, and `Cmd+Q` gated in Jarvis unless explicitly asked, clearing only non-destructive chrome (`AXMinimizeButton`, `AXFullScreenButton`, `AXZoomButton`) and non-destructive overlay dismissal when requested (protects unsaved work; reversible).

### Open
- none

## Tasks

### T-01 Enforce Full access ask_user card guard
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/fullAccessAskGuard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/fullAccessAskGuard.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpToolkit.integration.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/OpenCodeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/OpenCode2AdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/PiAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/PiAdapterV2.test.ts | Test: corepack pnpm --filter specweave-studio exec vp test run src/mcp/fullAccessAskGuard.test.ts src/mcp/OrchestratorMcpToolkit.integration.test.ts src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts src/orchestration-v2/Adapters/CodexAdapterV2.test.ts src/orchestration-v2/Adapters/PiAdapterV2.test.ts src/orchestration-v2/Adapters/OpenCodeAdapterV2.test.ts src/orchestration-v2/Adapters/OpenCode2AdapterV2.test.ts

### T-02 Align Full access instructions, tool descriptions, docs and prompt budget
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/computer/tools.ts, repositories/anton-abyzov/specwithcode/docs/user/permission-modes.md, repositories/anton-abyzov/specwithcode/apps/server/src/provider/fullAccessDecisions.test.ts, repositories/anton-abyzov/specwithcode/scripts/prompt-size.baseline.json | Test: corepack pnpm --filter specweave-studio exec vp test run src/provider/fullAccessDecisions.test.ts src/provider/RuntimeInstructions.test.ts src/provider/promptSize.test.ts src/provider/StudioOrchestrationInstructions.test.ts

### T-03 Minimize avoidable Persi Jarvis confirmation pills while keeping safety gates
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/safetyRules.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/stepClass.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/liveAgent.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentRiskText.ts | Test: corepack pnpm --filter @specweave-studio/shared exec vp test run src/liveAgent/stepClass.test.ts src/liveAgent/liveAgent.test.ts
