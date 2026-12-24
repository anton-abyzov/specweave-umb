# 2026 Held agent approval follow-ups

## Problem

Increment 1476 left three drafts held for the owner and one open question. On December 24, 2026 the owner accepted the recommended way forward for each.

- **Codex Full access (#917).** In Full access the app sends Codex `approvalPolicy: "never"`, so Codex refuses browser and app access prompts (MCP elicitations) before the app sees them, and its browser tool cannot open sites. #917 widened the policy, but its review found a fail-open: a third-party form could be submitted with the server's defaults. Main has since gained a shared yes-or-no rule (`CardAnswerGate.ts:76-111`, `CodexMcpElicitation.ts:421-445`) that makes that path unreachable, so the widening looked shippable through it. Review round 1 showed Codex's granular policy differs from `never` well beyond MCP prompts, so Full access keeps `never` (D-08) and this item ships only its turn and answer fixes.
- **Cursor project settings (#937).** Cursor loads a checkout's project layer (`.cursor` rules, hooks, MCP servers) in every mode (`CursorAdapterV2.ts:323-347`), so a cloned repository's MCP server starts before any approval. #937 dropped the layer outside Full access, which also dropped a trusted checkout's own rules and deny hooks. The recommended replacement is a per-project trust switch. Claude loads `.claude` settings and `.mcp.json` the same way (`ClaudeAdapterV2.ts:1419`), and Gemini is told to trust any non-automated folder (`RuntimePolicy.ts:336-346`).
- **OpenCode lowered mode (#940).** An OpenCode 1.x session keeps the rules of the mode it was created in (`OpenCodeAdapterV2.ts:3151-3157`, `:3196-3210`). A thread lowered from Full access reopens the same session, which still holds `* allow`. OpenCode takes rules only at `session.create` and `session.update` (SDK 1.15.13), and #940's per-turn rewrite can hide rules another writer set.
- **Codex text generation.** `codex exec` for titles, branch names and commit messages reads the user's `config.toml` (`CodexTextGeneration.ts:197-217`), so the user's own Codex MCP servers and `notify` command start for every draft.

Evidence: `reports/research.md` (four read-only research reports and a critique, December 24, 2026).

## Scope

In: the four items above, one pull request each. Out: code-signature checks for app grants (increment 1973 proof limit); trust for Codex, OpenCode and ACP agents other than Gemini, which keep their own trust settings; Claude's unattended link answer; the managed Codex runtime's text generation.

## Acceptance Criteria

- [ ] AC-01: A Codex Full access turn keeps `approvalPolicy: "never"`, so a command Codex flags as dangerous is still forbidden before any hook or automatic reviewer sees it, and the advisor child keeps `never` too. Browser and app access prompts in Full access stay refused by Codex until Codex offers a policy that matches `never` apart from those prompts (see D-08).
- [ ] AC-02: In the modes where Codex access prompts reach Persi (Supervised, Auto-accept edits, Auto), a prompt nobody can answer is answered `cancel`, never `decline`. A prompt without a turn id goes to its own thread's active root turn, waiting for one that is still starting, and only when that turn is not Full access; a subagent's prompt without a turn id, or one that would land in a Full access turn, is cancelled. Persi's own tools are never refused for lack of a turn. Codex tool approvals and MCP server installs asked as questions need the person to accept. Recordings replay only under the policy they were made with.
- [ ] AC-03: Codex text generation keeps the user's whole Codex config (login, workspace and route locks, privacy and permissions still apply) and turns off only MCP servers and `notify`: every server named in the system, user and project config files is turned off with a fixed placeholder transport, so no command or URL from a config file reaches the command line. A project layer that cannot be parsed is skipped on its own; a broken system or user file keeps today's arguments.
- [ ] AC-04: Settings > Projects > Project has a "Trust this checkout's agent settings" switch, saved per project (never in a file the repository controls). An unset value means trusted, so every existing project behaves as today. A project Persi clones from a URL, from the app or by an agent, starts untrusted. Only a person can change it; agents and MCP callers are refused.
- [ ] AC-05: In an untrusted project, Cursor loads no `project` setting source, Claude loads only user settings with strict MCP config, and Gemini is not told to trust the folder. Trusted projects run exactly as today. Changing trust restarts an idle session, as a mode change does. The switch says which agents it covers and that the others use their own trust settings.
- [ ] AC-06: An OpenCode 1.x thread whose turn mode is lower than the permissions its native session holds starts a new native session with the lower mode's rules and the thread summary, shows one note saying so, and stops background tasks of the old session. Raising or keeping the mode keeps the session (moving to a mode whose rules ask for more, such as Auto-accept edits to Auto, counts as lowering). A fork writes the target thread's rules, as rewind does; snapshot and rewind reads are unchanged.

## Approach

Four pull requests from fresh branches off `origin/main`, no shared files. #917, #937 and #940 are closed with a pointer when their replacements merge.

1. **T-01 Codex elicitations.** Full access keeps `approvalPolicy: "never"` (D-08; the granular policy was tried and dropped after review round 1). A prompt without a turn id goes only to its own thread's root turn outside Full access (waiting while that turn starts); the parent walk was dropped after review rounds 2 and 3. Answer `cancel` where nobody can answer, answer Persi's own tools before the turn lookup, delete the unreachable default-copy branch, and make Codex tool-approval and MCP-install questions person-only (server gate and the thread summary's person-only mark). Replay normalization is unchanged.
2. **T-02 Codex text generation.** Parse the system, user and project Codex config files with `smol-toml`, collect MCP server names, and add `-c mcp_servers={...enabled=false}` (placeholder transports, Codex-valid names only) and `-c notify=[]` after the launch args. Skip a broken project layer on its own; a broken system or user file keeps today's arguments. No `--ignore-user-config`, no new process.
3. **T-03 Checkout trust.** Add `trustCheckoutSettings?: boolean` to project workspace settings (person-only like `assistantAccess`); write `false` on clone from URL; `RuntimePolicy` sets `projectSettingsUntrusted: true` only when untrusted (so the load key of every existing thread is unchanged); Cursor drops `project`, Claude uses the no-shell pair (`["user"]`, `strictMcpConfig`), Gemini's `mayTrustProjectRoot` is false; the session manager restarts on a trust change in its existing mode-change branch. New tests go in new files (several touched files are over 1,500 lines).
4. **T-04 OpenCode lowered mode.** Read the session's tier from its own rules (`session.get` returns `permission`); when the turn's mode ranks lower, `resumeThread` refuses so the existing fallback creates a new session with the lower rules and a `full_thread_summary`; `startTurn` emits one `system_notice`; abort the old root's descendants first. Helper in a new `OpenCodeSessionMode.ts` (the adapter is 3,897 lines).

Risks: an untrusted Cursor project also loses `AGENTS.md` and `.cursor/rules` (the SDK has one `project` flag); an untrusted Claude project also loses the user's own MCP servers (strict MCP config); clones made before this change stay trusted (no marker exists); a team-rules hold can leave a Codex yes-or-no prompt waiting until the turn ends.

## Decisions

### Asked
- D-01 Take the recommended route for all four held items (owner, December 24, 2026: "Go ahead and complete the job as recommended").
### Defaulted (change any before sw-do)
- D-02 Codex Full access uses the shared yes-or-no rule for every MCP server, as other agents do (0936 AC-03), not a Codex-only browser allowlist.
- D-03 Trust defaults: unset means trusted; only clones from a URL made after this change start untrusted (reversible per project).
- D-04 Trust covers Cursor, Claude and Gemini; Codex, OpenCode, Muse and other ACP agents keep their own trust settings and the switch says so.
- D-05 An untrusted Claude project uses strict MCP config, so the user's own MCP servers do not load there either (the only way to stop a checkout's `.mcp.json`).
- D-06 A lowered OpenCode thread stops the old session's background tasks rather than waiting for them.
- D-08 Codex Full access keeps `never` (changed December 24, 2026, after review round 1). Codex 0.180.0's granular policy is not `never` plus MCP prompts: it turns dangerous commands into approval requests that PermissionRequest hooks and Guardian can approve before Persi sees them (`exec_policy.rs:449-460`, `tools/approvals.rs:628-719`), and it sends third-party MCP tool approvals as one fieldless form whether or not `never` would have accepted them. #917's goal waits for a matching Codex policy. Evidence: `reports/red-green-T-01.md` round 3.
- D-09 An untrusted checkout that carries `.cursor/sandbox.json` is refused for Cursor, because the SDK reads that file without the project layer; found in internal review round 1.
- D-07 Codex text generation turns off MCP servers and `notify` by name instead of `--ignore-user-config`, which also dropped `forced_login_method` and `forced_chatgpt_workspace_id` (review round 1, December 24, 2026). Claude's unattended link answer stays `decline` (out of scope).
### Open
- none

## Review
- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Codex access prompts: cancel, turn fallback, Full access keeps never
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexMcpElicitationCard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexMcpElicitation.ts, repositories/anton-abyzov/specwithcode/packages/effect-codex-app-server/src/replay.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/FullAccessProviderMatrix.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexMcpElicitationCard.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexMcpElicitation.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/CodexMcpElicitation.test.ts apps/server/src/provider/CodexMcpElicitationCard.test.ts apps/server/src/orchestration-v2/FullAccessProviderMatrix.test.ts apps/server/src/orchestration-v2/CardAnswerGate.test.ts apps/server/src/orchestration-v2/FullAccessApprovals.test.ts apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.test.ts

### T-02 Codex text generation turns off MCP servers and notify
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/textGeneration/CodexTextGeneration.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/CodexDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/textGeneration/CodexTextGeneration.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/textGeneration/CodexTextGeneration.test.ts

### T-03 Per-project checkout trust for Cursor, Claude and Gemini
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/projectWorkspace.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/project.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderAdapter.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/RuntimePolicy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/CursorAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpRegistryAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderSessionManager.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectCommands.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectMutation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/projectSettings.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/agentClone.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/project/handlers.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectCheckoutTrustSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectCheckoutTrustSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectSettingsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/checkoutTrust.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/checkoutTrust.test.ts apps/server/src/project/ProjectMutation.test.ts apps/web/src/components/settings/ProjectCheckoutTrustSettings.test.tsx

### T-04 OpenCode starts a new session when a thread is lowered
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/OpenCodeSessionMode.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/OpenCodeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/OpenCodeAdapterV2.downgrade.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Adapters/OpenCodeAdapterV2.downgrade.test.ts apps/server/src/orchestration-v2/Adapters/OpenCodeAdapterV2.test.ts apps/server/src/orchestration-v2/ProviderTurnStartService.test.ts

Verify and close 2026.
