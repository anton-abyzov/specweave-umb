# First-class Slack support: sign-in under Settings > Integrations, search and read tools, send with approval

## Problem

Persi has built-in Gmail, Calendar, Drive and Telegram, but no Slack. Slack works today only through an MCP server a user adds themselves, with a token they manage (`reports/03-slack-support.md` in increment 1768). Anton, December 10, 2026, while planning the launch film: "we should ensure slack is also supported". The film's two Slack beats ("searching the team chat", "pull in a colleague's notes") cannot be recorded until an agent can search Slack and read a channel or thread after a sign-in in Settings.

## Scope

In (app repository `repositories/anton-abyzov/specwithcode`):

- A Slack tab under Settings > Integrations: connect a workspace, see what is granted, per-project access, disconnect and remove.
- Sign-in by OAuth v2 user token with PKCE and a loopback redirect. Tokens in the macOS Keychain first, the server secret store elsewhere.
- Agent tools: `studio_slack_status`, `studio_slack_search`, `studio_slack_read_channel`, `studio_slack_read_thread`, `studio_slack_propose_send`, `studio_slack_send_message`.
- Sending only through a person-only approval card with a frozen copy of the message, as Gmail send does.
- Team rule `tools.slack`, owner-only RPCs, the other-machines gate, docs, a headless verifier with a fake Slack API and a screenshot.

Out: Slack as a chat channel like Telegram; Slack items in the morning brief and the Agenda tab; file search and upload; reactions; a bot user; a Marketplace listing; reading DMs directly unless D-02 says so.

## Acceptance Criteria

- [ ] AC-01: Settings > Integrations shows a Slack tab with the Slack mark. Not connected, it explains the steps and offers Connect; connected, it shows the workspace name, the signed-in user and the granted scopes, with Disconnect and Remove.
- [ ] AC-02: Sign-in uses `https://slack.com/oauth/v2/authorize` with `user_scope` only, PKCE S256, a single-use state valid 15 minutes, and a loopback callback route. The token is exchanged without a client secret and stored in the Keychain on macOS, else in `ServerSecretStore`. No token appears in any status payload, log line or span.
- [ ] AC-03: `studio_slack_search` returns matching messages (channel, author name, time, text, permalink, thread id) from `search.messages`; `studio_slack_read_channel` and `studio_slack_read_thread` return messages from `conversations.history` and `conversations.replies` by channel id or `#name`, with author names resolved and results capped.
- [ ] AC-04: Slack tools run only in a project the owner switched on in the Slack tab. Personal projects get read access on connect. Work from a machine that is not the owner's own is refused until allowed under Other machines, and can never send. The owner's own joined machines may read and propose a send, the same rule as Gmail; the Send card is still answered by a person on this machine. A team rule that turns Slack off refuses every tool and locks the tab.
- [ ] AC-05: `studio_slack_propose_send` shows a card with the workspace, channel, optional thread and exact text. `studio_slack_send_message` posts only the frozen text, once, and only after a person pressed Send on that card in that thread. An agent, a timer, Full access or `studio_pending_request_respond` cannot approve it. A changed text needs a new card. Copies expire after 2 days and are removed when the card closes.
- [ ] AC-06: Every `slack.*` RPC has a scope, mutations need `settings:write`, and all are owner-only (a coordinator key is refused).
- [ ] AC-07: Rotating tokens are refreshed under a lock, the new refresh token is saved before use, and `invalid_auth`, `token_revoked`, `token_expired` after a failed refresh or `account_inactive` mark the workspace "Sign in again" without deleting project access.
- [ ] AC-08: `node scripts/studio-slack/verify.mjs <dir>` drives the built server and web app headless against a fake Slack API through sign-in, search, read, the send card and disconnect, and saves a screenshot of the Integrations entry.
- [ ] AC-09: A real workspace sign-in, one search and one channel read succeed on M5 (D-03), and the promo-film thread is told only after that.
- [ ] AC-10: `docs/studio/slack.md` covers setup, the tool table, the scopes with the reason for each, what Slack's terms limit, and security. README and team-rules docs name Slack.

## Approach

Copy the Google integration layer by layer, with Telegram's HTTP port shape. No Slack SDK; plain `HttpClient` calls.

1. Contracts: new `packages/contracts/src/slack.ts` (status, inputs, `SlackError`, `SLACK_RPC_METHODS`, `slackRpcs`), its own `WsSlackRpcGroup` merged into `WsRpcGroup` (the core group is at TypeScript's instantiation limit), capability flag `slack`, `SLACK_SEND_PREFIX` in `cardAnswerProvenance.ts` on both person-only branches, `tools.slack` in team rules, `slack` in `PersonalDataSource`.
2. Server integration `apps/server/src/integrations/slack/`: `SlackApi.ts` (port, `STUDIO_SLACK_API_URL` override, tracer off), `slackAccountLogic.ts` (pure: authorize URL, callback parsing, state schema, scope sets, manifest link), `SlackAccountService.ts` (sign-in, tokens, project access, reads, `layerRpcHandlers`), `slackOAuthRoute.ts`, `SlackSendApproval.ts` (frozen copy store with the exclusive single-use marker).
3. MCP toolkit `apps/server/src/mcp/toolkits/slack/{tools,handlers,sendApproval}.ts`, registered in `McpHttpServer.ts`; only `studio_slack_status` joins the read-only list; `thread/handlers.ts` refuses Slack send cards; `personalDataGate.ts` maps `studio_slack_` and blocks writes from other machines.
4. Auth and metrics: `RpcAuthorization.ts` scopes and owner-only list, `RpcInstrumentation.ts`.
5. Client runtime: Slack atoms in a new module (the existing file is at 1,496 lines).
6. Web: `SlackTab` as a fifth Integrations tab, `slackCapabilities.ts`, Slack mark, search items, team-rules row, phrases in 8 locales. `PersonalDataAccessSection` stays mounted in Google settings and is also mounted in the Slack tab.
7. Native team-rules mirrors (iOS, Android, mobile) get `tools.slack`.
8. Verifier `scripts/studio-slack/verify.mjs` and a `PR Gate (Slack)` job in `checks.yml`.
9. Docs.

Key decisions and risks:

- Frozen-copy approval, not the time-based cloud-delete pattern: text can change between approval and send.
- `PersonalDataSource` gains `slack`. Not a migration (the schema only widens), but an older server would fail to decode a file holding `"slack"` and reset it. The store's decoder is made tolerant of unknown sources in this increment so later additions are safe; the downgrade risk for this release is recorded here.
- Slack facts checked on the primary pages, December 10, 2026: PKCE is generally available (March 30, 2026), `http://localhost` with a port is a desktop redirect when PKCE is on, the exchange and refresh take no client secret, PKCE refresh tokens expire after 30 days, desktop redirects cannot request bot scopes. Not documented: `http://127.0.0.1`, and whether the port must match. The redirect uses `http://localhost:<port>` and D-03's real sign-in settles it.
- `search.messages` and `search:read` are labelled legacy with no end date. Real-time Search is the stated successor but forbids storing results, which a thread transcript does, and is closed to unlisted apps.
- Rejected: a Slack SDK (bundle size and a notice for five calls); pasting an `xoxp` token as the main path (kept out; OAuth with PKCE needs no secret handling by the user).

## Decisions

### Asked
- D-01 Which Slack app the sign-in uses → each user's own Slack app, created from a prefilled manifest link (Anton, December 10, 2026). Nothing is registered under Persi and no release secret is added.
- D-02 Which user scopes → the core 7: `search:read`, `channels:history`, `groups:history`, `channels:read`, `groups:read`, `users:read`, `chat:write` (Anton, December 10, 2026). No DM scopes.
- D-03 Real test workspace → yes, a test app in a workspace Anton names in chat, created through his signed-in Chrome on M5; nothing is posted (Anton, December 10, 2026). Workspace: AntonM1ClawdBot (1 member), named by Anton the same day.
### Defaulted (change any before sw-do)
- D-04 Slack sits under Settings > Integrations as a fifth tab, as the task says, not in the Persi group beside Google.
- D-05 One Slack workspace per machine in this increment; the state schema holds a list so more can follow.
- D-06 Search and read results are capped (20 search hits, 100 messages per read) and each message's text at 4,000 characters.
- D-07 The user pastes their app's Client ID into the Slack tab; with PKCE no client secret is asked for or stored.
### Open
- none

## Tasks

### T-01 Contracts: Slack schemas, RPC group, capability, card prefix, team rule, source
- AC: AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/slack.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/rpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/index.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/environment.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/cardAnswerProvenance.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/teamRules.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/personalDataAccess.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/teamRules.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/contracts/src/clientRpcPermissions.test.ts packages/contracts/src/cardAnswerProvenance.compat.test.ts packages/contracts/src/slack.test.ts

### T-02 Server: Slack API port, sign-in, token storage and refresh, project access
- AC: AC-02, AC-04, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/integrations/slack/SlackApi.ts, repositories/anton-abyzov/specwithcode/apps/server/src/integrations/slack/slackAccountLogic.ts, repositories/anton-abyzov/specwithcode/apps/server/src/integrations/slack/SlackAccountService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/integrations/slack/slackOAuthRoute.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/apps/server/src/environment/ServerEnvironment.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/integrations/slack/slackAccountLogic.test.ts apps/server/src/integrations/slack/SlackAccountService.test.ts apps/server/src/integrations/slack/SlackApi.test.ts

### T-03 Server: RPC scopes, owner-only list, instrumentation, other-machines gate
- AC: AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/personalData/personalDataGate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/personalData/PersonalDataAccess.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/auth/RpcAuthorization.test.ts apps/server/src/auth/RpcAuthorization.personalData.test.ts apps/server/src/personalData/PersonalDataAccess.test.ts

### T-04 Agent tools: status, search, read channel, read thread
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/slack/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/slack/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/McpHttpServer.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/studioReadOnlyTools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/assistantAccess.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/slack/handlers.test.ts apps/server/src/mcp/studioReadOnlyTools.test.ts apps/server/src/mcp/McpAdvisorGuard.assembly.test.ts

### T-05 Send with approval: frozen copy, person-only card, single-use send
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/integrations/slack/SlackSendApproval.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/slack/sendApproval.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/thread/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/CardAnswerGate.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/integrations/slack/SlackSendApproval.test.ts apps/server/src/mcp/toolkits/slack/sendApproval.test.ts apps/server/src/orchestration-v2/CardAnswerGate.test.ts

### T-06 Web: Slack tab under Settings > Integrations, client atoms, mark, search, phrases
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/slack.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/integrations/SlackTab.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/integrations/slackCapabilities.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/integrations/integrationsTabs.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/integrations/IntegrationsTabStrip.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/settings.integrations.slack.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearchItems.ts, repositories/anton-abyzov/specwithcode/apps/web/src/teamRules/teamRulesView.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/Icons.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/integrations/SlackTab.test.tsx apps/web/src/components/settings/integrations/slackCapabilities.test.ts apps/web/src/components/settings/integrations/integrationsTabs.test.ts apps/web/src/i18n/i18n.test.ts apps/web/src/teamRules/teamRulesView.test.ts

### T-07 Native team-rules mirrors
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWire/TeamRules.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/TeamRules.swift, repositories/anton-abyzov/specwithcode/apps/android/wire/src/main/kotlin/com/specwithcode/wire/TeamRules.kt, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/TeamRules.kt, repositories/anton-abyzov/specwithcode/apps/mobile/src/state/teamRules.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/mobile/src/state/teamRules.test.ts

### T-08 Headless verifier with a fake Slack API, CI gate, screenshot
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-slack/verify.mjs, repositories/anton-abyzov/specwithcode/.github/workflows/checks.yml | Test: cd repositories/anton-abyzov/specwithcode && node scripts/studio-slack/verify.mjs /Users/anton/Projects/github/specweave-umb/.specweave/increments/1769-slack-first-class-integration/reports/verify

### T-09 Docs
- AC: AC-10 | Files: repositories/anton-abyzov/specwithcode/docs/studio/slack.md, repositories/anton-abyzov/specwithcode/docs/user/team-rules.md, repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md | Test: cd repositories/anton-abyzov/specwithcode && node scripts/studio-brand-audit.mjs

### T-10 Real workspace proof and handoff to the film thread
- AC: AC-09 | Files: .specweave/increments/1769-slack-first-class-integration/reports/ | Test: a real sign-in, one `studio_slack_search` and one `studio_slack_read_channel` on M5, recorded in reports/real-workspace.md
