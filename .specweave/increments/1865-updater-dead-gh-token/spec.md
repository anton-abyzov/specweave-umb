# Desktop update checks succeed when the gh token is dead

## Problem

On December 14, 2026 the Windows machine `win` was still on 1.1.79 while 1.1.86 was out: every update check since December 11 had failed (393 of 393) with `ElectronUpdaterCheckForUpdatesError`. That machine's `gh` keyring token is revoked (`gh auth status`: HTTP 401 Bad credentials), but `gh auth token` still prints it.

`apps/desktop/src/updates/updateToken.ts` keeps any token-shaped string. `platformFeed.ts` `resolveUpdateFeed` then builds `{provider: "github", private: true, token}`, and electron-updater's private provider gets 401 from `GET api.github.com/repos/anton-abyzov/specwithcode/releases/latest`. The same request without a token returns 200: the product's release repository is public. Only the macOS swap updater reacts to a 401, and only by clearing the token cache, so the next check reads the same dead token again. Windows and Linux never react. Both updater error handlers in `DesktopUpdates.ts` drop the error cause, so the trace shows only the error tag.

Evidence: `FINDINGS.md` in the worker's scratch folder on `win` (`C:\Users\AntonAbyzov\.specwithcode\m4\scratch\2026-12-14-updater-check\`).

## Scope

In: no GitHub token for the product's own (public) release repositories on any OS; for any other repository, a 401 or 403 from a token-authenticated check retries once anonymously and the rejected token is not used again until it changes; the real failure reason in both updater error logs.

Out: changing how private (non-product) feeds authenticate when the token works; the release repository rename logic itself; a release (the scheduled release ships it).

## Acceptance Criteria

- [ ] AC-01: An install whose release repository is one of the product's own names (`anton-abyzov/specwithcode`, `anton-abyzov/persi`) checks for updates without a token on Windows, Linux and macOS, so a revoked or expired `gh` token cannot fail the check. No `gh auth token` call is made for it.
- [ ] AC-02: For any other repository, a check that sends a token and fails with HTTP 401 or 403 retries once without the token on every OS, and that token is not sent again until the token source returns a different one. A check with no token behaves as before (no retry).
- [ ] AC-03: The check-failure handler and the updater `error` handler log the underlying HTTP status and a scrubbed first line of the cause; no token appears in logs.
- [ ] AC-04: The repository rename fallback in `releaseRepository.ts` still resolves the new name when it lists this platform's feed, and the old name otherwise (existing tests stay green).

## Approach

1. `updateToken.ts`: add `reject(token)`. `resolve()` answers null while the source (environment variable or `gh`) still returns a rejected value; a different value is used again.
2. `desktopUpdateErrors.ts`: `updaterFailureStatus(cause)` reads `statusCode`/`status` from the cause chain (electron-updater `HttpError`, `GitHubFeedError`) or the `HttpError: 401` message prefix; `isTokenRejection` is 401 or 403.
3. `updateFeedSource.ts` (new): a `Context.Reference` holding the token resolver, token rejection and feed resolver DesktopUpdates uses, so tests can replace them without network or `gh`.
4. `platformFeed.ts`: no token for a product release repository (defense in depth). `DesktopUpdates.ts`: skip the token lookup for product repositories; remember the token each feed carried; on a token rejection, reject it, set an anonymous feed and check once more; log status and reason in both error handlers.
5. `ElectronMacSwapUpdater.ts`: `feedFor` sends no token for a product release repository (it used to ask `gh` itself whenever the feed carried none).

Rejected: retrying anonymously only after a 401 for product repositories. The repository is public, so sending a token there only adds a failure mode. Risk: a private fork's token that gets a transient 403 is held back until the token changes or the app restarts; the anonymous retry then fails with the same visible error as before.

## Decisions

### Asked
- none (the task named the preferred behavior)
### Defaulted (change any before sw-do)
- D-01: 403 rejects the token like 401, as the task states → reversible in `isTokenRejection`.
### Open
- none

## Tasks

### T-01 Never send a token to the product's release repositories
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/platformFeed.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/platformFeed.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/electron/ElectronMacSwapUpdater.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/electron/ElectronMacSwapUpdater.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/updates/platformFeed.test.ts apps/desktop/src/electron/ElectronMacSwapUpdater.test.ts

### T-02 Retry a rejected token anonymously and log the real failure
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/updateToken.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/updateToken.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/desktopUpdateErrors.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/updateFeedSource.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/DesktopUpdates.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/updatesTestHarness.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/DesktopUpdates.feedAuth.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/updates/updateToken.test.ts apps/desktop/src/updates/DesktopUpdates.feedAuth.test.ts
