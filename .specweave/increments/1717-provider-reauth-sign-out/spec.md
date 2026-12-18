# 1717 Fresh provider reauthentication and sign-out

## Problem

Follow-on to 1714 (PR #1412, merged December 8, 2026), which only clarified labels.

On m3 and M5, Gemini CLI failed with `Permission denied: Consumer 'projects/316838101533' has been suspended.` The owner picked Vertex AI and clicked Change account. Nothing changed and the row said "Signed in with Vertex AI." again.

The m3 worker's protocol tests (report `2026-12-08-gemini-cli-m3-vertex-project-c6ce80-6ea597.md`, copied to `reports/m3-gemini-findings.md`) found that Gemini CLI 0.72.1 advertises four methods: Log in with Google, Gemini API key, Vertex AI and AI API Gateway. None of them advertises an ACP logout. Change account repeats `authenticate(methodId)` with the same method, and Vertex silently reuses the shared application-default credentials (ADC). Chat worked only after `GOOGLE_CLOUD_PROJECT=easychamp` and `GOOGLE_CLOUD_LOCATION=global` were set on the provider instance. Revoking ADC also signs out Antigravity, which reads the same ADC. The origin of the suspended consumer is not verified.

Code map (worktree at `cdb0b92ce`):

- Gemini, Antigravity and Claude report success with a cached credential.
- Codex's change-account flow sends no `prompt=login`.
- Gemini sign-out depends on an ACP logout the agent does not advertise. It leaves the saved key, `authMethodId` and the Vertex binding in place.
- Antigravity sign-out leaves its token file.
- Claude has no Sign out button.
- Native Codex has no in-app sign-in.
- Nothing maps a suspended consumer.

## Scope

In:

- Explicit Vertex project and location fields on Gemini CLI, saved per instance and passed to the subprocess.
- A visible target, kept separate from the ADC quota project.
- An explicit fresh-sign-in intent through the UI and server.
- Instance-scoped sign-out that survives a refresh and a restart, with a secure backup.
- Truthful per-provider capabilities for Gemini CLI (all four methods), Antigravity, Codex (managed and native), Claude and Copilot.
- Suspended-consumer handling.

Out:

- The app never revokes or edits shared gcloud ADC. It shows the terminal commands with a warning.
- No billing or cloud-project changes, and no new spend.
- No change to how credentials are stored beyond backups and removals by the app's own flows.

## Acceptance Criteria

- [ ] AC-01: A Gemini CLI instance's settings show editable "Vertex AI project" (`GOOGLE_CLOUD_PROJECT`) and "Vertex AI location" (`GOOGLE_CLOUD_LOCATION`) fields. Each is prefilled from the instance's environment, else from the value the provider process inherits on that machine (marked "from this machine"). Saving writes them to that instance's `environment` only.
- [ ] AC-02: Both saved values reach the Gemini CLI subprocess on the sign-in path and on the chat-session path of that instance, proven by a server test of the spawn environment on each path. Another Gemini instance on the same machine keeps its own values. Whether `GOOGLE_GENAI_USE_VERTEXAI` is also needed is settled in an isolated run and recorded.
- [ ] AC-03: A Gemini CLI account row shows the method, the Vertex target (`project / location`, or "not set") and, as a separate line, the ADC quota project, labelled as shared with other Google tools. The reading never takes a token or key value.
- [ ] AC-04: Change account sends an explicit fresh intent. The server advertises fresh sign-in support per instance, and the row promises a fresh choice only when the server advertises it. Otherwise it says the provider may reuse the current credential.
  - Gemini Google sign-in starts without the cached Google login. That cache is machine-wide (`~/.gemini` unless the instance sets `GEMINI_CLI_HOME`), so it is moved aside only after the shared-store confirmation of AC-05 and a backup. If the fresh sign-in fails or is cancelled, the backup is restored and the row says so.
  - API key asks for the replacement key and never succeeds on the old one.
  - AI API Gateway is marked "change in Gemini CLI `/auth`", because its advertised method does not say what to collect.
  - For Vertex, Change account switches only this instance's project and location. Replacing the shared ADC is shown as terminal commands, with a warning that names Antigravity.
  - No method reports success with the credential it was asked to replace.
- [ ] AC-05: Sign out on Gemini CLI disconnects only this instance. It removes the instance's saved key, method and Vertex binding, after backing up their values to the app's secret store. A shared `~/.gemini` login cache is cleared only after a confirmation that names the other tools sharing it, and only after a backup to an owner-only folder. Shared ADC is never revoked. "Stays signed out" means the app records the instance as signed out, and every later session start for that instance is refused with "Signed out on {machine}. Sign in to use it." until a sign-in succeeds, even when ADC or `selectedType` would still work. A test proves this after a status refresh and after a server restart, on a session start.
- [ ] AC-06: Antigravity's Change account starts a fresh Google login instead of reusing the saved token. Its Sign out removes the instance's token file after a backup. Both stay that way after a restart. Managed Codex Change account asks the browser to choose an account (`prompt=login`). Claude rows show Sign out, which runs `claude auth logout`. When the instance uses the shared `~/.claude`, the confirmation says it also signs Claude Code out in the terminal on that machine. Claude's Change account runs `claude auth login` again and says it may finish with the account already in use; to pick another account, sign out first (D-09). No test runs a real Claude logout. Copilot sign-out also clears the instance's account pin. Native Codex, token environment variables and other credentials outside the app say they are managed outside the app, with no button that cannot work.
- [ ] AC-07: The new refusal must not break a client or server on an older release: it decodes there as an unknown refusal, or it is carried in a field an older decoder ignores. A `Consumer 'projects/N' has been suspended` failure shows as a suspended-project refusal with a masked number and three actions: Switch project (the Vertex fields), Sign out, and Sign in with another method. It never claims where the number came from.
- [ ] AC-08: Destructive tests run only in new private homes with fake CLIs and an injected keychain, never the real `~/.gemini`, ADC, keychain or `~/.claude`. Tests, commits and the PR use placeholder project ids, never real ones. An isolated server on a scratch data folder with a fake Gemini CLI signs out, restarts and still reports signed out, and its session start is refused. A read-only before-and-after reading of M5's Gemini settings shows `vertex-ai`, `easychamp` and `global` unchanged. The working M5 Vertex setup (`vertex-ai`, `easychamp`, `global`) is unchanged after the work. A Gemini 4 Neon reviewer checks the change before merge.

## Approach

All paths are below `repositories/anton-abyzov/specwithcode/`.

1. Contracts:
   - `ServerProviderAuth` gains optional `vertexTarget {project, location, source}`, `quotaProject` and `signOut: "app" | "external" | "unsupported"`.
   - `ProviderAuthStartInput` gains `fresh?: boolean`.
   - `ProviderAccountRefusal` gains `project_suspended`.
2. Server, Gemini:
   - A new `acp/GeminiVertexTarget.ts` reads the target from the instance and process environment. It reads `quota_project_id` alone from the ADC JSON and never the token fields.
   - `providerAccountRefusal.ts` maps the suspended consumer.
   - A new `acp/GeminiCredentialReset.ts` does the backup and instance-scoped clear: the secret store for values, and an owner-only folder under the server state directory for a shared cache.
   - `AcpRegistryAuth.ts` routes `fresh` and the no-ACP-logout sign-out.
   - `AcpRegistryDriver.ts` is at 1,481 lines, so wiring there stays minimal and new code goes in new files.
3. Server, other providers: Antigravity (`AntigravityAuth.ts`, `antigravityAuthSupport.ts`), managed Codex (`CodexChatGptAuth.ts`), Claude (`ClaudeCliLogin.ts` and its provider's `canLogout`), Copilot (`acp/CopilotAccountPin.ts`).
4. Web:
   - `providerDriverMeta.ts` gains agent-scoped environment fields for Gemini CLI. `ProviderInstanceCard.tsx` renders them with the prefill.
   - `ProviderAuthenticationSection.tsx` shows the target, quota, suspended actions and truthful capabilities. It sends `fresh` from Change account and confirms shared-store clears.

Order: the fields, target and suspended mapping (T-01, T-02, T-05) come first. They fix the owner's actual failure and destroy nothing. The reset work follows. The branch is cut fresh from `origin/main`.

Risks: Gemini CLI internals change between versions, so the cache path is resolved from `GEMINI_CLI_HOME` or the home directory and is never guessed beyond that. File sizes: split any file that would pass 1,500 lines.

## Decisions

### Asked

- D-01 Shared ADC: the app never revokes it. It warns and shows commands; instance-scoped disconnect or switch is the default (owner, December 8).
- D-02 Vertex project and location are explicit per-instance fields, prefilled from the existing environment (owner, December 8).

### Defaulted (change any before sw-do)

- D-03 Backups: values go to the server secret store, keyed per instance and timestamp. Files go to `<stateDir>/credential-backups/<instance>/<timestamp>/` with mode 0700 for the folder and 0600 for files. The app never deletes a backup.
- D-04 A Vertex Change account is a project or location switch, not an account change, because the account is the shared ADC.
- D-05 Native Codex stays outside the app's sign-in and says so in the account row, with no Sign out button.
- D-06 A masked project number shows its first 3 and last 3 digits.
- D-07 A failed or cancelled fresh sign-in restores the backup automatically.
- D-08 Sign-out is enforced by the app's own signed-out record, because shared credentials can keep working outside the app.
- D-09 Claude Change account does not sign out first, and promises no fresh choice: `claude auth login` may finish with the account the browser already uses, and signing out first would lose a working sign-in when the new login fails. Sign out, then sign in, picks another account (changed during sw-do, December 8; was "signs out first").
- D-10 `GOOGLE_GENAI_USE_VERTEXAI` is not needed: Gemini CLI builds its client with `vertexai: true` whenever the method is `vertex-ai`. This was settled by reading the installed Gemini CLI 0.70.0 bundle, not by an isolated run; M5's working instance has it set to `true` and keeps it.
- D-12 Former AC-07 (Codex, Claude, Copilot, external credentials) is merged into AC-06 and later ACs renumbered, to stay within SpecWeave's cap of 8 acceptance criteria; no wording was dropped (December 8).
- D-11 Change account warns before it runs only when the fresh run moves the shared `.gemini` Google login (`freshSignInWarning`); on Vertex AI it sends the fresh intent and the server answers with what to do. Switching to another method (Switch to Google) is a method switch, not a fresh sign-in, and may use that method's existing login; "Sign in again with Google" after the switch gives the fresh choice.

### Open

- Where the suspended consumer 316838101533 came from (not verified on m3).

## Tasks

### T-01 Contracts for target, fresh intent, sign-out capability and suspended refusal
- AC: AC-03, AC-04, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/server.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/providerSetup.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/acpRegistry.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/providerSetup.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/contracts/src/providerSetup.test.ts

### T-02 Gemini Vertex target, quota project and suspended-consumer mapping
- AC: AC-02, AC-03, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/GeminiVertexTarget.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/GeminiVertexTarget.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/providerAccountRefusal.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/providerAccountRefusal.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/AcpRegistryDriver.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/acp/GeminiVertexTarget.test.ts apps/server/src/provider/providerAccountRefusal.test.ts apps/server/src/provider/Drivers/AcpRegistryDriver.test.ts

### T-03 Gemini fresh sign-in and instance-scoped sign-out with backup
- AC: AC-04, AC-05, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/GeminiCredentialReset.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/GeminiCredentialReset.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AcpRegistryAuth.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AcpRegistryAuth.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AcpSignedOutRecord.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AcpRegistryCredentialSettings.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ProviderAuthFlow.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ProviderAuthService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/AcpRegistryAdapterV2.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/rpc.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/acp/GeminiCredentialReset.test.ts apps/server/src/provider/acp/AcpRegistryAuth.test.ts

### T-04 Antigravity, Codex, Claude and Copilot fresh sign-in and sign-out
- AC: AC-06, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/AntigravityAuth.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/AntigravityAuth.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/antigravityAuthSupport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexChatGptAuth.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/CodexChatGptAuth.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudeCliLogin.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudeCliLogin.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/CopilotAccountPin.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/CopilotAccountPin.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/AntigravityDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/AntigravityProvider.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/ClaudeDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/CodexDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/CodexManagedProvider.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/CodexDriver.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/AntigravityAuth.test.ts apps/server/src/provider/CodexChatGptAuth.test.ts apps/server/src/provider/ClaudeCliLogin.test.ts apps/server/src/provider/acp/CopilotAccountPin.test.ts apps/server/src/provider/Drivers/CodexDriver.test.ts

### T-05 Vertex project and location fields on Gemini CLI settings
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/providerDriverMeta.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderInstanceCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderInstanceCard.vertex.test.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/ProviderInstanceCard.vertex.test.tsx

### T-06 Account row: target, quota, fresh intent, suspended actions, truthful capabilities
- AC: AC-03, AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderAuthenticationSection.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderAuthenticationSection.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/providerSignInState.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/providerAccountDetails.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/ProviderAuthenticationSection.test.tsx apps/web/src/i18n/

### T-07 Isolated end-to-end check and M5 preservation
- AC: AC-02, AC-05, AC-06, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/GeminiSignedOutRestart.test.ts, .specweave/increments/1717-provider-reauth-sign-out/reports/isolated-check.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/acp/GeminiSignedOutRestart.test.ts

Verify and close 1717.

## Review

Gemini 4 Neon on Copilot first, then Gemini 4 Neon on Gemini CLI on the approved Startup Credits. Auth change: up to 4 rounds. Stop when the verdict is ship or only medium and low findings remain.
