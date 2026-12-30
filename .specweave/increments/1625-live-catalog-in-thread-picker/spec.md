# Every thread's model picker shows the provider's live catalog, and provider setup says what is wrong and what to do

## Problem

Owner reports, December 4, 2026, all on m1 (app 1.1.26; current release 1.1.28):

1. An older thread on GH Enterprise (Copilot ACP) lists only "Default" in "Model for this thread", while new chats list Gemini 4 Neon from the same account. The fleet listing confirms it: m1's `acpRegistry_github_copilot_2` publishes `["default"]`, m3's publishes the full catalog with `gemini-4-neon`, and other instances publish `auto, claude-opus-5.5`.
2. Gemini CLI shows "ready on m4, M5 · Turn on here" on m1. After Turn on here it installed (registry agent 0.72.0, `server.prepareAcpRegistryAgent` succeeded) but Settings > Providers says "Could not read the sign-in state on m1. The environment request failed.", and Sign in and Check status do nothing.
3. "Install / update agent" gives no visible result.
4. The provider Update dialog: m1 Grok 1.0.78 → 1.0.100 ends with "Update command completed, but SpecWithCode still detects an outdated provider version."; m4 reads "2.0.5 → 1.0.100 · Already current"; disabled providers show "Unknown → Unknown" rows; the "Update available" popover overlaps the dialog; "Update 1 selected" can end with no progress and no message.

Causes found:

- (1) `applyAcpRegistryLiveConfiguration` (`apps/server/src/provider/Drivers/AcpRegistryDriver.ts`) replaced the instance's whole model catalog with the model list of the latest ACP session on that instance. Sessions report what they were offered when they opened (an old thread) or nothing (a session at a usage limit), and every thread on the instance shares that snapshot. No model list is hardcoded and the web picker reads the live snapshot; the server-side replace is the whole fault.
- (2) When sign-in method discovery fails (Gemini CLI with no key: `Error: Gemini API key is missing or not configured.`), `ProviderAuthFlow.ts` wrote `refusal: undefined` into the sign-in state. m1's client log: `provider.auth.subscribe` failed with `Expected JSON value at [0]["refusal"]`. The stream died, the panel printed the generic fallback "The environment request failed.", and every sign-in button is disabled while the state is unreadable.

## Scope

In: catalog merge for ACP sessions; the encodable sign-in state; plain error text instead of the generic fallback; Check status re-reads a failed sign-in state; the Update dialog's re-probe, version compare, compact rows, progress and popover; Install / update agent states; the Neon redesign plan's picker and setup changes where they fit this release.

Out: hardcoded model lists (none exist for ACP agents); automatic sign-in on another machine (credentials stay per machine).

## Acceptance Criteria

- [ ] AC-01: A model added to a provider's live catalog shows in an existing thread's picker, including a thread whose session opened before the model existed or whose session lists no models (usage limit).
- [ ] AC-02: A failed sign-in method discovery still yields a sign-in state the client can decode; the panel shows the provider's own reason and a working Sign in or Check status.
- [ ] AC-03: No settings or picker surface shows "The environment request failed."; an unreadable answer says so in plain words with the next step.
- [ ] AC-04: After a provider update the app re-reads the binary's real version; success or failure states the version found and its path.
- [ ] AC-05: An installed version newer than the update target never reads as an arrow to a lower version; disabled or missing providers do not take full rows.
- [ ] AC-06: Every Update or Install click shows progress and ends in a result or an error; Install / update agent reads Install, Update to vX, or Up to date (vX) and disabled.
- [ ] AC-07: The "Update available" popover does not overlap the Update dialog.

## Approach

1. `apps/server/src/provider/acp/AcpSessionModelMerge.ts`: `mergeSessionModelsIntoCatalog` keeps the probed catalog's order, takes the session's entry for a shared slug, keeps custom models and one default, and appends no session-only model. `applyAcpRegistryLiveConfiguration` uses it, and says "no models" only when the merged list has none.
2. `apps/server/src/provider/ProviderAuthFlow.ts`: on a failed method refresh, drop the refusal key instead of setting it to undefined.
3. `apps/web/src/state/query.ts`: schema decode failures read as an unreadable answer with the next step; a failure without text says so; objects with `message` or `detail` keep their text. Check status refreshes a failed sign-in query.
4. Update dialog and Install button: see T-03 and T-04.

Rejected: refreshing the session's model list from the provider on every picker open (a cost per open, and the probe already holds the catalog).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 The probed catalog is the model list. A session refreshes the entries it shares and which one is current, and adds nothing the probe did not list, so a dropped model goes away at the next probe (15 minutes at most). The session's list stands in only before any probe has listed models (revised after Neon review round 1).
- D-02 Gemini CLI on m1 stays unsigned until the owner picks a sign-in on m1 (Vertex AI as on m4, or a Gemini API key); the app never copies credentials between machines.
### Open
- none

## Scope narrowed on December 29, 2026

Anton's direction, relayed by the board coordinator on December 29, 2026: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog". The agent working this batch chose the item below under that direction. Anton did not pick it by name.

| Criterion | Decision | Accepted limitation | Still unverified | Where it lives now |
|---|---|---|---|---|
| AC-01, AC-02 (the T-05 look on m1) | accepted as-is | Tests cover the merged model list and the readable sign-in state, and the code has shipped since v1.1.29, but nobody recorded the look on m1. | The old GH Enterprise thread's picker and the Gemini CLI sign-in panel on m1. | nowhere, dropped |

AC-07 (the popover does not cover the dialog) has no test of its own. It rests on reading the code.

## Tasks

### T-01 Session models join the live catalog
- AC: AC-01 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AcpSessionModelMerge.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AcpSessionModelMerge.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/AcpRegistryDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/AcpRegistryDriver.test.ts] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/acp/AcpSessionModelMerge.test.ts apps/server/src/provider/Drivers/AcpRegistryDriver.test.ts

### T-02 Encodable sign-in state and plain errors
- AC: AC-02, AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/provider/ProviderAuthFlow.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ProviderAuthFlow.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/state/query.ts, repositories/anton-abyzov/specwithcode/apps/web/src/state/query.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderAuthenticationSection.tsx, repositories/anton-abyzov/specwithcode/apps/mobile/src/state/query.ts] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/ProviderAuthFlow.test.ts && cd apps/web && node ../../node_modules/vite-plus/bin/vp test run src/state/query.test.ts

### T-03 Update dialog: re-probe, version compare, compact rows, progress, popover
- AC: AC-04, AC-05, AC-06, AC-07 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/ProviderUpdatesAction.tsx, repositories/anton-abyzov/specwithcode/apps/server/src/provider/providerMaintenanceRunner.ts] | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/providerMaintenanceRunner.test.ts

### T-04 Install / update agent states
- AC: AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AcpRegistryRepair.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/CopilotInstallAgentButton.tsx] | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/settings/AcpRegistryRepair

### T-05 Release and verify on m1
- AC: AC-01, AC-02 | Files: [] | Test: on m1, the old GH Enterprise thread's picker lists gemini-4-neon, and Settings > Providers > Gemini CLI shows sign-in methods without the generic error
