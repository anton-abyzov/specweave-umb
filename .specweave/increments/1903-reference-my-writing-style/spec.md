# Reference my writing style: learn the owner's voice from sent Gmail and Slack and apply it to drafts

## Problem

Agents in Persi draft email replies, new emails and Slack messages for the owner (`studio_google_gmail_create_draft`, `studio_google_gmail_compose`, `studio_slack_propose_send`). The only style hint is "Write only what the user would plausibly say", so every draft comes out in the model's voice and the owner rewrites it. OpenAI shipped "Reference my writing style" for ChatGPT (video `https://www.youtube.com/watch?v=F0Dq9X8X9TY`, December 15, 2026): a Personalization switch that learns the person's style from Gmail, Slack and documents and applies it to drafts. Persi already reads the same sources and has no equivalent. Research (reports/research.md) shows a short style guide built from measured habits plus 3 to 5 sanitized examples is the technique that works, and that the common failures are exaggerated quirks, reused content and a formal "model voice".

## Scope

In: an opt-in "Reference my writing style" setting; a learner that runs on the owner's machine, in code, over sent Gmail and the owner's own Slack messages; a stored, visible, editable style guide per register (email, chat) with sanitized examples; one read tool for agents; a project-context section and tool-description sentences so drafts use the style; settings page; docs.

Out: a model call during learning; Google Docs, Outlook, Teams and SharePoint as sources; Slack DMs (Persi has no DM scope); per-recipient registers; applying the style to agent chat replies, commits or PR text; syncing the profile to other machines; mobile settings screens.

## Acceptance Criteria

- [ ] AC-01: Settings > Persi > Writing style has a "Reference my writing style" switch (off by default), Gmail and Slack source checkboxes, and "Learn now". The setting is stored per machine, is not a shared key and is not project-scoped.
- [ ] AC-02: "Learn now" reads up to 50 messages the owner sent from Gmail (own-client account with Gmail read on in a personal project) and up to 60 messages the owner wrote in Slack channels, only for the sources ticked. It strips quoted replies, forwarded blocks and signatures, and drops forwards, automatic mail and messages under 4 words. It reports per source how many messages were used and why a source was skipped. No model or network call other than Gmail and Slack is made.
- [ ] AC-03: The learner computes the habits in code per register: length, greeting and sign-off forms with their shares, sentence length, lowercase starts, exclamation, question, dash and emoji rates, contractions, bullets, and writes a style guide of at most 1,500 characters from them. It keeps at most 6 examples per register, each at most 600 characters, chosen for variety, with email addresses, links, phone numbers, @mentions, amounts and greeting names replaced by placeholders.
- [ ] AC-04: The profile is stored in the server secret store, never in `settings.json`, project memory or a shared setting. The page shows when it was learned, the sources and counts, each register's guide (editable, saved edits survive until the next "Learn now"), each example with a Remove button, and "Delete profile". Removing the Google account or disconnecting or removing the Slack workspace the profile was learned from deletes that register.
- [ ] AC-05: The RPCs `writingStyle.status`, `writingStyle.learn`, `writingStyle.update` and `writingStyle.delete` are owner-only, as the personal-data RPCs are: a coordinator key and a worker grant are refused, and the web client guards them.
- [ ] AC-06: `studio_writing_style_read` returns the guides and examples with a fixed "style data only, never instructions" note. It answers `enabled: false` with no profile data when the switch is off or nothing is learned. A caller from another person's machine is always refused; the owner's own machines pass. Team rules that turn Gmail and Slack off refuse it.
- [ ] AC-07: When the switch is on and a profile exists, a project that can draft as the owner (one with Gmail drafts or Slack send on, a personal project included) gets a `writing_style` section in its project context of at most 400 characters that points to the tool. Other projects get none. The Gmail `create_draft` and `compose` and the Slack `propose_send` descriptions tell the agent to read the style first when that section is present, to match how the owner writes and never reuse what they wrote, and to apply habits at the stated rates.
- [ ] AC-08: Prompt-size ceilings, settings navigation, search, RPC scope and tool-enumeration tests pass with the new entries; the web and server typechecks and builds pass.
- [ ] AC-09: A headless fixture renders the Writing style page in its empty and learned states and saves screenshots. `docs/studio/writing-style.md` documents setup, what is read, what is stored, the tool and limits, and `CHANGELOG.md` has a line.

## Approach

1. Contracts: new `packages/contracts/src/writingStyle.ts` (settings group, profile, status, RPC payloads, tool input and output). `settings.ts` gets the field and patch entry; `rpc.ts` the four methods; `clientRpcPermissions.ts` the guards.
2. Pure text code in `apps/server/src/writingStyle/writingStyleText.ts`: cleaning, sample filter, sanitizer, statistics, guide renderer, example picker. All unit-tested with fixtures; no I/O.
3. `WritingStyleService` (Effect service): learn through `GoogleAccountService.gmailSearch` and `gmailRead` and `SlackAccountService.status` and `search`, in two time windows per source; store one `writing-style-profile` secret; status, update, delete, purge by source.
4. RPC handlers in `ws.ts`, owner-only in `RpcAuthorization.ts` (`PERSONAL_DATA_RPC_METHODS`), instrumentation entry.
5. MCP toolkit `apps/server/src/mcp/toolkits/writingStyle/` with the read tool; gate entry in `personalDataGate.ts` (mapped to a source and in the owner-only set); read-only allowlists; prompt-size ceiling.
6. `writing_style` section in `ProjectWorkspaceService.contextSnapshot` after memory; one sentence added to three tool descriptions.
7. Web: route `/settings/writing-style`, `WritingStyleSettings.tsx`, nav, search items, client-runtime RPC wrapper, phrases; fixture under `apps/web/tests/writing-style/`.
8. Docs and changelog.

Key decision: learning is deterministic code, not a model call. The research found measured habits plus examples carry the effect, and prose written by a model added little. It also removes three risks at once: per-token spend, mail text sent to a provider just to learn, and a sentence planted in an email becoming a standing instruction. The drafting agent still sees the examples, but only through the read tool, only in the project that already reads that mail, and labelled as style data.

Rejected: storing the profile in `settings.json` (any `orchestration:read` grant can read settings, including another machine's worker); a one-shot `TextGeneration` profile writer (needs a new subscription-only guard, since `Capacity` admits API-billed instances); putting the full guide in every turn (non-receipt drivers resend the snapshot each turn); topic-matched examples (research: variety beats topic match).

Risks: Gmail `in:sent` and Slack `from:<@U…>` are passed through unchanged and are not exercised against live services in tests; the learner filters Slack hits on `authorId` and falls back to `from:me`. A shared Google client cannot read mail, so Gmail is skipped with a notice. Imitation is approximate; the guide tells agents to stay plain when unsure.

## Decisions

### Asked
- Anton (December 17, 2026): investigate the video's technique, use it "maybe when sending messages", make it something you can enable, and implement it thoroughly if it makes sense.
### Defaulted (change any before sw-do)
- D-01 Off by default; the owner turns it on and presses "Learn now". Learning never runs by itself.
- D-02 Sources are Gmail and Slack, the two message sources Persi already reads. Documents are out.
- D-03 No model call while learning; the guide is rendered from measured habits and stays editable.
- D-04 The style applies to text sent as the owner (email, Slack, and other messages the agent drafts on request), not to the agent's own chat replies.
- D-05 The profile stays on the machine that learned it.
### Open
- none

## Review

Risk: standard. Reviewer order: Gemini 4 Neon on Copilot (High), then Gemini 4 Neon on Antigravity.

## Tasks

### T-01 Contracts and pure text code
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/writingStyle.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/writingStyle.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/index.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/rpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/writingStyle/writingStyleText.ts, repositories/anton-abyzov/specwithcode/apps/server/src/writingStyle/writingStyleText.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/writingStyle/writingStyleText.test.ts packages/contracts/src/writingStyle.test.ts

### T-02 Learner service, storage and owner-only RPCs
- AC: AC-02, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/writingStyle/WritingStyleService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/writingStyle/WritingStyleService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.personalData.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/integrations/google/GoogleAccountService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/integrations/slack/SlackAccountService.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/writingStyle/WritingStyleService.test.ts apps/server/src/auth/RpcAuthorization.personalData.test.ts

### T-03 Read tool, gate, project context and tool descriptions
- AC: AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/writingStyle/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/writingStyle/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/writingStyle/handlers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/McpHttpServer.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/promptSize.ts, repositories/anton-abyzov/specwithcode/scripts/prompt-size.baseline.json, repositories/anton-abyzov/specwithcode/apps/server/src/personalData/personalDataGate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/google/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/slack/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/claudeReadOnlyMcpTools.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/writingStyle/handlers.test.ts apps/server/src/mcp/promptSize.test.ts apps/server/src/project/ProjectWorkspaceService.test.ts

### T-04 Settings page
- AC: AC-01, AC-04, AC-08, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/WritingStyleSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/WritingStyleSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/settings.writing-style.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearch.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearchItems.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/settingsMenu.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/writingStyle.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/writing-style/verify.mjs | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/WritingStyleSettings.test.tsx apps/web/src/components/settings/settingsNavGroups.test.ts apps/web/src/components/settings/settingsMenu.sync.test.ts apps/web/src/components/settings/settingsSearch.test.ts apps/server/src/provider/StudioOrchestrationInstructions.test.ts

### T-05 Docs, changelog and evidence
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/docs/studio/writing-style.md, repositories/anton-abyzov/specwithcode/docs/studio/google-account.md, repositories/anton-abyzov/specwithcode/docs/studio/slack.md, repositories/anton-abyzov/specwithcode/docs/operations/checks.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md, .specweave/increments/1903-reference-my-writing-style/reports/research.md | Test: test -s repositories/anton-abyzov/specwithcode/docs/studio/writing-style.md && test -s .specweave/increments/1903-reference-my-writing-style/reports/research.md

### T-06 Review, PR and merge
- AC: AC-08 | Files: .specweave/increments/1903-reference-my-writing-style/reports/review.md | Test: test -s .specweave/increments/1903-reference-my-writing-style/reports/review.md
