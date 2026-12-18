# Missing coverage: lane server-b (`apps/server/src/project/`, `apps/server/src/provider/`)

Found by the T-07 audit readers, December 9, 2026. Each item is a high-consequence path that no test covers.

## Added in the lane PRs

- `apps/server/src/project/connections/McpSignInRpc.ts`. `mcpSignInStatus` and `mcpSignInCancel` were checked only through the scope map. Now the live refusal test calls both without the settings scope (#1463).
- `apps/server/src/provider/CodexProvider.ts` `codexNativeRouteVerified`. Nothing set `websocket_base_url`, `env_http_headers` or `experimental_bearer_token`, so dropping any of those checks would have marked a custom OpenAI route as the verified ChatGPT subscription route (usage attribution). Now there are three rows in `customRoutes`, and a mutation of one check fails the test (#1464).

## Left for T-13

| Path | What could break | Smallest test |
|---|---|---|
| `apps/server/src/project/TemporaryProjects.ts` (`make().sweep`, `temporarySessionIdFor`) | The sweep force-deletes projects. A wrong filter, or a user session tagged temporary, deletes a user's project. Only the pure `temporaryProjectsToDelete` is tested. | An Effect test with a fake `ProjectService`, `ProjectionStore` and `AuthSessions`. Set up one temporary project with a revoked session, one user project, and one project with an open thread. Assert that delete is called only for the first, with initiator `server`. |
| `apps/server/src/provider/CursorAuth.ts`, `AntigravityAuth.ts` (`isLogoutPrompt`) | The production `/logout` predicate has no test. `ProviderAuthService.test.ts` tests its own copy. A looser match (`/logout please`, `/Logout`) would sign a user out from an ordinary message. | Build each auth controller and call `isLogoutPrompt` with `/logout`, ` /logout `, `/logout please`, `/Logout` and an attachment. |
| `apps/server/src/provider/copilotUsageLimits.ts` (`readGhToken`) | Dropping `--user <login>` reads the token of gh's active account. A wrong mapping of exit code, empty output or timeout mislabels a missing gh as signed out. | Stub `ChildProcessSpawner`. Assert that the args include `--user <login>`, that exit 1 maps to `notSignedIn`, `ENOENT` to `missing` and a timeout to `failed`. |
| `apps/server/src/provider/grokBinaryPreference.ts` (`preferredGrokBinaryPath`) | A plain `grok` that resolves to an app-pinned copy keeps running the old version, or an explicit binary path gets overridden (the m1 1.0.78 incident). | Use a temp folder with a pinned-copy symlink on `PATH` and a `GROK_HOME/bin/grok`. Assert that the official path is chosen and that an explicit path is left alone. |
| `apps/server/src/project/AideBriefingSetup.ts` (`briefingSetupStep`) | If the `personalRunnerSeat === "rests"` branch is dropped, every linked machine schedules its own 08:00 briefing against the same mailbox. | One case: a linked personal workspace whose seat rests returns `null`. |
| `packages/shared` `projectFavicon` (`isPortableProjectFaviconPath`) | An absolute or non-image icon path could cross a project link. Only two `ProjectLink` cases cover it indirectly. | One table test with an absolute path, a `~/` path, a relative image path and a relative non-image path. |
