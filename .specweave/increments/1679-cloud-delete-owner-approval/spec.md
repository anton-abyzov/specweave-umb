# Agents never delete or shut down a cloud project or account without the owner's approval

## Problem

On December 6, 2026, at 05:10 UTC, a Percy thread ("SpecWithCode Google app verification") shut down the owner's Google Cloud project `specwithcode-personal` in the owner's Chrome as "cleanup", without asking. Google mailed the owner a "Project Permanent Deletion Warning", and the owner asked why.

The investigating worker added the rule to the umbrella `AGENTS.md` (commit `9f832a6ccc`, on `origin/main`). That file reaches only threads of the specweave project that read it. Percy, coordinators and threads of every other project never see it, so the same shutdown can happen again tomorrow on any provider.

The app's built-in instructions list what an agent asks the user about (spending money, a public post, a payment flow, an auth change, a data migration, discarding work that exists nowhere else). Deleting a cloud project or account is not on that list, and the `chrome_*` tools click a "Shut down" button in a cloud console as readily as any other button.

## Scope

In:

- One built-in rule, sent to every agent the app runs (every provider, every project, Percy and coordinators): never delete, shut down or close a cloud project, account, billing account, organization, domain or OAuth app without the user's approval, even one the agent created minutes ago and even when it can be restored.
- The same rule named in the `ask_user` description, the browser tool instructions and the `chrome_click` and `computer_click` descriptions.
- A guard in `chrome_click`: a click that reads as deleting or shutting down such a resource on a known cloud console is held until the person answers a confirm card in the thread. Only a person can accept it.

Out:

- Approval prompts for anything else. Ordinary deletes (a server, an API key, a DNS record, a file, a repository) get no card.
- A hard guard on `chrome_evaluate`, `chrome_press`, `computer_click`, CLIs and APIs. Those are covered by the rule text only: `computer_click` sees coordinates, not labels, and a shell command cannot be classified reliably. Named in Approach as a known gap.
- A new card type on the phone apps. The confirm card is a question card, which every client already shows.

## Acceptance Criteria

- [ ] AC-01: `buildRuntimeInstructions` returns, for every harness and both response styles, a `<cloud_resources>` block that forbids deleting, shutting down or closing a cloud project, account, billing account, organization, domain or OAuth app without the user's approval, says it holds for a resource the agent just created or one that can be restored, and tells the agent to pass the rule on when it delegates. Pi's embedded instructions carry the same block.
- [ ] AC-02: The `ask_user` description lists deleting or shutting down a cloud project, account, billing account, domain or OAuth app among the user-only decisions; the browser tool instructions and the `chrome_click` and `computer_click` descriptions name it as a thing to confirm first. The instruction length caps in `RuntimeInstructions.test.ts` and `StudioOrchestrationInstructions.test.ts` still pass.
- [ ] AC-03: A pure classifier returns a match for these clicks and names the provider and the action: "Shut down" on `console.cloud.google.com`; "Delete project", "Close billing account", "Delete OAuth client" on Google Cloud; "Remove site" or "Delete domain" on `dash.cloudflare.com`; "Delete application" on `dashboard.clerk.com`; "Delete project" on `console.hetzner.cloud`; and a bare "Delete" or "Remove" inside a dialog whose text names such a resource.
- [ ] AC-04: The classifier returns no match for: any click on a host that is not a listed cloud console; "Cancel" or "Close" inside a delete dialog; "Delete service account", "Delete API key", "Delete server", "Delete record", "Remove member from account"; and ordinary buttons (Save, Create project, Continue).
- [ ] AC-05: `chrome_click` on a matching element does not click. It records one person-only question card in the calling thread naming the button, the host and the action, with the choices "Allow this click" and "Don't", and returns an error that tells the agent to end its turn and repeat the click after the answer. A second call while the card is pending records no second card.
- [ ] AC-06: After the person answers "Allow this click", the same thread's click of the same action on the same host runs, for 10 minutes from the answer, so the confirm button of the console's own dialog needs no second card. After "Don't", a custom answer or a dismissed card, the click is refused and no new card is recorded for 10 minutes.
- [ ] AC-07: Only a person can accept the card: `studio_pending_request_respond` refuses it, the card answer gate requires a person for any answer but "Don't" (Full access does not accept it), and Stop does not close it as an ordinary question.
- [ ] AC-08: The guard holds when the Chrome is on another machine: the machine with the Chrome refuses the click unless the calling machine sends the approval it holds, and an agent cannot set that approval through the `chrome_click` arguments. A click that is not a match behaves exactly as before, with no added card or delay beyond one page read.

## Approach

All paths are under `repositories/anton-abyzov/specwithcode`.

### 1. The rule every agent receives

`apps/server/src/provider/RuntimeInstructions.ts` gains `STUDIO_CLOUD_RESOURCES_INSTRUCTIONS`, a `<cloud_resources>` block appended by `buildRuntimeInstructions`. Every provider adapter already calls that function (Claude through `ClaudeWorkflowPolicy.ts`, Codex through `CodexDeveloperInstructions.ts`, ACP, Cursor, OpenCode, Managed Agents), with or without the studio-code tools, so this is the one place that reaches all of them. Pi embeds the constants directly in `piStudioMcpExtensionSource.ts`, so it gets the same constant there.

The orchestration block is not used for the rule: it is sent only to threads that have the studio-code tools.

Wording (short, since every turn pays for it): never delete, shut down or close a cloud project, account, billing account, organization, domain or OAuth app (Google Cloud, Cloudflare, Hetzner, AWS, Apple, Clerk and the like) by any route (browser, computer use, CLI or API) without the user's approval, through `ask_user` when it is available; this holds for one created minutes ago and one that can be restored; "cleanup" is not approval; otherwise leave it, name it in the report; pass the rule to delegates.

### 2. Tool descriptions

- `ask_user` (`apps/server/src/mcp/toolkits/orchestrator/tools.ts`): add the case to the list of user-only decisions.
- `STUDIO_CODE_BROWSER_TOOL_INSTRUCTIONS`: add it beside payments, purchases, messages and passwords.
- `chrome_click` and `computer_click` descriptions: one sentence each. `chrome_click` also says the app holds such a click for the person's answer.

### 3. Classifier

`packages/shared/src/destructiveCloudAction.ts`, pure and synchronous:

`classifyDestructiveCloudClick({ url, label, context }) -> { provider, host, action, key } | null`

- Host list (suffix match): Google Cloud and Firebase consoles, Cloudflare, Hetzner, AWS, Azure, Apple Developer and App Store Connect, Clerk, Vercel, Netlify, Supabase, DigitalOcean, GitHub settings. No match on any other host.
- A phrase rule: a destructive verb (delete, shut down, remove, close, destroy, terminate) followed within two words, none a preposition and none "service", by a guarded resource (project, billing account, account, organization, domain, zone, site, team, OAuth client or app, application, app).
- The label is tested first. A label that is only a destructive verb other than "close" is tested against `context`, the text of the dialog that holds the button. "Cancel" and "Close" never match on context.
- Google Cloud only: a label starting with "Shut down" matches as "Shut down project" with no context needed, since the project settings button carries no noun.
- `key` is `host` plus the kind of resource (not the verb), so the page button and the confirm button of one deletion share an approval even when the console words them differently. The card says the Allow covers that action on that host for 10 minutes.

### 4. The guard in `chrome_click`

- `apps/server/src/browserExtension/pageScripts.ts`: `describeTargetScript(target)` returns the element's name, the text of its enclosing dialog (first 600 characters) and the page URL.
- `apps/server/src/browserExtension/chromeTools.ts`: `click` runs it after `locate`, classifies, and when the result is a match and the call does not carry that match's `key` as approved, throws a `needs_approval` relay error whose message carries the match in a fixed, parseable form. This runs on the machine that has the Chrome, so it covers local and lent Chrome alike.
- `apps/server/src/mcp/toolkits/chrome/cloudDeleteApproval.ts` (new), modelled on `mcp/toolkits/google/sendApproval.ts`: card id `cloud-delete:v1:<thread>:<digest of key>:<n>`, question text, the pure decision `approvalState(requests, now)` (approved, pending, declined-recently, none), and recording the card with `user_input_request.record`.
- `apps/server/src/mcp/toolkits/chrome/handlers.ts`: for `chrome_click`, `run` reads the calling thread's cards. With a live approval it sends the click with the approved key; otherwise it sends it bare, and on the guard's refusal records the card (or reports the pending or declined one). The approved key travels in a server-side argument, and for a lent Chrome as a new optional `approvedCloudAction` field of `ChromePeerInput`. It is not part of `ChromeClickInput`, so no agent argument can set it.
- `packages/contracts/src/cardAnswerProvenance.ts`: `isCloudDeleteCard`, `CLOUD_DELETE_DECLINE`, both folded into `isPersonOnlyQuestionCard` and `isPersonOnlyQuestionDecline`, which the server's card gate, Stop and the web card already use.
- `apps/server/src/mcp/toolkits/thread/handlers.ts`: `studio_pending_request_respond` refuses the card.

### Rejected

- A new access-request subject kind. It needs schema changes in the web, iOS and Android clients, and the access card offers "Always on this machine", which must never exist for a deletion.
- An `ownerApproved: true` argument on `chrome_click`. The agent that skipped asking would set it.
- Single-use approval. The Google Cloud shutdown is two clicks (the page button, then the dialog's); single use means two cards for one decision.

### Risks and known gaps

- The classifier reads labels the consoles choose. A console that renames a button, or uses an icon with no name outside a dialog, is not caught by the guard; the rule text still applies. The host list and phrases are data in one file and easy to extend.
- `chrome_evaluate`, `chrome_press` (Enter on a focused button), `computer_click`, CLIs and APIs are not guarded in code.
- Version skew: a machine lending its Chrome on an older build does not guard. A newer lender with an older caller refuses the click with the message; the caller cannot approve until it updates. Both fail safe or as before.
- False positives cost one card. The host list keeps them to cloud consoles.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 The guard covers `chrome_click` only; other routes rely on the rule text (reversible; the coordinator asked for a lightweight guard and no other prompts).
- D-02 An approval lasts 10 minutes for the same thread, host and action, and a refusal blocks a new card for 10 minutes.
- D-03 Organizations and teams are guarded along with the five resources the rule names, since deleting one deletes its projects.

### Open
- none

## Review

- Reviewer: Gemini 4 Neon first (project rule, November 20, 2026). The review runs on the app pull request, https://github.com/anton-abyzov/specwithcode/pull/1347.

## Tasks

### T-01 Built-in rule for every provider
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/piStudioMcpExtensionSource.ts, repositories/anton-abyzov/specwithcode/scripts/studio-brand-audit.mjs | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/RuntimeInstructions.test.ts apps/server/src/orchestration-v2/Adapters

### T-02 Tool descriptions and browser instructions
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/StudioOrchestrationInstructions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/computer/tools.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider apps/server/src/mcp/toolkits/orchestrator

### T-03 Classifier
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/destructiveCloudAction.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/destructiveCloudAction.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/shared/src/destructiveCloudAction.test.ts

### T-04 Person-only card and the click guard
- AC: AC-05, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/cardAnswerProvenance.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/browserExtension.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/pageScripts.ts, repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/chromeTools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/cloudDeleteApproval.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/cloudDeleteApproval.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/handlers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/thread/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/CardAnswerGate.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/toolkits/chrome apps/server/src/browserExtension apps/server/src/orchestration-v2/CardAnswerGate.test.ts packages/contracts

### T-05 Pull request, review on Gemini 4 Neon, merge
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: .specweave/increments/1679-cloud-delete-owner-approval/reports | Test: green CI on the app pull request head and a ship verdict from the Gemini 4 Neon review
